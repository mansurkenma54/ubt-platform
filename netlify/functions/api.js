const express = require('express');
const serverless = require('serverless-http');
const cors = require('cors');

const authRoutes = require('../../server/routes/auth');
const testRoutes = require('../../server/routes/tests');
const resultRoutes = require('../../server/routes/results');

const app = express();

app.use(cors());
app.use(express.json());

// Маршруттар
app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/results', resultRoutes);

// Серверсіз (Serverless) функцияға экспорттау
module.exports.handler = serverless(app);
