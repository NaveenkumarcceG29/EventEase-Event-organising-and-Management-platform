import mongoose from 'mongoose';
const eventSchema = new mongoose.Schema({
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'Organizer', required: true, index: true },
  organizerId: { type: String, required: true },
  organizerName: { type: String, required: true },
  eventName: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  venue: { type: String, required: true, trim: true, maxlength: 160 },
  totalSeats: { type: Number, required: true, min: 1, max: 10000 },
  bookedSeats: { type: Number, default: 0, min: 0 }
}, { timestamps: true });
eventSchema.index({ date: 1, eventName: 1 });
export default mongoose.model('Event', eventSchema);
