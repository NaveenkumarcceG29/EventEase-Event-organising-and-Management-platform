import { Router } from 'express';
import { z } from 'zod';
import Event from '../models/Event.js';
import { protect, allowRoles } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
const eventSchema = z.object({ eventName: z.string().trim().min(2).max(120), description: z.string().max(1000).optional(), date: z.string().min(1), time: z.string().min(1), venue: z.string().trim().min(2).max(160), totalSeats: z.coerce.number().int().min(1).max(10000) });
router.get('/', asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const filter = {};
  if (req.query.search && typeof req.query.search === 'string') filter.eventName = { $regex: req.query.search.slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const [events, total] = await Promise.all([Event.find(filter).sort({ date: 1 }).skip((page - 1) * limit).limit(limit), Event.countDocuments(filter)]);
  res.json({ events, page, pages: Math.ceil(total / limit), total });
}));
router.post('/', protect, allowRoles('organizer'), asyncHandler(async (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  const event = await Event.create({ ...parsed.data, date: new Date(parsed.data.date), organizer: req.user.id, organizerId: req.user.publicId, organizerName: req.user.name });
  res.status(201).json({ event });
}));
router.get('/mine', protect, allowRoles('organizer'), asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user.id }).sort({ createdAt: -1 });
  res.json({ events });
}));
router.delete('/:id', protect, allowRoles('organizer'), asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organizer: req.user.id });
  if (!event) return res.status(404).json({ message: 'Event not found.' });
  if (event.bookedSeats > 0) return res.status(400).json({ message: 'An event with bookings cannot be deleted.' });
  await event.deleteOne(); res.json({ message: 'Event deleted.' });
}));
export default router;
