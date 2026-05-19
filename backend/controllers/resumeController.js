const Resume = require('../models/Resume');
const { parsePDF, extractResumeData } = require('../services/pdfService');
const { calculateScores } = require('../services/aiService');
const fs = require('fs');

// @desc    Upload and analyze resume
// @route   POST /api/resumes/upload
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { targetRole = 'Software Engineer' } = req.body;

    // Create initial record
    const resume = await Resume.create({
      userId: req.user._id,
      fileName: req.file.originalname,
      filePath: req.file.path,
      targetRole,
      status: 'processing'
    });

    // Process asynchronously but respond quickly with ID
    processResume(resume._id, req.file.path, targetRole);

    res.status(201).json({
      success: true,
      message: 'Resume uploaded, analysis in progress',
      data: { resumeId: resume._id, status: 'processing' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Process resume in background
const processResume = async (resumeId, filePath, targetRole) => {
  try {
    const text = await parsePDF(filePath);
    const parsedData = extractResumeData(text);
    const analysis = calculateScores(parsedData, text, targetRole);

    await Resume.findByIdAndUpdate(resumeId, {
      parsedData: { ...parsedData, skills: analysis.allSkills },
      targetRole,
      matchPercentage: analysis.matchPercentage,
      matchingSkills: analysis.matchingSkills,
      missingSkills: analysis.missingSkills,
      scores: analysis.scores,
      analysis: analysis.analysis,
      skillDistribution: analysis.skillDistribution,
      status: 'completed'
    });
  } catch (error) {
    await Resume.findByIdAndUpdate(resumeId, { status: 'failed' });
    console.error('Resume processing error:', error);
  }
};

// @desc    Get resume by ID
// @route   GET /api/resumes/:id
const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }
    res.json({ success: true, data: { resume } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all user resumes
// @route   GET /api/resumes
const getUserResumes = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', search = '', role = '' } = req.query;

    const query = { userId: req.user._id };
    if (search) query['parsedData.name'] = { $regex: search, $options: 'i' };
    if (role) query.targetRole = role;

    const resumes = await Resume.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-parsedData.rawText');

    const total = await Resume.countDocuments(query);

    res.json({
      success: true,
      data: {
        resumes,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }
    // Delete file if exists
    if (resume.filePath && fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }
    res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Re-analyze with different job role
// @route   PUT /api/resumes/:id/analyze
const reAnalyze = async (req, res) => {
  try {
    const { targetRole } = req.body;
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    const text = resume.parsedData?.rawText || '';
    const analysis = calculateScores(resume.parsedData, text, targetRole);

    const updated = await Resume.findByIdAndUpdate(
      req.params.id,
      {
        targetRole,
        matchPercentage: analysis.matchPercentage,
        matchingSkills: analysis.matchingSkills,
        missingSkills: analysis.missingSkills,
        scores: analysis.scores,
        analysis: analysis.analysis,
        skillDistribution: analysis.skillDistribution
      },
      { new: true }
    );

    res.json({ success: true, data: { resume: updated } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { uploadResume, getResume, getUserResumes, deleteResume, reAnalyze };
