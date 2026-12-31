require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { pool } = require('./src/config/db');
const routes = require('./src/routes');
const { initSocket } = require('./src/services/socketService');
const errorHandler = require('./src/middlewares/errorHandler');
const { sendError } = require('./src/middlewares/responseHandler');

const app = express();
const server = http.createServer(app);

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS.'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const io = initSocket(server, allowedOrigins);
app.set('io', io);

app.use('/api/v1', routes);

app.use((req, res) => {
  return sendError(res, 404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`);
});

app.use(errorHandler);

const PORT = Number(process.env.PORT || 5000);

const startServer = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL connected.');
  } catch (err) {
    console.warn('PostgreSQL belum terhubung saat start:', err.message);
  }

  server.listen(PORT, () => {
    console.log(`SisaJadi backend running on http://localhost:${PORT}`);
  });
};

startServer();

module.exports = { app, server, io };
