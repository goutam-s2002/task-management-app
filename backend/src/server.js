const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { initDB, db } = require('./config/db');
const { initWebSocket } = require('./websocket/wsServer');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow all origins (localhost, Vercel deployments, custom domains)
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

// Root & Health check endpoints for Render
app.get('/', (req, res) => {
  res.json({
    name: 'TaskFlow API',
    status: 'online',
    health: '/health',
    websocket: '/ws'
  });
});

app.get(['/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: db.isTiDB() ? 'TiDB Connected' : 'Resilient Fallback Mode',
    websocket: 'Enabled on /ws'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message
  });
});

// Start server and initialize database & WebSockets
async function startServer() {
  // Initialize Database
  await initDB();

  // Initialize WebSockets
  initWebSocket(server);

  // Render requires listening on 0.0.0.0
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Task Management API Server running on port ${PORT}`);
    console.log(`📡 WebSocket endpoint: /ws`);
    console.log(`🗄️ Database mode: ${db.isTiDB() ? 'Live TiDB Cluster' : 'Resilient Fallback'}`);
    console.log(`======================================================\n`);
  });
}

startServer();
