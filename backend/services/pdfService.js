const fs = require('fs');
const path = require('path');

/**
 * Parse PDF and extract text content
 */
const parsePDF = async (filePath) => {
  try {
    const pdfParse = require('pdf-parse');
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF parse error:', error.message);
    throw new Error('Failed to parse PDF file');
  }
};

/**
 * Extract structured data from raw resume text
 */
const extractResumeData = (text) => {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // Extract email
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w{2,}/);
  const email = emailMatch ? emailMatch[0] : null;

  // Extract phone
  const phoneMatch = text.match(/(\+?\d[\d\s\-().]{8,}\d)/);
  const phone = phoneMatch ? phoneMatch[0].trim() : null;

  // Extract name (usually first non-empty line or before email)
  const name = extractName(lines, email);

  // Extract skills section
  const skills = extractSkillsSection(text);

  // Extract education
  const education = extractEducation(text);

  // Extract experience
  const experience = extractExperience(text);

  // Extract certifications
  const certifications = extractCertifications(text);

  // Extract summary
  const summary = extractSummary(text);

  return {
    name,
    email,
    phone,
    skills,
    education,
    experience,
    certifications,
    summary,
    rawText: text.substring(0, 5000)
  };
};

const extractName = (lines, email) => {
  // Skip lines that look like headers, emails, URLs
  for (const line of lines.slice(0, 5)) {
    if (line.length > 3 && line.length < 50 &&
      !line.includes('@') &&
      !line.includes('http') &&
      !line.match(/^\d/) &&
      line.split(' ').length <= 5 &&
      /^[A-Z]/.test(line)) {
      return line;
    }
  }
  return lines[0] || 'Unknown';
};

const SKILLS_KEYWORDS = [
  'javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go',
  'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring', 'laravel',
  'html', 'css', 'sass', 'tailwind', 'bootstrap', 'jquery',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'oracle',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'git', 'github',
  'machine learning', 'deep learning', 'nlp', 'tensorflow', 'pytorch', 'scikit-learn',
  'pandas', 'numpy', 'matplotlib', 'tableau', 'power bi', 'excel',
  'figma', 'sketch', 'adobe xd', 'photoshop', 'illustrator',
  'agile', 'scrum', 'kanban', 'jira', 'confluence', 'trello',
  'rest api', 'graphql', 'microservices', 'ci/cd', 'linux', 'bash',
  'leadership', 'communication', 'teamwork', 'problem solving', 'analytical',
  'project management', 'time management', 'critical thinking', 'creativity'
];

const extractSkillsSection = (text) => {
  const lowerText = text.toLowerCase();
  const found = SKILLS_KEYWORDS.filter(skill => lowerText.includes(skill.toLowerCase()));

  // Also try to find a "Skills" section and parse it
  const skillsMatch = text.match(/skills[:\s]*([^\n]+(?:\n[^\n]+){0,5})/i);
  let additionalSkills = [];
  if (skillsMatch) {
    additionalSkills = skillsMatch[1]
      .split(/[,|•\-\/\n]/)
      .map(s => s.trim())
      .filter(s => s.length > 2 && s.length < 30);
  }

  return [...new Set([...found.map(s => s.charAt(0).toUpperCase() + s.slice(1)), ...additionalSkills])].slice(0, 25);
};

const extractEducation = (text) => {
  const education = [];
  const eduPatterns = [
    /(?:bachelor|master|phd|doctorate|b\.?s\.?|m\.?s\.?|b\.?e\.?|b\.?tech|m\.?tech|mba|associate)[^\n]*/gi,
    /(?:university|college|institute|school)[^\n]*/gi
  ];

  const degrees = [];
  for (const pattern of eduPatterns) {
    const matches = text.match(pattern) || [];
    degrees.push(...matches.slice(0, 3));
  }

  if (degrees.length > 0) {
    education.push({
      degree: degrees[0]?.substring(0, 80) || 'Degree',
      institution: degrees[1]?.substring(0, 60) || 'Institution',
      year: (text.match(/20\d{2}|19\d{2}/g) || [''])[0]
    });
  }

  return education;
};

const extractExperience = (text) => {
  const experience = [];
  const expSection = text.match(/(?:experience|work history|employment)[:\s]*([\s\S]{0,1500}?)(?:education|skills|certifications|$)/i);

  if (expSection) {
    const expText = expSection[1];
    const lines = expText.split('\n').filter(l => l.trim().length > 10);

    for (let i = 0; i < Math.min(lines.length, 6); i += 2) {
      if (lines[i]) {
        experience.push({
          title: lines[i]?.substring(0, 60) || 'Position',
          company: lines[i + 1]?.substring(0, 50) || 'Company',
          duration: (text.match(/\d{4}\s*[-–]\s*(?:\d{4}|present)/i) || [''])[0],
          description: lines[i + 2]?.substring(0, 150) || ''
        });
      }
    }
  }

  return experience.slice(0, 4);
};

const extractCertifications = (text) => {
  const certPattern = /(?:certified|certification|certificate|aws|gcp|azure|pmp|cissp|cpa|cfa)[^\n]*/gi;
  const certs = (text.match(certPattern) || []).map(c => c.substring(0, 80));
  return [...new Set(certs)].slice(0, 5);
};

const extractSummary = (text) => {
  const summaryMatch = text.match(/(?:summary|objective|profile|about)[:\s]*([^\n]+(?:\n[^\n]+){0,3})/i);
  if (summaryMatch) {
    return summaryMatch[1].trim().substring(0, 300);
  }
  return null;
};

module.exports = { parsePDF, extractResumeData };
