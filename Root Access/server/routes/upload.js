const express = require('express');
const router = express.Router();
const path = require('path');
const { pool } = require('../config/db');
const upload = require('../middleware/upload');
const { authMiddleware } = require('../middleware/auth');
const { classifyWaste } = require('../utils/aiClassifier');
const { calculateCarbon, calculatePointsDetailed } = require('../utils/carbon');

// POST /api/upload — upload image, classify with AI, calculate points, save
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { weight, lat, lng, note } = req.body;
        if (!req.file) return res.status(400).json({ message: 'Image is required' });
        if (!weight || isNaN(weight) || parseFloat(weight) <= 0) {
            return res.status(400).json({ message: 'Valid weight is required' });
        }

        const weightKg = parseFloat(weight);
        const imageUrl = `/uploads/${req.file.filename}`;
        const imagePath = path.join(__dirname, '..', 'uploads', req.file.filename);
        const uid = req.user.id;

        // AI Classification
        const classification = await classifyWaste(req.file.originalname, imagePath, note || '');
        const carbonSaved = calculateCarbon(classification.waste_type, weightKg);

        // ── Points calculation ───────────────────────────────────────────────
        // 1. Is this the user's first upload today?
        const [[todayRow]] = await pool.query(
            `SELECT COUNT(*) as cnt FROM waste_records
             WHERE user_id = ? AND DATE(created_at) = CURDATE()`,
            [uid]
        );
        const isFirstToday = todayRow.cnt === 0;

        // 2. Consecutive-day streak (count distinct days going back from yesterday)
        const [streakRows] = await pool.query(
            `SELECT DATE(created_at) as d
             FROM waste_records
             WHERE user_id = ?
             GROUP BY DATE(created_at)
             ORDER BY d DESC
             LIMIT 30`,
            [uid]
        );
        let streakDays = isFirstToday ? 1 : 0;
        if (streakRows.length > 0) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            let expected = new Date(today);
            if (!isFirstToday) expected.setDate(expected.getDate() - 1);
            for (const row of streakRows) {
                const d = new Date(row.d);
                d.setHours(0, 0, 0, 0);
                if (d.getTime() === expected.getTime()) {
                    streakDays++;
                    expected.setDate(expected.getDate() - 1);
                } else break;
            }
        }

        const { total: pointsEarned, breakdown } = calculatePointsDetailed(
            classification.waste_type, weightKg, isFirstToday, streakDays
        );

        // ── Save to DB ───────────────────────────────────────────────────────
        let recordId = null;
        try {
            const [result] = await pool.query(
                `INSERT INTO waste_records
                    (user_id, waste_type, weight, carbon_saved, confidence, image_url,
                     product_name, disposal_tip, reasoning, model, points_earned, lat, lng)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    uid, classification.waste_type, weightKg, carbonSaved,
                    classification.confidence, imageUrl,
                    classification.product_name || null,
                    classification.disposal_tip || null,
                    classification.reasoning || null,
                    classification.model || null,
                    pointsEarned,
                    lat || null, lng || null,
                ]
            );
            recordId = result.insertId;

            // Update user total points
            await pool.query('UPDATE users SET points = points + ? WHERE id = ?', [pointsEarned, uid]);

            // Write each breakdown line to points_log
            for (const item of breakdown) {
                await pool.query(
                    'INSERT INTO points_log (user_id, points, reason, record_id) VALUES (?, ?, ?, ?)',
                    [uid, item.points, item.label, recordId]
                );
            }

            // Award badges
            const [[userRow]] = await pool.query('SELECT points FROM users WHERE id = ?', [uid]);
            const totalPoints = userRow?.points || 0;
            const [badges] = await pool.query('SELECT * FROM badges WHERE points_required <= ?', [totalPoints]);
            for (const badge of badges) {
                await pool.query('INSERT IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)', [uid, badge.id]);
            }
        } catch (dbErr) {
            console.warn('[Upload] DB save skipped:', dbErr.message);
        }

        res.status(201).json({
            message: 'Upload successful',
            record: {
                id: recordId,
                waste_type: classification.waste_type,
                confidence: classification.confidence,
                product_name: classification.product_name,
                product_description: classification.product_description,
                disposal_tip: classification.disposal_tip,
                reasoning: classification.reasoning,
                model: classification.model,
                weight: weightKg,
                carbon_saved: carbonSaved,
                points_earned: pointsEarned,
                points_breakdown: breakdown,
                streak_days: streakDays,
                image_url: imageUrl,
            }
        });
    } catch (err) {
        console.error('[Upload Error]', err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

module.exports = router;
