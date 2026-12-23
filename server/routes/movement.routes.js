const express = require('express');
const { listMovements } = require('../controllers/movement.controller');
const { protect, authorize } = require('../middleware/auth');
const { STAFF } = require('../models/User');

const router = express.Router();

router.get('/', protect, authorize(...STAFF), listMovements);

module.exports = router;
