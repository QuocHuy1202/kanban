const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser'); // THÊM MỚI
const routes = require('./routes/v1');

const app = express();

// SỬA LẠI CORS: Bắt buộc phải có credentials: true và trỏ đúng link Frontend
app.use(cors({
  origin: 'http://localhost:5173', // Đổi thành URL Frontend của bạn nếu khác
  credentials: true 
}));

app.use(express.json());
app.use(cookieParser()); // THÊM MỚI: Kích hoạt đọc Cookie

app.use('/api/v1', routes);

module.exports = app;