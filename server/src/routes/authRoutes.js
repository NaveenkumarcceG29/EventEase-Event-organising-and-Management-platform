
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

import Organizer from '../models/Organizer.js';
import Participant from '../models/Participant.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const authActionLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(150),
  password: z.string().min(8).max(72)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(['organizer', 'participant'])
});

// Updated cookie configuration
const cookieOptions = () => ({
  httpOnly: true,
  secure: true,
  sameSite: 'none',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/'
});

const publicUser = (user, role) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role,
  publicId: role === 'organizer'
    ? user.organizerId
    : user.participantId
});

// REGISTER
router.post('/register/:role', authActionLimit, asyncHandler(async (req, res) => {
  const role = req.params.role;

  if (!['organizer', 'participant'].includes(role)) {
    return res.status(400).json({
      message: 'Invalid account type.'
    });
  }

  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: parsed.error.issues[0].message
    });
  }

  const Model = role === 'organizer' ? Organizer : Participant;

  const exists = await Model.findOne({
    email: parsed.data.email.toLowerCase()
  });

  if (exists) {
    return res.status(409).json({
      message: 'An account with this email already exists.'
    });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const prefix = role === 'organizer' ? 'ORG' : 'PAR';

  const publicId = `${prefix}${Date.now().toString().slice(-7)}${Math.floor(Math.random() * 90 + 10)}`;

  const user = await Model.create({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash,
    ...(role === 'organizer'
      ? { organizerId: publicId }
      : { participantId: publicId })
  });

  const token = jwt.sign(
    { id: user._id.toString(), role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie('event_token', token, cookieOptions())
    .status(201)
    .json({ user: publicUser(user, role) });
}));

// LOGIN
router.post('/login', authActionLimit, asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: 'Enter a valid email, password and account type.'
    });
  }

  const { email, password, role } = parsed.data;

  const Model = role === 'organizer' ? Organizer : Participant;

  const user = await Model.findOne({
    email: email.toLowerCase()
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({
      message: 'Incorrect email or password.'
    });
  }

  const token = jwt.sign(
    { id: user._id.toString(), role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie('event_token', token, cookieOptions())
    .json({ user: publicUser(user, role) });
}));

// LOGOUT
router.post('/logout', (req, res) => {
  res.clearCookie('event_token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/'
  }).json({
    message: 'Logged out successfully.'
  });
});

// GET CURRENT USER
router.get('/me', protect, asyncHandler(async (req, res) => {
  const Model = req.user.role === 'organizer'
    ? Organizer
    : Participant;

  const user = await Model.findById(req.user.id);

  res.json({
    user: publicUser(user, req.user.role)
  });
}));

export default router;
