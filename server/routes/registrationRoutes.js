const express = require('express');
const {
  getMyRegistrations,
  cancelRegistration,
} = require('../controllers/registrationController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/role');
const { validateObjectId } = require('../middleware/validate');

const router = express.Router();

router.get('/my', auth, authorize('student'), getMyRegistrations);
router.delete('/:id', auth, authorize('student'), validateObjectId('id'), cancelRegistration);

module.exports = router;
