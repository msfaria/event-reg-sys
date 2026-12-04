const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const EMAIL_RE = /^\S+@\S+\.\S+$/;

// POST /api/auth/register
router.post('/register', async (req, res) => {
  // String() blocks objects like {"$ne": null} (NoSQL injection)
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!name || name.length > 50) return res.status(400).json({ message: 'Name is required (max 50 characters)' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'A valid email is required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered' });

  await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: 'Registration successful, please log in' });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token, user: { name: user.name, role: user.role } });
});

module.exports = router;
