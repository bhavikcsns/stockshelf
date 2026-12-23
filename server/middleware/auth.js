const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

// Checks the "Authorization: Bearer <token>" header and loads the user onto req.user.
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Please log in to continue');
  }

  let payload;
  try {
    payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Your session has expired, please log in again'
        : 'Invalid token, please log in again';
    throw new HttpError(401, message);
  }

  // Re-read the user so a deleted account or changed role takes effect immediately.
  const user = await User.findById(payload.id);
  if (!user) {
    throw new HttpError(401, 'This account no longer exists');
  }

  req.user = user;
  next();
});

// Allows the request only if req.user has one of the given roles.
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const message =
      req.user?.role === 'pending'
        ? 'Your account is waiting for a store manager to approve it'
        : 'You do not have permission to do this';
    return next(new HttpError(403, message));
  }
  return next();
};

module.exports = { protect, authorize };
