
require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'walletDB',
});

const promisePool = pool.promise();

async function updateSchema() {
    try {
        console.log('Updating users table schema...');

        const columns = [
            "ADD COLUMN name VARCHAR(255)",
            "ADD COLUMN aadhaar VARCHAR(20)",
            "ADD COLUMN wifi_name VARCHAR(255)",
            "ADD COLUMN wifi_password VARCHAR(255)",
            "ADD COLUMN role VARCHAR(50) DEFAULT 'user'",
            "ADD COLUMN custom_id VARCHAR(50) UNIQUE"
        ];

        for (const col of columns) {
            try {
                await promisePool.query(`ALTER TABLE users ${col}`);
                console.log(`Executed: ALTER TABLE users ${col}`);
            } catch (err) {
                // Error 1060: Duplicate column name
                if (err.errno === 1060) {
                    console.log(`Skipping existing column: ${col}`);
                } else {
                    console.error(`Error adding column ${col}:`, err.message);
                }
            }
        }

        console.log('Schema update complete.');
        process.exit(0);
    } catch (error) {
        0

        console.error('Schema update failed:', error.message);
        process.exit(1);
    }
}

updateSchema();
