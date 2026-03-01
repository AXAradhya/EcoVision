const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

// GET /api/leaderboard — top users by carbon saved (all-time)
router.get('/', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.name, u.city, u.points,
              COALESCE(SUM(w.carbon_saved), 0) as total_carbon,
              COUNT(w.id) as uploads
       FROM users u LEFT JOIN waste_records w ON u.id = w.user_id
       WHERE u.role = 'user'
       GROUP BY u.id ORDER BY total_carbon DESC LIMIT 10`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/leaderboard/monthly — top users this month
router.get('/monthly', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.name, u.city, u.points,
              COALESCE(SUM(w.carbon_saved), 0) as total_carbon,
              COUNT(w.id) as uploads
       FROM users u LEFT JOIN waste_records w ON u.id = w.user_id
         AND MONTH(w.created_at) = MONTH(NOW()) AND YEAR(w.created_at) = YEAR(NOW())
       WHERE u.role = 'user'
       GROUP BY u.id ORDER BY total_carbon DESC LIMIT 10`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/leaderboard/city — city-wise rankings
router.get('/city', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.city, COUNT(DISTINCT u.id) as users,
              COALESCE(SUM(w.carbon_saved), 0) as total_carbon
       FROM users u LEFT JOIN waste_records w ON u.id = w.user_id
       WHERE u.city IS NOT NULL AND u.role = 'user'
       GROUP BY u.city ORDER BY total_carbon DESC LIMIT 10`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
