// src/controllers/board.controller.js
const pool = require('../config/database');

const getBoardDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Lấy thông tin Bảng
    const boardResult = await pool.query('SELECT * FROM boards WHERE id = $1', [id]);
    if (boardResult.rows.length === 0) return res.status(404).json({ message: "Bảng không tồn tại" });
    const board = boardResult.rows[0];

    // 2. Lấy danh sách Thành viên (JOIN bảng users và board_members)
    const membersQuery = `
      SELECT u.id, u.name, u.avatar 
      FROM users u 
      JOIN board_members bm ON u.id = bm.user_id 
      WHERE bm.board_id = $1
    `;
    const membersResult = await pool.query(membersQuery, [id]);

    // 3. Lấy danh sách Cột
    const columnsResult = await pool.query('SELECT * FROM columns WHERE board_id = $1 ORDER BY position ASC', [id]);

    // 4. Lấy danh sách Thẻ kèm theo Avatar người được giao và Số lượng Comment
    const cardsQuery = `
      SELECT c.*, 
             (SELECT COUNT(*) FROM comments cm WHERE cm.card_id = c.id) as comments_count,
             (
               SELECT json_agg(json_build_object('id', u.id, 'avatar', u.avatar))
               FROM users u 
               JOIN card_assignees ca ON u.id = ca.user_id 
               WHERE ca.card_id = c.id
             ) as assignees
      FROM cards c 
      WHERE c.board_id = $1 
      ORDER BY c.position ASC
    `;
    const cardsResult = await pool.query(cardsQuery, [id]);

    // Format lại đúng cấu trúc cho Frontend (Nhét Cards vào trong từng Column)
    const formattedColumns = columnsResult.rows.map(col => {
      return {
        ...col,
        cards: cardsResult.rows.filter(card => card.column_id === col.id).map(card => ({
            ...card,
            comments: parseInt(card.comments_count) || 0,
            assignees: card.assignees || [] // Trả về mảng rỗng nếu không có ai
        }))
      };
    });

    // Trả về kết quả cuối cùng
    res.status(200).json({
      ...board,
      members: membersResult.rows,
      columns: formattedColumns
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const createBoard = async (req, res) => {
  try {
    const { title } = req.body;
    const ownerId = req.user.id; // Lấy từ token

    // 1. Tạo Board
    const newBoard = await pool.query(
      'INSERT INTO boards (title, owner_id) VALUES ($1, $2) RETURNING *',
      [title, ownerId]
    );
    const boardId = newBoard.rows[0].id;

    // 2. Tự động thêm Owner vào bảng board_members
    await pool.query('INSERT INTO board_members (board_id, user_id) VALUES ($1, $2)', [boardId, ownerId]);

    res.status(201).json({ message: "Tạo bảng thành công", board: newBoard.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addMember = async (req, res) => {
  try {
    const { boardId, email } = req.body;

    // Tìm user theo email
    const user = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (user.rows.length === 0) return res.status(404).json({ message: "Email không tồn tại trên hệ thống!" });

    const userId = user.rows[0].id;

    // Thêm vào bảng members
    await pool.query('INSERT INTO board_members (board_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [boardId, userId]);

    res.status(200).json({ message: "Đã thêm thành viên vào bảng!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


module.exports = { getBoardDetails, createBoard, addMember };