const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
require('dotenv').config();

const router = express.Router();

// Utility to generate custom ID
function generateCustomId(role) {
  const prefix = role === 'owner' ? 'OWN' : 'USR';
  // Generate 4 random digits
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${random}`;
}

router.post('/signup', async (req, res) => {
  const { username, email, password, aadhaar, wifiName, wifiPassword, role } = req.body;

  // Basic validation
  // username is mapped to 'name' in DB based on request
  // role is optional, defaults to 'user'

  if (!username || !email || !password || !aadhaar) {
    return res.status(400).json({ error: 'Name, Email, Password, and Aadhaar are required' });
  }

  const userRole = role === 'owner' ? 'owner' : 'user';
  const customId = generateCustomId(userRole);

  try {
    const [exists] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (username, name, email, password, aadhaar, wifi_name, wifi_password, role, custom_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [username, username, email, hashed, aadhaar, wifiName || null, wifiPassword || null, userRole, customId]
    );
    const userId = result.insertId;

    // create wallet row
    await db.query('INSERT INTO wallets (user_id, balance) VALUES (?, 0)', [userId]);

    res.status(201).json({ message: 'User created', userId, customId, role: userRole, wifiName: wifiName || null });
  } catch (err) {
    console.error('signup err', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/signin', async (req, res) => {
  // identifier can be email or customId
  const { identifier, password } = req.body;
  if (!identifier || !password) return res.status(400).json({ error: 'ID/Email & password required' });

  try {
    // Check both email and custom_id
    const [rows] = await db.query('SELECT * FROM users WHERE email = ? OR custom_id = ?', [identifier, identifier]);
    if (!rows.length) return res.status(400).json({ error: 'User not found' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '12h' });

    res.json({
      message: 'Signin successful',
      token,
      userId: user.id,
      role: user.role,
      customId: user.custom_id,
      name: user.username,
      wifiName: user.wifi_name
    });
  } catch (err) {
    console.error('signin err', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
