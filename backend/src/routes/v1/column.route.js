const express = require('express');
const router = express.Router();
const columnController = require('../../controllers/column.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');

router.use(verifyToken);
router.post('/', columnController.createColumn);
router.put('/:id', columnController.updateColumn);

module.exports = router;