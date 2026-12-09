import { Router } from 'express';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.post('/:eventId', protect, allowRoles('participant'), asyncHandler(async (req, res) => {
  const alreadyBooked = await Booking.findOne({ event: req.params.eventId, participant: req.user.id, bookingStatus: 'confirmed' });
  if (alreadyBooked) return res.status(409).json({ message: 'You have already booked this event.' });
  // Atomic conditional update prevents two participants receiving the same seat number.
  const event = await Event.findOneAndUpdate(
    { _id: req.params.eventId, $expr: { $lt: ['$bookedSeats', '$totalSeats'] } },
    { $inc: { bookedSeats: 1 } }, { new: true }
  );
  if (!event) return res.status(400).json({ message: 'Event Full. No seats are available.' });
  const seatNumber = event.bookedSeats;
  try {
    const booking = await Booking.create({ bookingId: `BK${Date.now()}${Math.floor(Math.random() * 90 + 10)}`, event: event._id, participant: req.user.id, seatNumber });
    res.status(201).json({ booking, eventName: event.eventName });
  } catch (error) {
    await Event.updateOne({ _id: event._id }, { $inc: { bookedSeats: -1 } });
    if (error.code === 11000) return res.status(409).json({ message: 'You already have a booking for this event. Refresh and check My Bookings.' });
    throw error;
  }
}));
router.get('/mine', protect, allowRoles('participant'), asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ participant: req.user.id }).populate('event').sort({ bookedAt: -1 });
  res.json({ bookings });
}));
router.get('/event/:eventId', protect, allowRoles('organizer'), asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.eventId, organizer: req.user.id });
  if (!event) return res.status(404).json({ message: 'Event not found.' });
  const bookings = await Booking.find({ event: event._id, bookingStatus: 'confirmed' }).populate('participant', 'name email participantId').sort({ seatNumber: 1 });
  res.json({ bookings });
}));
export default router;
