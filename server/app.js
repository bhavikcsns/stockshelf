const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const batchRoutes = require('./routes/batch.routes');
const movementRoutes = require('./routes/movement.routes');
const userRoutes = require('./routes/user.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Render and Vercel sit behind a proxy; trust its X-Forwarded-For so rate limiting sees the real client IP.
app.set('trust proxy', 1);

// Only the frontend address(es) in CLIENT_URL may call this API from a browser.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim());

app.use(
  cors({
    origin(origin, callback) {
      // Requests with no Origin header (Postman, curl, server-to-server) are allowed.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    }
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, service: 'StockShelf API', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/movements', movementRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
