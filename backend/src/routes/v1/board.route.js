const express = require('express');
const router = express.Router();
const boardController = require('../../controllers/board.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { isBoardOwner } = require('../../middlewares/role.middleware');

router.use(verifyToken);
router.get('/', boardController.getAllBoards);
router.get('/:id', boardController.getBoardDetails);
router.post('/', boardController.createBoard);
// Middleware isBoardOwner chặn chỉ cho Owner mời người khác
// Thêm 2 dòng này vào src/routes/v1/board.route.js
router.post('/:id/members', isBoardOwner,boardController.addMember);
router.delete('/:id/members/:userId',isBoardOwner, boardController.removeMember);

module.exports = router;