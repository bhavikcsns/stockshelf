const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}

function sendAuth(res, status, user) {
  res.status(status).json({ success: true, token: signToken(user), user });
}

// POST /api/auth/register — anyone can sign up, but new accounts are 'pending':
// they can log in, yet cannot see or change stock until a store manager approves them.
// The role is never read from the request body.
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  sendAuth(res, 201, user);
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password, so attackers cannot probe for accounts.
  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, 'Incorrect email or password');
  }

  sendAuth(res, 200, user);
});

// GET /api/auth/me — used by the frontend after a page refresh to restore the session.
exports.me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});
