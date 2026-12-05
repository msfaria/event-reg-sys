require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const app = express();

// Only the frontend origin may call the API (set CLIENT_ORIGIN on Render)
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'ok', message: 'Event Registration API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/events'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler (Express 5 forwards async errors here)
app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

// Create the admin account from env variables if it does not exist
async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!email || !password) return console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin account');
  await User.findOneAndUpdate(
    { email },
    { name: 'Admin', email, password: await bcrypt.hash(password, 10), role: 'admin' },
    { upsert: true }
  );
  console.log(`Admin account ready: ${email}`);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await seedAdmin();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
