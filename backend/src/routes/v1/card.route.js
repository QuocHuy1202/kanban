const express = require('express');
const router = express.Router();
const cardController = require('../../controllers/card.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { isBoardOwner } = require('../../middlewares/role.middleware');

router.use(verifyToken);

router.post('/', cardController.createCard);
router.put('/:id', cardController.updateCardDetails);
router.put('/:id/move', cardController.moveCard);
router.delete('/:id', isBoardOwner, cardController.deleteCard);

// Comments
router.get('/:id/comments', cardController.getComments);
router.post('/:id/comments', cardController.createComment);
router.post('/:id/assignees', cardController.addAssignee);
router.delete('/:id/assignees/:userId', cardController.removeAssignee);
module.exports = router;