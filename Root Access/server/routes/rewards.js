const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

// GET /api/rewards/catalog — list all available rewards
router.get('/catalog', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM rewards_catalog WHERE is_active = 1 ORDER BY points_cost ASC'
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/rewards/my — redemptions made by the user
router.get('/my', authMiddleware, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT r.*, rc.title, rc.category, rc.icon
             FROM reward_redemptions r
             JOIN rewards_catalog rc ON rc.id = r.reward_id
             WHERE r.user_id = ?
             ORDER BY r.redeemed_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/rewards/redeem/:id — redeem a reward
router.post('/redeem/:id', authMiddleware, async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const uid = req.user.id;
        const rewardId = parseInt(req.params.id);

        // Fetch reward
        const [[reward]] = await conn.query(
            'SELECT * FROM rewards_catalog WHERE id = ? AND is_active = 1', [rewardId]
        );
        if (!reward) return res.status(404).json({ message: 'Reward not found' });

        // Check stock
        if (reward.stock !== null && reward.stock <= 0) {
            return res.status(400).json({ message: 'Reward out of stock' });
        }

        // Check user points
        const [[user]] = await conn.query('SELECT points FROM users WHERE id = ?', [uid]);
        if (!user || user.points < reward.points_cost) {
            return res.status(400).json({ message: `Not enough points (need ${reward.points_cost}, have ${user?.points || 0})` });
        }

        // Generate unique coupon code
        const code = `ECO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

        // Deduct points
        await conn.query('UPDATE users SET points = points - ? WHERE id = ?', [reward.points_cost, uid]);

        // Decrease stock if limited
        if (reward.stock !== null) {
            await conn.query('UPDATE rewards_catalog SET stock = stock - 1 WHERE id = ?', [rewardId]);
        }

        // Record redemption
        await conn.query(
            'INSERT INTO reward_redemptions (user_id, reward_id, points_spent, coupon_code) VALUES (?, ?, ?, ?)',
            [uid, rewardId, reward.points_cost, code]
        );

        // Log points deduction
        await conn.query(
            'INSERT INTO points_log (user_id, points, reason) VALUES (?, ?, ?)',
            [uid, -reward.points_cost, `Redeemed: ${reward.title}`]
        );

        await conn.commit();
        res.json({ message: 'Redeemed successfully!', coupon_code: code, reward: reward.title, points_spent: reward.points_cost });
    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    } finally {
        conn.release();
    }
});

module.exports = router;
