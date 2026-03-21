const { Pool } = require('pg');
require('dotenv').config({ path: 'c:\\Users\\Lenovo\\.gemini\\antigravity\\scratch\\ubt_platform\\server\\.env' });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('DB Connection Error:', err);
    } else {
        console.log('DB Connected Successfully:', res.rows[0]);
    }
    pool.end();
});
