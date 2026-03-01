const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

// GET /api/points/history — last 50 earning events for the logged-in user
router.get('/history', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT id, points, reason, record_id, created_at
             FROM points_log
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT 50`,
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/points/summary — total + breakdown by category
router.get('/summary', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.id;
        const [[user]] = await pool.query('SELECT points FROM users WHERE id = ?', [uid]);
        const [byType] = await pool.query(
            `SELECT waste_type, COUNT(*) as uploads, COALESCE(SUM(points_earned), 0) as pts
             FROM waste_records WHERE user_id = ? GROUP BY waste_type`,
            [uid]
        );
        const [streak] = await pool.query(
            `SELECT COUNT(DISTINCT DATE(created_at)) as days
             FROM waste_records
             WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`,
            [uid]
        );
        res.json({
            total_points: user?.points || 0,
            by_type: byType,
            active_days_30d: streak[0]?.days || 0,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
