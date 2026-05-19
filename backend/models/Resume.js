const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileName: { type: String, required: true },
  filePath: { type: String },

  // Parsed Data
  parsedData: {
    name: String,
    email: String,
    phone: String,
    skills: [String],
    education: [{
      degree: String,
      institution: String,
      year: String
    }],
    experience: [{
      title: String,
      company: String,
      duration: String,
      description: String
    }],
    certifications: [String],
    summary: String,
    rawText: String
  },

  // Job Role Matching
  targetRole: {
    type: String,
    enum: ['Software Engineer', 'Business Analyst', 'Data Analyst', 'UI/UX Designer', 'Project Manager'],
    default: 'Software Engineer'
  },
  matchPercentage: { type: Number, default: 0 },
  matchingSkills: [String],
  missingSkills: [String],

  // Scores
  scores: {
    overall: { type: Number, default: 0 },
    ats: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 }
  },

  // AI Analysis
  analysis: {
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    atsKeywords: [String],
    missingKeywords: [String],
    readabilityScore: { type: Number, default: 0 }
  },

  // Skill Distribution
  skillDistribution: {
    technical: { type: Number, default: 0 },
    soft: { type: Number, default: 0 },
    tools: { type: Number, default: 0 },
    languages: { type: Number, default: 0 }
  },

  status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

resumeSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Resume', resumeSchema);
