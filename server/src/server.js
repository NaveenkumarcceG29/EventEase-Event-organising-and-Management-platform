import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
const port = process.env.PORT || 5000;
try {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
  await connectDB();
  app.listen(port, () => console.log(`Event_Ease API running on http://localhost:${port}`));
} catch (error) { console.error('Server startup failed:', error.message); process.exit(1); }
