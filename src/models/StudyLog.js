const mongoose = require('mongoose');

const studyLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  date: { type: Date, required: true },
  hours: { type: Number, required: true, min: 0 }
}, { timestamps: true });

studyLogSchema.index({ userId: 1, date: 1 }, { unique: false });

module.exports = mongoose.model('StudyLog', studyLogSchema);

