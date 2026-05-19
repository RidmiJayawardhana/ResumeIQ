require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('../models/User');
const Resume = require('../models/Resume');

const SEED_USERS = [
  { name: 'Admin User', email: 'admin@resumeiq.com', password: 'Admin@12345', role: 'admin' },
  { name: 'Alex Johnson', email: 'user1@resumeiq.com', password: 'User@12345', role: 'user' },
  { name: 'Sarah Chen', email: 'user2@resumeiq.com', password: 'User@12345', role: 'user' }
];

const SAMPLE_RESUMES = [
  {
    fileName: 'alex_johnson_resume.pdf',
    targetRole: 'Software Engineer',
    parsedData: {
      name: 'Alex Johnson',
      email: 'alex.johnson@email.com',
      phone: '+1 (555) 123-4567',
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'Git', 'Docker', 'AWS', 'TypeScript', 'REST API'],
      education: [{ degree: 'B.S. Computer Science', institution: 'State University', year: '2020' }],
      experience: [
        { title: 'Senior Frontend Developer', company: 'TechCorp Inc.', duration: '2021 - Present', description: 'Led development of React applications' },
        { title: 'Junior Developer', company: 'StartupXYZ', duration: '2020 - 2021', description: 'Built REST APIs with Node.js' }
      ],
      certifications: ['AWS Certified Developer', 'MongoDB University Certificate'],
      summary: 'Full-stack developer with 3+ years of experience in React and Node.js'
    },
    matchPercentage: 87,
    matchingSkills: ['JavaScript', 'React', 'Node.js', 'SQL', 'Git', 'Docker', 'AWS', 'REST API'],
    missingSkills: ['Kubernetes', 'TypeScript (advanced)', 'Microservices'],
    scores: { overall: 82, ats: 85, skills: 88, experience: 78, formatting: 80 },
    analysis: {
      strengths: ['Strong frontend skills', 'Cloud experience', 'API development'],
      weaknesses: ['Limited DevOps experience', 'No microservices listed'],
      suggestions: ['Add Kubernetes experience', 'Include measurable achievements', 'Add CI/CD keywords'],
      atsKeywords: ['full stack', 'scalable', 'api', 'database'],
      missingKeywords: ['microservices', 'ci/cd', 'kubernetes'],
      readabilityScore: 88
    },
    skillDistribution: { technical: 70, soft: 15, tools: 10, languages: 5 },
    status: 'completed'
  },
  {
    fileName: 'sarah_chen_resume.pdf',
    targetRole: 'Data Analyst',
    parsedData: {
      name: 'Sarah Chen',
      email: 'sarah.chen@email.com',
      phone: '+1 (555) 987-6543',
      skills: ['Python', 'SQL', 'Tableau', 'Power BI', 'Excel', 'Pandas', 'NumPy', 'Machine Learning', 'R', 'Statistics'],
      education: [{ degree: 'M.S. Data Science', institution: 'Tech Institute', year: '2021' }],
      experience: [
        { title: 'Data Analyst', company: 'Analytics Corp', duration: '2021 - Present', description: 'Built dashboards and data pipelines' }
      ],
      certifications: ['Google Data Analytics Certificate', 'Tableau Desktop Specialist'],
      summary: 'Data analyst with expertise in Python, SQL, and business intelligence tools'
    },
    matchPercentage: 92,
    matchingSkills: ['Python', 'SQL', 'Tableau', 'Power BI', 'Pandas', 'NumPy', 'Statistics'],
    missingSkills: ['BigQuery', 'Looker'],
    scores: { overall: 88, ats: 90, skills: 92, experience: 82, formatting: 86 },
    analysis: {
      strengths: ['Strong analytics toolkit', 'BI tools expertise', 'Statistical knowledge'],
      weaknesses: ['Limited cloud data warehouse experience'],
      suggestions: ['Add BigQuery or Snowflake experience', 'Quantify business impact of analyses'],
      atsKeywords: ['data insights', 'dashboard', 'reporting', 'etl'],
      missingKeywords: ['bigquery', 'snowflake', 'etl pipeline'],
      readabilityScore: 92
    },
    skillDistribution: { technical: 65, soft: 10, tools: 20, languages: 5 },
    status: 'completed'
  }
];

const printCredentials = () => {
  console.log('\n' + '─'.repeat(52));
  console.log('  DATABASE SEEDED SUCCESSFULLY');
  console.log('─'.repeat(52));
  console.log('  DEMO CREDENTIALS (Development Only)');
  console.log('─'.repeat(52));
  console.log('  Admin User:');
  console.log('  Email   : admin@resumeiq.com');
  console.log('  Password: Admin@12345');
  console.log('─'.repeat(52));
  console.log('  Test Users:');
  console.log('  1. user1@resumeiq.com / User@12345');
  console.log('  2. user2@resumeiq.com / User@12345');
  console.log('─'.repeat(52) + '\n');
};

const seed = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/resumeiq';
    await mongoose.connect(uri);
    console.log('\nConnected to MongoDB for seeding...');

    // Seed users
    const createdUsers = [];
    for (const userData of SEED_USERS) {
      const exists = await User.findOne({ email: userData.email });
      if (!exists) {
        const user = await User.create(userData);
        createdUsers.push(user);
        console.log(`✓ Created user: ${userData.email}`);
      } else {
        createdUsers.push(exists);
        console.log(`→ User exists: ${userData.email}`);
      }
    }

    // Seed sample resumes for user1 and user2
    const user1 = createdUsers[1];
    const user2 = createdUsers[2];

    const resumeUsers = [user1._id, user2._id];
    for (let i = 0; i < SAMPLE_RESUMES.length; i++) {
      const resumeData = { ...SAMPLE_RESUMES[i], userId: resumeUsers[i] };
      const exists = await Resume.findOne({ userId: resumeUsers[i], fileName: resumeData.fileName });
      if (!exists) {
        await Resume.create(resumeData);
        console.log(`✓ Created resume: ${resumeData.fileName}`);
      } else {
        console.log(`→ Resume exists: ${resumeData.fileName}`);
      }
    }

    if (process.env.NODE_ENV !== 'test') {
      printCredentials();
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

// Run as script or export for server startup
const seedIfEmpty = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Empty database detected, running seed...');
      // Re-use seed logic inline to avoid mongoose reconnect
      for (const userData of SEED_USERS) {
        const exists = await User.findOne({ email: userData.email });
        if (!exists) await User.create(userData);
      }

      const users = await User.find({ email: { $in: ['user1@resumeiq.com', 'user2@resumeiq.com'] } });
      for (let i = 0; i < Math.min(users.length, SAMPLE_RESUMES.length); i++) {
        const exists = await Resume.findOne({ userId: users[i]._id });
        if (!exists) await Resume.create({ ...SAMPLE_RESUMES[i], userId: users[i]._id });
      }

      if (process.env.NODE_ENV === 'development') {
        printCredentials();
      }
    }
  } catch (error) {
    console.error('Auto-seed error:', error.message);
  }
};

// Run directly
if (require.main === module) {
  seed().then(() => process.exit(0));
}

module.exports = { seed, seedIfEmpty };
