const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { getEquivalents } = require('../utils/carbon');

// GET /api/dashboard/stats — summary stats for logged-in user
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.id;

        const [[totals]] = await pool.query(
            `SELECT COUNT(*) as total_uploads,
              COALESCE(SUM(weight), 0) as total_weight,
              COALESCE(SUM(carbon_saved), 0) as total_carbon,
              COALESCE(SUM(CASE WHEN waste_type='biodegradable' THEN 1 ELSE 0 END), 0) as bio_count,
              COALESCE(SUM(CASE WHEN waste_type='recyclable' THEN 1 ELSE 0 END), 0) as rec_count,
              COALESCE(SUM(CASE WHEN waste_type='hazardous' THEN 1 ELSE 0 END), 0) as haz_count
       FROM waste_records WHERE user_id = ?`,
            [uid]
        );

        const [[monthTotals]] = await pool.query(
            `SELECT COALESCE(SUM(carbon_saved), 0) as month_carbon, COUNT(*) as month_uploads
       FROM waste_records WHERE user_id = ? AND MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())`,
            [uid]
        );

        const [[user]] = await pool.query('SELECT points FROM users WHERE id = ?', [uid]);

        const equivalents = getEquivalents(totals.total_carbon);

        res.json({
            total_uploads: totals.total_uploads,
            total_weight: parseFloat(totals.total_weight).toFixed(2),
            total_carbon: parseFloat(totals.total_carbon).toFixed(2),
            bio_count: totals.bio_count,
            rec_count: totals.rec_count,
            haz_count: totals.haz_count,
            month_carbon: parseFloat(monthTotals.month_carbon).toFixed(2),
            month_uploads: monthTotals.month_uploads,
            points: user?.points || 0,
            equivalents,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/monthly — last 6 months carbon saved trend
router.get('/monthly', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT DATE_FORMAT(created_at, '%Y-%m') as month,
              COALESCE(SUM(carbon_saved), 0) as total_carbon,
              COUNT(*) as uploads
       FROM waste_records WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY month ORDER BY month ASC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/weekly — last 7 days activity
router.get('/weekly', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT DATE(created_at) as day, COUNT(*) as uploads, COALESCE(SUM(carbon_saved), 0) as carbon
       FROM waste_records WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       GROUP BY day ORDER BY day ASC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/heatmap — all records with coordinates for map heatmaps
router.get('/heatmap', authMiddleware, async (req, res) => {
    try {
        // Return all records (not just user's) so the city-level heatmap is meaningful
        const [rows] = await pool.query(
            `SELECT lat, lng, waste_type, weight, carbon_saved
             FROM waste_records
             WHERE lat IS NOT NULL AND lng IS NOT NULL
             ORDER BY created_at DESC
             LIMIT 2000`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
