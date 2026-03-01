const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const guard = [authMiddleware, adminMiddleware];

// GET /api/admin/overview — system-wide stats
router.get('/overview', guard, async (req, res) => {
    try {
        const [[users]] = await pool.query(
            "SELECT COUNT(*) as total_users, SUM(points) as total_points FROM users WHERE role='user'"
        );
        const [[records]] = await pool.query(
            `SELECT COUNT(*) as total_records, COALESCE(SUM(weight),0) as total_weight,
              COALESCE(SUM(carbon_saved),0) as total_carbon,
              COALESCE(AVG(confidence),0) as avg_accuracy
       FROM waste_records`
        );
        const [typeBreakdown] = await pool.query(
            `SELECT waste_type, COUNT(*) as count, SUM(carbon_saved) as carbon
       FROM waste_records GROUP BY waste_type`
        );
        const [dailyUploads] = await pool.query(
            `SELECT DATE(created_at) as day, COUNT(*) as count
       FROM waste_records WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       GROUP BY day ORDER BY day ASC`
        );

        res.json({
            total_users: users.total_users,
            total_records: records.total_records,
            total_weight: parseFloat(records.total_weight).toFixed(2),
            total_carbon: parseFloat(records.total_carbon).toFixed(2),
            avg_accuracy: parseFloat(records.avg_accuracy).toFixed(1),
            type_breakdown: typeBreakdown,
            daily_uploads: dailyUploads,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/users — all users
router.get('/users', guard, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.name, u.email, u.city, u.points, u.is_blocked, u.created_at,
              COUNT(w.id) as uploads, COALESCE(SUM(w.carbon_saved),0) as total_carbon
       FROM users u LEFT JOIN waste_records w ON u.id = w.user_id
       WHERE u.role = 'user' GROUP BY u.id ORDER BY u.created_at DESC`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/admin/users/:id/block — toggle block
router.put('/users/:id/block', guard, async (req, res) => {
    try {
        const [user] = await pool.query('SELECT is_blocked FROM users WHERE id = ?', [req.params.id]);
        if (!user.length) return res.status(404).json({ message: 'User not found' });
        const newStatus = !user[0].is_blocked;
        await pool.query('UPDATE users SET is_blocked = ? WHERE id = ?', [newStatus, req.params.id]);
        res.json({ message: newStatus ? 'User blocked' : 'User unblocked', is_blocked: newStatus });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', guard, async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ message: 'User deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/admin/users/:id/badge — assign badge manually
router.post('/users/:id/badge', guard, async (req, res) => {
    try {
        const { badge_id } = req.body;
        await pool.query('INSERT IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)', [req.params.id, badge_id]);
        res.json({ message: 'Badge assigned' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/waste-records — all records
router.get('/waste-records', guard, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT wr.*, u.name as user_name, u.email as user_email
       FROM waste_records wr JOIN users u ON wr.user_id = u.id
       ORDER BY wr.created_at DESC LIMIT 200`
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/admin/waste-records/:id/correct — manual correction
router.put('/waste-records/:id/correct', guard, async (req, res) => {
    try {
        const { waste_type } = req.body;
        const carbonMap = { biodegradable: 0.5, recyclable: 2.5, hazardous: 1.0 };
        const [[record]] = await pool.query('SELECT weight FROM waste_records WHERE id = ?', [req.params.id]);
        if (!record) return res.status(404).json({ message: 'Record not found' });
        const newCarbon = carbonMap[waste_type] * record.weight;
        await pool.query(
            'UPDATE waste_records SET waste_type = ?, carbon_saved = ? WHERE id = ?',
            [waste_type, newCarbon, req.params.id]
        );
        res.json({ message: 'Record corrected', carbon_saved: newCarbon });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/admin/sustainability — global sustainability metrics
router.get('/sustainability', guard, async (req, res) => {
    try {
        const [[totals]] = await pool.query(
            'SELECT COALESCE(SUM(carbon_saved),0) as total_carbon FROM waste_records'
        );
        const c = parseFloat(totals.total_carbon);
        res.json({
            total_carbon: c.toFixed(2),
            trees_planted: (c / 21).toFixed(1),
            cars_removed: (c / 2100).toFixed(3),
            electricity_saved_kwh: (c / 0.233).toFixed(1),
            fuel_liters_saved: (c / 2.31).toFixed(1),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
