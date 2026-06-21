// src/controllers/card.controller.js
const pool = require('../config/database');

const moveCard = async (req, res) => {
  try {
    const { id } = req.params;
    const { newColumnId, newPosition, progress } = req.body;

    // Câu lệnh UPDATE SQL thuần, dùng COALESCE để giữ nguyên progress nếu FE không gửi lên
    const updateQuery = `
      UPDATE cards 
      SET column_id = $1, 
          position = $2, 
          progress = COALESCE($3, progress)
      WHERE id = $4
      RETURNING *;
    `;
    
    const { rows } = await pool.query(updateQuery, [newColumnId, newPosition, progress, id]);

    if (rows.length === 0) return res.status(404).json({ message: "Thẻ không tồn tại" });

    res.status(200).json({ message: "Di chuyển thẻ thành công", card: rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteCard = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM cards WHERE id = $1', [id]);
    res.status(200).json({ message: "Xóa thẻ thành công" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const createCard = async (req, res) => {
  try {
    const { boardId, columnId, title, position } = req.body;
    const newCard = await pool.query(
      'INSERT INTO cards (board_id, column_id, title, position) VALUES ($1, $2, $3, $4) RETURNING *',
      [boardId, columnId, title, position]
    );
    res.status(201).json({ message: "Tạo thẻ thành công", card: newCard.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateCardDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tag, tagColor } = req.body;

    const query = `
      UPDATE cards 
      SET title = COALESCE($1, title), 
          description = COALESCE($2, description), 
          tag = COALESCE($3, tag), 
          tag_color = COALESCE($4, tag_color)
      WHERE id = $5 RETURNING *
    `;
    const updatedCard = await pool.query(query, [title, description, tag, tagColor, id]);
    res.status(200).json({ message: "Cập nhật thẻ thành công", card: updatedCard.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// THÊM: Quản lý Comment nằm luôn trong Card cho dễ gọi
const getComments = async (req, res) => {
  try {
    const { id } = req.params; // cardId
    const query = `
      SELECT c.*, u.name as user_name, u.avatar as user_avatar 
      FROM comments c 
      JOIN users u ON c.user_id = u.id 
      WHERE c.card_id = $1 
      ORDER BY c.created_at DESC
    `;
    const comments = await pool.query(query, [id]);
    res.status(200).json(comments.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createComment = async (req, res) => {
  try {
    const { id } = req.params; // cardId
    const { content } = req.body;
    const userId = req.user.id;

    const newComment = await pool.query(
      'INSERT INTO comments (card_id, user_id, content) VALUES ($1, $2, $3) RETURNING *',
      [id, userId, content]
    );
    
    // Gửi kèm thông tin user để FE render trực tiếp
    const user = await pool.query('SELECT name, avatar FROM users WHERE id = $1', [userId]);
    const commentWithUser = { ...newComment.rows[0], user_name: user.rows[0].name, user_avatar: user.rows[0].avatar };

    res.status(201).json({ message: "Đã bình luận", comment: commentWithUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Nhớ export ra: 
module.exports = { moveCard, deleteCard, createCard, updateCardDetails, getComments, createComment };