const express = require('express');
const { listMovements } = require('../controllers/movement.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, listMovements);

module.exports = router;
