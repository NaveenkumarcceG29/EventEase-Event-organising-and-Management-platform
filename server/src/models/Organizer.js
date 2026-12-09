import mongoose from 'mongoose';
const organizerSchema = new mongoose.Schema({
  organizerId: { type: String, unique: true, required: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });
export default mongoose.model('Organizer', organizerSchema);
