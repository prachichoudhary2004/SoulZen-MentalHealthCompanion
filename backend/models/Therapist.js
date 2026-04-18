import mongoose from 'mongoose';

const therapistSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  coordinates: [{ type: Number }], // [lat, lng]
  specialties: [{ type: String }],
  problemCategories: [{ type: String }],
  professionalType: { type: String, required: true },
  experience: { type: String }, // e.g., '1-3', '10+'
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  contact: { type: String },
  email: { type: String },
  videoCall: { type: Boolean, default: false },
  availability: { type: String, enum: ['available', 'busy', 'offline'], default: 'available' },
  nextAvailable: { type: String },
  price: { type: Number },
  languages: [{ type: String }],
  therapyTypes: [{ type: String }],
  gender: { type: String },
  img: { type: String },
  bio: { type: String },
  education: { type: String },
  certifications: [{ type: String }],
  workingHours: { type: String },
  responseTime: { type: String }
}, {
  timestamps: true
});

export default mongoose.model('Therapist', therapistSchema);
