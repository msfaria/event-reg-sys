const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    date: { type: Date, required: true },
    venue: { type: String, required: true, trim: true, maxlength: 100 },
    seatLimit: { type: Number, required: true, min: 1 },
    seatsLeft: { type: Number, required: true, min: 0 },
    // Registrations are stored here: one user id per booked seat
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
