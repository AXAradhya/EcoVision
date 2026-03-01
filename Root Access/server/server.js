const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { pool, initDatabase } = require('./config/db');

const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const recordsRoutes = require('./routes/records');
const dashboardRoutes = require('./routes/dashboard');
const leaderboardRoutes = require('./routes/leaderboard');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');
const pointsRoutes = require('./routes/points');
const rewardsRoutes = require('./routes/rewards');

const app = express();

// CORS — allow both dev ports
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://10.160.203.146:3001', 'http://10.160.203.146:3000'],
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/points', pointsRoutes);
app.use('/api/rewards', rewardsRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'EcoScan API', timestamp: new Date() }));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// Auto-create DB and tables, THEN start server
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`🌿 EcoScan API running on http://localhost:${PORT}`);
    });
});
