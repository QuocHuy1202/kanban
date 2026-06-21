const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.route');
const boardRoutes = require('./board.route');
const columnRoutes = require('./column.route');
const cardRoutes = require('./card.route');

router.use('/auth', authRoutes);
router.use('/boards', boardRoutes);
router.use('/columns', columnRoutes);
router.use('/cards', cardRoutes);

module.exports = router;