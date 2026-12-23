const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users — managers only.
exports.listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: users });
});

// PATCH /api/users/:id/role — managers only.
exports.updateRole = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    throw new HttpError(400, 'You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true }
  );
  if (!user) throw new HttpError(404, 'User not found');

  res.status(200).json({ success: true, data: user });
});

// DELETE /api/users/:id — managers only. Rejects a sign-up that is waiting for approval.
// Approved staff cannot be deleted, so the stock log never loses who made a change.
exports.rejectUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'User not found');
  if (user.role !== 'pending') {
    throw new HttpError(400, 'Only accounts waiting for approval can be rejected');
  }

  await user.deleteOne();
  res.status(200).json({ success: true, message: `Rejected ${user.name}` });
});
