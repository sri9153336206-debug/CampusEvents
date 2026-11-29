const Event = require('../models/Event');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Register logged-in student for an event
 * @route   POST /api/events/:id/register
 * @access  Private (student)
 */
exports.registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found.',
    });
  }

  if (event.status === 'cancelled') {
    return res.status(400).json({
      success: false,
      message: 'Cannot register for a cancelled event.',
    });
  }

  const now = new Date();
  if (new Date(event.date) <= now) {
    return res.status(400).json({
      success: false,
      message: 'Cannot register for a past event.',
    });
  }

  if (new Date(event.registrationDeadline) <= now) {
    return res.status(400).json({
      success: false,
      message: 'Registration deadline has passed.',
    });
  }

  // Check existing registration
  const existing = await Registration.findOne({
    user: req.user._id,
    event: event._id,
  });

  if (existing && existing.status === 'registered') {
    return res.status(409).json({
      success: false,
      message: 'You are already registered for this event.',
    });
  }

  // Check capacity
  const registeredCount = await Registration.countDocuments({
    event: event._id,
    status: 'registered',
  });

  if (registeredCount >= event.maxCapacity) {
    return res.status(400).json({
      success: false,
      message: 'Event is full. No seats available.',
    });
  }

  let registration;
  if (existing && existing.status === 'cancelled') {
    existing.status = 'registered';
    existing.registeredAt = new Date();
    registration = await existing.save();
  } else {
    registration = await Registration.create({
      user: req.user._id,
      event: event._id,
      status: 'registered',
    });
  }

  res.status(201).json({
    success: true,
    message: 'Successfully registered for the event.',
    registration,
  });
});

/**
 * @desc    Get logged-in student's registrations
 * @route   GET /api/registrations/my
 * @access  Private (student)
 */
exports.getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ user: req.user._id })
    .populate({
      path: 'event',
      populate: { path: 'createdBy', select: 'name email' },
    })
    .sort({ registeredAt: -1 });

  res.status(200).json({
    success: true,
    registrations,
  });
});

/**
 * @desc    Cancel a student's own registration
 * @route   DELETE /api/registrations/:id
 * @access  Private (student)
 */
exports.cancelRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id).populate('event');
  if (!registration) {
    return res.status(404).json({
      success: false,
      message: 'Registration not found.',
    });
  }

  if (registration.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to cancel this registration.',
    });
  }

  if (registration.status === 'cancelled') {
    return res.status(400).json({
      success: false,
      message: 'Registration is already cancelled.',
    });
  }

  const now = new Date();
  if (registration.event && new Date(registration.event.registrationDeadline) <= now) {
    return res.status(400).json({
      success: false,
      message: 'Cannot cancel registration after the registration deadline.',
    });
  }

  registration.status = 'cancelled';
  await registration.save();

  res.status(200).json({
    success: true,
    message: 'Registration cancelled successfully.',
    registration,
  });
});

/**
 * @desc    Get registered students for an event (organizer/admin)
 * @route   GET /api/events/:id/registrations
 * @access  Private (owner organizer or admin)
 */
exports.getEventRegistrations = asyncHandler(async (req, res) => {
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
      message: 'Not authorized to view registrations for this event.',
    });
  }

  const { search } = req.query;

  let registrations = await Registration.find({ event: event._id })
    .populate('user', 'name email')
    .sort({ registeredAt: -1 });

  if (search) {
    const q = search.toLowerCase();
    registrations = registrations.filter(
      (r) =>
        r.user &&
        (r.user.name.toLowerCase().includes(q) || r.user.email.toLowerCase().includes(q))
    );
  }

  const totalRegistrations = await Registration.countDocuments({
    event: event._id,
    status: 'registered',
  });
  const availableSeats = Math.max(0, event.maxCapacity - totalRegistrations);
  const now = new Date();

  let registrationStatus = 'open';
  if (event.status === 'cancelled') {
    registrationStatus = 'cancelled';
  } else if (new Date(event.registrationDeadline) <= now || new Date(event.date) <= now) {
    registrationStatus = 'closed';
  } else if (availableSeats === 0) {
    registrationStatus = 'full';
  }

  res.status(200).json({
    success: true,
    event: {
      _id: event._id,
      title: event.title,
      date: event.date,
      venue: event.venue,
      status: event.status,
    },
    summary: {
      totalRegistrations,
      maxCapacity: event.maxCapacity,
      availableSeats,
      registrationStatus,
    },
    registrations,
  });
});
