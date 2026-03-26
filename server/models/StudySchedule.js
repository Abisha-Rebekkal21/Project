const mongoose = require('mongoose');

const StudyScheduleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  dailyStudyHours: { type: Number, default: 4 },
  
  // Array of scheduled tasks
  schedule: [{
    date: { type: Date, required: true },
    tasks: [{
      topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
      name: { type: String }, 
      duration: { type: Number }, // Hours
      isCompleted: { type: Boolean, default: false },
      priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }
    }]
  }],
  
  aiContext: {
    userGoals: { type: String },
    weakAreas: [{ type: String }],
    lastGenerated: { type: Date, default: Date.now }
  }
}, { timestamps: true });

module.exports = mongoose.model('StudySchedule', StudyScheduleSchema);
