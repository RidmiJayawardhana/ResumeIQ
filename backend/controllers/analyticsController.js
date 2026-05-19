const Resume = require('../models/Resume');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
const getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const resumes = await Resume.find({ userId, status: 'completed' });
    const totalResumes = resumes.length;

    if (totalResumes === 0) {
      return res.json({
        success: true,
        data: {
          totalResumes: 0,
          avgScore: 0,
          avgMatch: 0,
          topSkills: [],
          roleDistribution: [],
          scoreDistribution: [],
          recentActivity: []
        }
      });
    }

    // Average scores
    const avgScore = Math.round(resumes.reduce((sum, r) => sum + (r.scores?.overall || 0), 0) / totalResumes);
    const avgMatch = Math.round(resumes.reduce((sum, r) => sum + (r.matchPercentage || 0), 0) / totalResumes);
    const avgATS = Math.round(resumes.reduce((sum, r) => sum + (r.scores?.ats || 0), 0) / totalResumes);

    // Top skills across all resumes
    const allSkills = resumes.flatMap(r => r.parsedData?.skills || []);
    const skillCounts = {};
    allSkills.forEach(s => { skillCounts[s] = (skillCounts[s] || 0) + 1; });
    const topSkills = Object.entries(skillCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([skill, count]) => ({ skill, count }));

    // Role distribution
    const roleCounts = {};
    resumes.forEach(r => { roleCounts[r.targetRole] = (roleCounts[r.targetRole] || 0) + 1; });
    const roleDistribution = Object.entries(roleCounts)
      .map(([role, count]) => ({ role, count, percentage: Math.round((count / totalResumes) * 100) }));

    // Score distribution
    const scoreRanges = { '0-40': 0, '41-60': 0, '61-75': 0, '76-90': 0, '91-100': 0 };
    resumes.forEach(r => {
      const s = r.scores?.overall || 0;
      if (s <= 40) scoreRanges['0-40']++;
      else if (s <= 60) scoreRanges['41-60']++;
      else if (s <= 75) scoreRanges['61-75']++;
      else if (s <= 90) scoreRanges['76-90']++;
      else scoreRanges['91-100']++;
    });
    const scoreDistribution = Object.entries(scoreRanges).map(([range, count]) => ({ range, count }));

    // Recent activity (last 7 resumes)
    const recentActivity = resumes
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 7)
      .map(r => ({
        id: r._id,
        name: r.parsedData?.name || r.fileName,
        role: r.targetRole,
        score: r.scores?.overall || 0,
        date: r.createdAt
      }));

    res.json({
      success: true,
      data: {
        totalResumes,
        avgScore,
        avgMatch,
        avgATS,
        topSkills,
        roleDistribution,
        scoreDistribution,
        recentActivity
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardAnalytics };
