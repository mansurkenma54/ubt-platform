const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: 'Токен жоқ. Рұқсат етілмейді.' });

    try {
        const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'secret');
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Жарамсыз токен.' });
    }
};

// Нәтижені сақтау
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { test_id, score, time_spent_seconds } = req.body;
        const user_id = req.user.id;

        await db.query(
            'INSERT INTO results (user_id, test_id, score, time_spent_seconds) VALUES ($1, $2, $3, $4)',
            [user_id, test_id, score, time_spent_seconds]
        );

        res.status(201).json({ message: 'Нәтиже сақталды.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Нәтиже сақтау қатесі.' });
    }
});

// Рейтинг кестесін алу
router.get('/leaderboard', authMiddleware, async (req, res) => {
    try {
        const query = `
            SELECT r.id, u.full_name, u.school, u.grade, t.title as test_title, t.subject, r.score, r.time_spent_seconds, r.created_at
            FROM results r
            JOIN users u ON r.user_id = u.id
            JOIN tests t ON r.test_id = t.id
            ORDER BY r.score DESC, r.time_spent_seconds ASC
        `;
        const result = await db.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Кестені алу қатесі.' });
    }
});

module.exports = router;
