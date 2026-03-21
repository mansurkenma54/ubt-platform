const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

// Auth Middleware (Орташа қабат)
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

const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Тек админге рұқсат.' });
    }
};

// Барлық тесттерді алу
router.get('/', authMiddleware, async (req, res) => {
    try {
        const result = await db.query('SELECT id, title, subject, duration_minutes, description, created_at FROM tests ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Жүйелік қате.' });
    }
});

// Нақты тесттің сұрақтарымен бірге алу
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const testId = req.params.id;
        const testResult = await db.query('SELECT * FROM tests WHERE id = $1', [testId]);
        if (testResult.rows.length === 0) return res.status(404).json({ error: 'Тест табылмады.' });

        const questionsResult = await db.query('SELECT * FROM questions WHERE test_id = $1 ORDER BY section ASC', [testId]);

        res.json({
            test: testResult.rows[0],
            questions: questionsResult.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Жүйелік қате.' });
    }
});

// Тест қосу (Тек админ үшін)
router.post('/', [authMiddleware, adminMiddleware], async (req, res) => {
    try {
        const { title, subject, duration_minutes, description, questions } = req.body;
        
        // Тестті сақтау
        const testRes = await db.query(
            'INSERT INTO tests (title, subject, duration_minutes, description) VALUES ($1, $2, $3, $4) RETURNING id',
            [title, subject, duration_minutes, description]
        );
        const testId = testRes.rows[0].id;

        // Сұрақтарды сақтау
        for (let q of questions) {
            await db.query(
                'INSERT INTO questions (test_id, section, question_text, options) VALUES ($1, $2, $3, $4)',
                [testId, q.section, q.question_text, JSON.stringify(q.options)]
            );
        }

        res.status(201).json({ message: 'Тест сәтті қосылды.', testId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Тест қосу қатесі.' });
    }
});

module.exports = router;
