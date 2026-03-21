const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

// Тіркелу
router.post('/register', async (req, res) => {
    try {
        const { full_name, nickname, password, school, grade } = req.body;

        if (!full_name || !nickname || !password || !school || !grade) {
            return res.status(400).json({ error: 'Барлық өрістерді толтырыңыз.' });
        }

        // Қолданушы бар-жоғын тексеру (лақап аты бойынша)
        const existingUser = await db.query('SELECT * FROM users WHERE nickname = $1', [nickname]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'Бұл лақап ат (nickname) бос емес!' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await db.query(
            'INSERT INTO users (full_name, nickname, password_hash, school, grade) VALUES ($1, $2, $3, $4, $5) RETURNING id, full_name, role',
            [full_name, nickname, hashedPassword, school, grade]
        );

        res.status(201).json({ message: 'Сәтті тіркелдіңіз!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Тіркелу кезінде қате кетті.' });
    }
});

// Кіру
router.post('/login', async (req, res) => {
    try {
        const { nickname, password } = req.body;
        
        if (!nickname || !password) {
            return res.status(400).json({ error: 'Лақап ат (Nickname) мен парольді енгізіңіз.' });
        }

        // Админ логиніне арналған арнайы тексеріс
        if (nickname === 'mansur123' && password === '060331') {
            const payload = {
                user: { id: 0, role: 'admin', full_name: 'Жүйелік Админ' }
            };
            return jwt.sign(
                payload,
                process.env.JWT_SECRET || 'secret',
                { expiresIn: '24h' },
                (err, token) => {
                    if (err) throw err;
                    res.json({ token, role: 'admin', full_name: 'Жүйелік Админ' });
                }
            );
        }

        const result = await db.query('SELECT * FROM users WHERE nickname = $1 OR full_name = $1', [nickname]);
        if (result.rows.length === 0) {
            return res.status(400).json({ error: 'Логин немесе пароль қате.' });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Логин немесе пароль қате.' });
        }

        const payload = {
            user: {
                id: user.id,
                role: user.role,
                full_name: user.full_name
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '24h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, role: user.role, full_name: user.full_name });
            }
        );
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Кіру кезінде қате кетті.' });
    }
});

module.exports = router;
