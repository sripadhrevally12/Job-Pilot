const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  role: { type: String, required: true },
  jobDescription: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Applied', 'Interview', 'Offer', 'Rejected'],
    default: 'Applied',
  },
  appliedDate: { type: Date, default: Date.now },
  notes: { type: String, default: '' },
  matchScore: { type: Number, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);