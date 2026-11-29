const Event = require('../models/Event');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Compute registration stats and open status for an event
 */
const enrichEventWithStats = async (eventDoc) => {
  const event = eventDoc.toObject ? eventDoc.toObject() : { ...eventDoc };
  const registeredCount = await Registration.countDocuments({
    event: event._id,
    status: 'registered',
  });
  const availableSeats = Math.max(0, event.maxCapacity - registeredCount);
  const now = new Date();
  const registrationOpen =
    event.status === 'active' &&
    new Date(event.date) > now &&
    new Date(event.registrationDeadline) > now &&
    availableSeats > 0;

  return {
    ...event,
    registeredCount,
    availableSeats,
    registrationOpen,
  };
};

/**
 * @desc    Create a new event
 * @route   POST /api/events
 * @access  Private (organizer, admin)
 */
exports.createEvent = asyncHandler(async (req, res) => {
  const { title, description, category, venue, date, registrationDeadline, maxCapacity } = req.body;

  const eventDate = new Date(date);
  const deadlineDate = new Date(registrationDeadline);
  const now = new Date();

  if (eventDate <= now) {
    return res.status(400).json({
      success: false,
      message: 'Event date must be in the future.',
    });
  }

  if (deadlineDate >= eventDate) {
    return res.status(400).json({
      success: false,
      message: 'Registration deadline must be before the event date.',
    });
  }

  const event = await Event.create({
    title,
    description,
    category,
    venue,
    date: eventDate,
    registrationDeadline: deadlineDate,
    maxCapacity: Number(maxCapacity),
    createdBy: req.user._id,
  });

  const enriched = await enrichEventWithStats(event);

  res.status(201).json({
    success: true,
    event: enriched,
  });
});

/**
 * @desc    Get all events with filters and pagination
 * @route   GET /api/events
 * @access  Public
 */
exports.getEvents = asyncHandler(async (req, res) => {
  const { type, search, category, date, page = 1, limit = 9 } = req.query;
  const query = {};
  const now = new Date();

  if (type === 'upcoming') {
    query.date = { $gte: now };
  } else if (type === 'past') {
    query.date = { $lt: now };
  }

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    query.date = { $gte: startOfDay, $lte: endOfDay };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 9));
  const skip = (pageNum - 1) * limitNum;

  const [events, total] = await Promise.all([
    Event.find(query)
      .populate('createdBy', 'name email')
      .sort({ date: type === 'past' ? -1 : 1 })
      .skip(skip)
      .limit(limitNum),
    Event.countDocuments(query),
  ]);

  const enrichedEvents = await Promise.all(events.map(enrichEventWithStats));

  res.status(200).json({
    success: true,
    events: enrichedEvents,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

/**
 * @desc    Get events created by the logged-in organizer
 * @route   GET /api/events/mine
 * @access  Private (organizer, admin)
 */
exports.getMyEvents = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
  const events = await Event.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  const enrichedEvents = await Promise.all(events.map(enrichEventWithStats));

  res.status(200).json({
    success: true,
    events: enrichedEvents,
  });
});

/**
 * @desc    Get single event details
 * @route   GET /api/events/:id
 * @access  Public
 */
exports.getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found.',
    });
  }

  const enriched = await enrichEventWithStats(event);

  res.status(200).json({
    success: true,
    event: enriched,
  });
});

/**
 * @desc    Update an event
 * @route   PUT /api/events/:id
 * @access  Private (owner organizer or admin)
 */
exports.updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found.',
    });
  }

  if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this event.',
    });
  }

  const { title, description, category, venue, date, registrationDeadline, maxCapacity } = req.body;

  const nextDate = date ? new Date(date) : event.date;
  const nextDeadline = registrationDeadline ? new Date(registrationDeadline) : event.registrationDeadline;

  if (nextDeadline >= nextDate) {
    return res.status(400).json({
      success: false,
      message: 'Registration deadline must be before the event date.',
    });
  }

  if (maxCapacity !== undefined) {
    const activeCount = await Registration.countDocuments({
      event: event._id,
      status: 'registered',
    });
    if (Number(maxCapacity) < activeCount) {
      return res.status(400).json({
        success: false,
        message: `Capacity cannot be less than current active registrations (${activeCount}).`,
      });
    }
    event.maxCapacity = Number(maxCapacity);
  }

  if (title !== undefined) event.title = title;
  if (description !== undefined) event.description = description;
  if (category !== undefined) event.category = category;
  if (venue !== undefined) event.venue = venue;
  if (date !== undefined) event.date = nextDate;
  if (registrationDeadline !== undefined) event.registrationDeadline = nextDeadline;

  await event.save();
  const enriched = await enrichEventWithStats(event);

  res.status(200).json({
    success: true,
    event: enriched,
  });
});

/**
 * @desc    Cancel an event
 * @route   PUT /api/events/:id/cancel
 * @access  Private (owner organizer or admin)
 */
exports.cancelEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found.',
    });
  }

  if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to cancel this event.',
    });
  }

  event.status = 'cancelled';
  await event.save();

  const enriched = await enrichEventWithStats(event);

  res.status(200).json({
    success: true,
    message: 'Event has been cancelled.',
    event: enriched,
  });
});
