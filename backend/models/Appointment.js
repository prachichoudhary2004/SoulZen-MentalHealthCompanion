import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  therapist: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapist', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  type: { type: String, enum: ['individual', 'couple', 'family', 'video'], default: 'individual' },
  notes: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' }
}, {
  timestamps: true
});

export default mongoose.model('Appointment', appointmentSchema);
