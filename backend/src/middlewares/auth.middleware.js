const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // SỬA LẠI: Lấy token trực tiếp từ Cookie
  const token = req.cookies.token; 
  
  if (!token) return res.status(401).json({ message: "Không tìm thấy token. Vui lòng đăng nhập!" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (error) {
    return res.status(403).json({ message: "Token không hợp lệ hoặc đã hết hạn!" });
  }
};

module.exports = { verifyToken };