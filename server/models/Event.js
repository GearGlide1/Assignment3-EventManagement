import mongoose from 'mongoose'

export const categories = [
  'Workshop',
  'Technical',
  'Cultural',
  'Competition',
  'Talk / Seminar',
  'Sports',
  'Other',
]

const registrationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  registeredAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
})

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 110 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  category: { type: String, required: true, enum: categories },
  venue: { type: String, required: true, trim: true, maxlength: 140 },
  date: { type: Date, required: true, index: true },
  registrationDeadline: { type: Date, required: true },
  capacity: { type: Number, min: 1, required: true, validate: Number.isSafeInteger },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
  registrations: [registrationSchema],
})

export default mongoose.model('Event', eventSchema, 'campusmeet_events')
