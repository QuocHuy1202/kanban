const pool = require('../config/database');

const createColumn = async (req, res) => {
  try {
    const { boardId, title, position } = req.body;
    const newCol = await pool.query(
      'INSERT INTO columns (board_id, title, position) VALUES ($1, $2, $3) RETURNING *',
      [boardId, title, position]
    );
    res.status(201).json({ message: "Tạo cột thành công", column: newCol.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateColumn = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const updatedCol = await pool.query(
      'UPDATE columns SET title = $1 WHERE id = $2 RETURNING *',
      [title, id]
    );
    res.status(200).json({ message: "Cập nhật tên cột thành công", column: updatedCol.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createColumn, updateColumn };