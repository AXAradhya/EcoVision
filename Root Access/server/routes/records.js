const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

// GET /api/records — user's own waste records with filters
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { type, from, to, min_carbon, max_carbon } = req.query;
        let query = 'SELECT * FROM waste_records WHERE user_id = ?';
        const params = [req.user.id];

        if (type) { query += ' AND waste_type = ?'; params.push(type); }
        if (from) { query += ' AND DATE(created_at) >= ?'; params.push(from); }
        if (to) { query += ' AND DATE(created_at) <= ?'; params.push(to); }
        if (min_carbon) { query += ' AND carbon_saved >= ?'; params.push(parseFloat(min_carbon)); }
        if (max_carbon) { query += ' AND carbon_saved <= ?'; params.push(parseFloat(max_carbon)); }

        query += ' ORDER BY created_at DESC';
        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/records/export — export user records as CSV
router.get('/export', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM waste_records WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );

        const headers = ['ID', 'Date', 'Waste Type', 'Weight (kg)', 'Carbon Saved (kg)', 'Confidence (%)', 'Image URL'];
        const csvRows = [headers.join(',')];

        for (const r of rows) {
            csvRows.push([
                r.id,
                new Date(r.created_at).toLocaleDateString(),
                r.waste_type,
                r.weight,
                r.carbon_saved,
                r.confidence ? r.confidence.toFixed(1) : '',
                r.image_url || '',
            ].join(','));
        }

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', 'attachment; filename=my_waste_records.csv');
        res.send(csvRows.join('\n'));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
