import jwt from 'jsonwebtoken';
import Organizer from '../models/Organizer.js';
import Participant from '../models/Participant.js';

export async function protect(req, res, next) {
  try {
    const token = req.cookies.event_token;
    if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const Model = payload.role === 'organizer' ? Organizer : Participant;
    const user = await Model.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Session is no longer valid.' });
    req.user = { id: user._id.toString(), role: payload.role, name: user.name,
      publicId: payload.role === 'organizer' ? user.organizerId : user.participantId };
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again.' });
  }
}
export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'You do not have permission for this action.' });
  next();
};
