const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  try {
    const { email, password, name, username, avatar } = req.body;

    // 1. Kiểm tra đầu vào (Tránh lỗi DB khi FE gửi thiếu)
    if (!email || !password || !name || !username) {
      return res.status(400).json({ message: "Vui lòng điền đầy đủ thông tin!" });
    }

    // 2. Kiểm tra xem email HOẶC username đã tồn tại chưa
    const userCheck = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR username = $2', 
      [email, username]
    );
    
    // Tách rõ thông báo lỗi để Frontend dễ hiển thị
    if (userCheck.rows.length > 0) {
      const existingUser = userCheck.rows[0];
      if (existingUser.email === email) {
        return res.status(400).json({ message: "Email này đã được sử dụng!" });
      }
      if (existingUser.username === username) {
        return res.status(400).json({ message: "Username này đã có người lấy!" });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Lưu User kèm theo username
    const newUser = await pool.query(
      'INSERT INTO users (email, password, name, username, avatar) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, username, name, avatar',
      [email, hashedPassword, name, username, avatar || `https://i.pravatar.cc/150?u=${email}`]
    );

    res.status(201).json({ message: "Đăng ký thành công!", user: newUser.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    // 1. Nhận tài khoản (có thể là email HOẶC username từ form Login)
    const { email, username, password } = req.body;
    const identifier = email || username; // Ưu tiên lấy cái nào có dữ liệu

    if (!identifier || !password) {
      return res.status(400).json({ message: "Vui lòng nhập tài khoản và mật khẩu!" });
    }

    // 2. Tìm User bằng cả Email hoặc Username
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR username = $1', 
      [identifier]
    );

    if (rows.length === 0) return res.status(404).json({ message: "Tài khoản không tồn tại!" });
    
    const user = rows[0];

    // 3. So sánh mật khẩu
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ message: "Mật khẩu không đúng!" });

    // 4. Tạo Token
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

    delete user.password; // Ẩn mật khẩu trước khi trả về FE

    // 5. Nhét token vào httpOnly Cookie
    res.cookie('token', token, {
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production', 
      sameSite: 'lax', 
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 ngày
    });

    res.status(200).json({ message: "Đăng nhập thành công!", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const logout = (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: "Đã đăng xuất thành công!" });
};

module.exports = { register, login, logout };