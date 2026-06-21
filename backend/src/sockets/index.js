module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_board', (boardId) => {
      socket.join(boardId);
      console.log(`User joined board: ${boardId}`);
    });

    socket.on('card_moved', (data) => {
      const { boardId, cardId, newColumnId, newPosition, progress } = data;
      // Phát sóng cho tất cả mọi người trong Board (trừ người vừa kéo)
      socket.to(boardId).emit('update_card_position', {
        cardId, newColumnId, newPosition, progress
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};