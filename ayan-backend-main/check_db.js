
require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'walletDB',
});

const promisePool = pool.promise();

async function check() {
    try {
        console.log('Checking database connection...');
        const [rows] = await promisePool.query('SELECT * FROM users LIMIT 1');
        console.log('Connection successful.');
        console.log('Users table columns:', rows.length > 0 ? Object.keys(rows[0]) : 'Table is empty, checking columns via DESCRIBE');

        const [columns] = await promisePool.query('DESCRIBE users');
        console.log('Columns:', columns.map(c => c.Field));

        process.exit(0);
    } catch (err) {
        console.error('Database check failed:', err.message);
        process.exit(1);
    }
}

check();
