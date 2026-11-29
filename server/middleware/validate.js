const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Run express-validator results and return 400 on failure
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors
        .array()
        .map((e) => e.msg)
        .join(', '),
    });
  }
  next();
};

/**
 * Validate MongoDB ObjectId route parameter
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format.`,
      });
    }
    next();
  };
};

module.exports = { validate, validateObjectId };
