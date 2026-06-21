require('dotenv').config();
const http = require('http');
const app = require('./app');
const { Server } = require('socket.io');
const setupSockets = require('./sockets');

// THÊM DÒNG NÀY: Import pool database vào để test
const pool = require('./config/database'); 

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

setupSockets(io);

pool.query('SELECT NOW()')
  .then((res) => {
    console.log('KẾT NỐI DATABASE THÀNH CÔNG!');
    console.log('Thời gian DB:', res.rows[0].now);
    
    server.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('LỖI KẾT NỐI DATABASE:');
    console.error(err.message);
    process.exit(1); 
  });