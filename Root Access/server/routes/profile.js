const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

// GET /api/profile — user profile with badges and totals
router.get('/', authMiddleware, async (req, res) => {
    try {
        const [[user]] = await pool.query(
            'SELECT id, name, email, city, points, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        const [badges] = await pool.query(
            `SELECT b.id, b.name, b.description, b.icon, ub.earned_at
       FROM user_badges ub JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = ?`,
            [req.user.id]
        );

        const [[totals]] = await pool.query(
            `SELECT COALESCE(SUM(carbon_saved), 0) as total_carbon, COUNT(*) as total_uploads
       FROM waste_records WHERE user_id = ?`,
            [req.user.id]
        );

        res.json({ ...user, badges, total_carbon: totals.total_carbon, total_uploads: totals.total_uploads });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/profile — update name and city
router.put('/', authMiddleware, async (req, res) => {
    try {
        const { name, city } = req.body;
        await pool.query('UPDATE users SET name = ?, city = ? WHERE id = ?', [name, city, req.user.id]);
        res.json({ message: 'Profile updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
