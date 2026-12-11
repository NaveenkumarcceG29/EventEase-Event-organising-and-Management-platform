
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.disable('x-powered-by');

app.use(helmet());

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'https://event-ease-event-organising-and-man.vercel.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) ||
        origin === process.env.CLIENT_URL) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With'
  ]
}));

app.use(express.json({ limit: '10kb' }));

app.use(cookieParser());

// Clean incoming request data
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    const clean = (value) => {
      if (Array.isArray(value)) return value.map(clean);

      if (value && typeof value === 'object') {
        return Object.fromEntries(
          Object.entries(value)
            .filter(([key]) => !key.startsWith('$') && !key.includes('.'))
            .map(([key, val]) => [key, clean(val)])
        );
      }

      return value;
    };

    req.body = clean(req.body);
  }

  next();
});

// Rate limiting
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false
}));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Event_Ease'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
