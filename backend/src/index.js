/**
 * Main application entry point.
 * Sets up Express, creates the HTTP server, and initializes Socket.io.
 */
const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Setup Socket.io with CORS
const io = new Server(server, {
  cors: {
    origin: '*', // For development purposes. In production, set specific domains.
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Main route
app.get('/', (req, res) => {
  res.send('Coding Duel API is running');
});

// Setup sockets
const setupSockets = require('./sockets/socketHandler');
setupSockets(io, app);

// Store io instance on app
app.set('io', io);

// Start Contest Lifecycle Scheduler
const { startContestScheduler } = require('./services/contestScheduler');
startContestScheduler(io);

// Setup REST routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const dashboardRoutes = require('./routes/dashboardRoutes');
app.use('/api/dashboard', dashboardRoutes);

const matchRoutes = require('./routes/matchRoutes');
app.use('/api/match', matchRoutes);

const leaderboardRoutes = require('./routes/leaderboardRoutes');
app.use('/api/leaderboard', leaderboardRoutes);

const matchHistoryRoutes = require('./routes/matchHistoryRoutes');
app.use('/api/matches', matchHistoryRoutes);

const profileRoutes = require('./routes/profileRoutes');
app.use('/api/profile', profileRoutes);

const challengeRoutes = require('./routes/challengeRoutes');
app.use('/api/challenge', challengeRoutes);

const contestRoutes = require('./routes/contestRoutes');
app.use('/api/contests', contestRoutes);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
