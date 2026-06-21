const express = require('express');
const router = express.Router();
const boardController = require('../../controllers/board.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { isBoardOwner } = require('../../middlewares/role.middleware');

router.use(verifyToken);

router.get('/:id', boardController.getBoardDetails);
router.post('/', boardController.createBoard);
// Middleware isBoardOwner chặn chỉ cho Owner mời người khác
router.post('/:id/members', isBoardOwner, boardController.addMember); 

module.exports = router;