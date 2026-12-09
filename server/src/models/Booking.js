import mongoose from 'mongoose';
const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  participant: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true },
  seatNumber: { type: Number, required: true },
  bookingStatus: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  bookedAt: { type: Date, default: Date.now }
}, { timestamps: true });
bookingSchema.index({ event: 1, participant: 1 }, { unique: true });
bookingSchema.index({ event: 1, seatNumber: 1 }, { unique: true });
export default mongoose.model('Booking', bookingSchema);
