// src/middlewares/role.middleware.js
const pool = require('../config/database');

const isBoardOwner = async (req, res, next) => {
  try {
    const boardId = req.body.boardId || req.query.boardId || req.params.boardId || req.params.id; 
    
    if (!boardId) return res.status(400).json({ message: "Thiếu boardId để kiểm tra quyền" });

    // Dùng SQL thuần để kiểm tra owner
    const { rows } = await pool.query('SELECT owner_id FROM boards WHERE id = $1', [boardId]);
    
    if (rows.length === 0) return res.status(404).json({ message: "Bảng không tồn tại" });

    if (rows[0].owner_id !== req.user.id) {
      return res.status(403).json({ message: "Chỉ Chủ bảng (Owner) mới có quyền thực hiện!" });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { isBoardOwner };