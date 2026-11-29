const express = require('express');
const { body } = require('express-validator');
const {
  createEvent,
  getEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  cancelEvent,
} = require('../controllers/eventController');
const {
  registerForEvent,
  getEventRegistrations,
} = require('../controllers/registrationController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/role');
const { validate, validateObjectId } = require('../middleware/validate');

const router = express.Router();

const createEventValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('date').isISO8601().withMessage('Valid event date is required'),
  body('registrationDeadline')
    .isISO8601()
    .withMessage('Valid registration deadline is required'),
  body('maxCapacity')
    .isInt({ min: 1 })
    .withMessage('Maximum capacity must be a positive integer'),
];

router.get('/', getEvents);
router.get('/mine', auth, authorize('organizer', 'admin'), getMyEvents);

router.post(
  '/',
  auth,
  authorize('organizer', 'admin'),
  createEventValidation,
  validate,
  createEvent
);

router.get('/:id', validateObjectId('id'), getEventById);

router.put(
  '/:id',
  auth,
  authorize('organizer', 'admin'),
  validateObjectId('id'),
  updateEvent
);

router.put(
  '/:id/cancel',
  auth,
  authorize('organizer', 'admin'),
  validateObjectId('id'),
  cancelEvent
);

router.post(
  '/:id/register',
  auth,
  authorize('student'),
  validateObjectId('id'),
  registerForEvent
);

router.get(
  '/:id/registrations',
  auth,
  authorize('organizer', 'admin'),
  validateObjectId('id'),
  getEventRegistrations
);

module.exports = router;
