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
    const { id } = req.params; // boardId
    const { email } = req.body;

    // 1. Tìm user theo email
    const userResult = await pool.query('SELECT id, name, avatar, email FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) return res.status(404).json({ message: "Không tìm thấy người dùng với email này!" });
    
    const userToAdd = userResult.rows[0];

    // 2. Kiểm tra xem user có phải là owner không (Owner thì không cần add vào bảng members)
    const boardResult = await pool.query('SELECT owner_id FROM boards WHERE id = $1', [id]);
    if (boardResult.rows[0].owner_id === userToAdd.id) {
      return res.status(400).json({ message: "Người này đã là Chủ bảng (Owner) rồi!" });
    }

    // 3. Kiểm tra xem đã là thành viên chưa
    const checkMember = await pool.query('SELECT * FROM board_members WHERE board_id = $1 AND user_id = $2', [id, userToAdd.id]);
    if (checkMember.rows.length > 0) return res.status(400).json({ message: "Người này đã có trong bảng!" });

    // 4. Thêm vào bảng
    await pool.query('INSERT INTO board_members (board_id, user_id) VALUES ($1, $2)', [id, userToAdd.id]);

    res.status(200).json({ message: "Đã thêm thành viên!", member: userToAdd });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const { id, userId } = req.params;
    await pool.query('DELETE FROM board_members WHERE board_id = $1 AND user_id = $2', [id, userId]);
    res.status(200).json({ message: "Đã xóa thành viên khỏi bảng!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const getAllBoards = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy ID của user đang đăng nhập từ token

    // Lấy các bảng mà user làm Chủ (Owner) HOẶC làm Thành viên (Member)
    const query = `
      SELECT DISTINCT b.*, u.name as owner_name 
      FROM boards b
      JOIN users u ON b.owner_id = u.id
      LEFT JOIN board_members bm ON b.id = bm.board_id
      WHERE b.owner_id = $1 OR bm.user_id = $1
      ORDER BY b.created_at DESC
    `;
    const { rows } = await pool.query(query, [userId]);

    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getBoardDetails, createBoard, addMember,removeMember, getAllBoards };