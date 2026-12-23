const express = require('express');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const USERS = [
  {
    username: process.env.ADMIN_USER || 'admin',
    password: process.env.ADMIN_PASS || 'admin123',
    role: 'store_manager'
  },
  {
    username: process.env.STAFF_USER || 'staff',
    password: process.env.STAFF_PASS || 'staff123',
    role: 'inventory_clerk'
  }
];

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required' });
  }

  const normalizedUser = String(username).trim();
  const matchedUser = USERS.find(
    (u) => u.username === normalizedUser && u.password === password
  );

  if (!matchedUser) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }

  const token = jwt.sign(
    { username: matchedUser.username, role: matchedUser.role },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  return res.status(200).json({
    success: true,
    token,
    user: { username: matchedUser.username, role: matchedUser.role }
  });
});

module.exports = router;
