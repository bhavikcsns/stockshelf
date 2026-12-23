const { body } = require('express-validator');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').bail()
    .isLength({ max: 60 }).withMessage('Name must be at most 60 characters'),
  body('email').trim().notEmpty().withMessage('Email is required').bail()
    .isEmail().withMessage('Please enter a valid email').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required').bail()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters').bail()
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number')
];

const loginRules = [
  body('email').trim().notEmpty().withMessage('Email is required').bail()
    .isEmail().withMessage('Please enter a valid email').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required').bail()
];

module.exports = { registerRules, loginRules };
