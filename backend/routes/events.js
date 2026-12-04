const express = require('express');
const Event = require('../models/Event');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();
const HIDE = '-attendees'; // never expose who registered

// Validate and clean event input; returns null if invalid
function readEvent(body) {
  const title = String(body.title || '').trim();
  const venue = String(body.venue || '').trim();
  const date = new Date(body.date);
  const seatLimit = Number(body.seatLimit);
  if (!title || title.length > 100 || !venue || venue.length > 100) return null;
  if (isNaN(date.getTime()) || !Number.isInteger(seatLimit) || seatLimit < 1) return null;
  return { title, venue, date, seatLimit };
}
const INVALID = { message: 'Title, venue (max 100 chars), a valid date and seat limit (whole number >= 1) are required' };

// GET /api/events - public list
router.get('/events', async (req, res) => {
  res.json(await Event.find().select(HIDE).sort({ date: 1 }));
});

// POST /api/events - admin: add
router.post('/events', auth, adminOnly, async (req, res) => {
  const data = readEvent(req.body);
  if (!data) return res.status(400).json(INVALID);
  const event = await Event.create({ ...data, seatsLeft: data.seatLimit });
  res.status(201).json(event);
});

// PUT /api/events/:id - admin: update
router.put('/events/:id', auth, adminOnly, async (req, res) => {
  const data = readEvent(req.body);
  if (!data) return res.status(400).json(INVALID);
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const booked = event.attendees.length;
  if (data.seatLimit < booked) {
    return res.status(400).json({ message: `Seat limit cannot be lower than ${booked} (already registered)` });
  }
  Object.assign(event, data, { seatsLeft: data.seatLimit - booked });
  await event.save();
  res.json(event);
});

// DELETE /api/events/:id - admin: delete
router.delete('/events/:id', auth, adminOnly, async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ message: 'Event deleted' });
});

// POST /api/events/:id/register - user: book a seat
// Single atomic update: succeeds only if a seat is left and user is not already registered
router.post('/events/:id/register', auth, async (req, res) => {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, seatsLeft: { $gt: 0 }, attendees: { $ne: req.user.id } },
    { $inc: { seatsLeft: -1 }, $push: { attendees: req.user.id } },
    { new: true }
  );
  if (event) return res.json({ message: 'Registered successfully', seatsLeft: event.seatsLeft });

  const existing = await Event.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Event not found' });
  if (existing.attendees.some((id) => id.equals(req.user.id))) {
    return res.status(409).json({ message: 'You are already registered for this event' });
  }
  res.status(400).json({ message: 'Event is full' });
});

// DELETE /api/events/:id/register - user: cancel own registration
router.delete('/events/:id/register', auth, async (req, res) => {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, attendees: req.user.id },
    { $inc: { seatsLeft: 1 }, $pull: { attendees: req.user.id } },
    { new: true }
  );
  if (!event) return res.status(404).json({ message: 'Registration not found' });
  res.json({ message: 'Registration cancelled', seatsLeft: event.seatsLeft });
});

// GET /api/my-registrations - only the logged-in user's events
router.get('/my-registrations', auth, async (req, res) => {
  res.json(await Event.find({ attendees: req.user.id }).select(HIDE).sort({ date: 1 }));
});

module.exports = router;
