const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// ─── Middleware ────────────────────────────────────────────────────────────
const corsOrigin = process.env.CLIENT_URL || (isProduction ? true : 'http://localhost:3000');
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/stats', require('./routes/stats'));

// ─── Health check (Render uses this) ──────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// ─── Serve React build in production ──────────────────────────────────────
if (isProduction) {
  const clientBuild = path.join(__dirname, '../client/build');
  const indexHtml = path.join(clientBuild, 'index.html');

  if (fs.existsSync(indexHtml)) {
    app.use(express.static(clientBuild));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(indexHtml);
    });
  } else {
    console.warn(
      '⚠️  client/build/index.html not found. Set Render build command to: npm install && npm run build:client'
    );
    app.get('/', (req, res) => {
      res.status(503).send('Client build missing. Redeploy after building the React app.');
    });
  }
}

// ─── Global error handler ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong.' });
});

// ─── Connect DB then start server ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
