// AI-powered resume analysis service
// Uses keyword matching, NLP-style scoring, and job role intelligence

const JOB_ROLE_REQUIREMENTS = {
  'Software Engineer': {
    technical: ['javascript', 'python', 'java', 'react', 'node.js', 'sql', 'git', 'docker', 'aws', 'typescript', 'rest api', 'microservices', 'agile', 'ci/cd', 'linux'],
    soft: ['problem solving', 'teamwork', 'communication', 'analytical', 'debugging'],
    tools: ['github', 'jira', 'vs code', 'postman', 'kubernetes'],
    atsKeywords: ['software development', 'full stack', 'backend', 'frontend', 'api', 'database', 'scalable', 'performance']
  },
  'Business Analyst': {
    technical: ['sql', 'excel', 'power bi', 'tableau', 'data analysis', 'requirements gathering', 'process modeling', 'uml', 'jira'],
    soft: ['communication', 'stakeholder management', 'critical thinking', 'presentation', 'negotiation'],
    tools: ['confluence', 'microsoft office', 'visio', 'lucidchart'],
    atsKeywords: ['business requirements', 'process improvement', 'user stories', 'gap analysis', 'roi', 'kpi']
  },
  'Data Analyst': {
    technical: ['python', 'r', 'sql', 'excel', 'tableau', 'power bi', 'statistics', 'machine learning', 'pandas', 'numpy', 'data visualization'],
    soft: ['analytical thinking', 'attention to detail', 'problem solving', 'communication', 'storytelling'],
    tools: ['jupyter', 'google analytics', 'looker', 'snowflake', 'bigquery'],
    atsKeywords: ['data insights', 'trend analysis', 'dashboard', 'reporting', 'etl', 'data pipeline', 'metrics']
  },
  'UI/UX Designer': {
    technical: ['figma', 'sketch', 'adobe xd', 'prototyping', 'wireframing', 'user research', 'usability testing', 'design systems', 'html', 'css'],
    soft: ['creativity', 'empathy', 'communication', 'collaboration', 'attention to detail'],
    tools: ['invision', 'zeplin', 'miro', 'principle', 'adobe illustrator'],
    atsKeywords: ['user experience', 'user interface', 'interaction design', 'responsive design', 'accessibility', 'a/b testing']
  },
  'Project Manager': {
    technical: ['pmp', 'agile', 'scrum', 'kanban', 'risk management', 'budget management', 'resource planning', 'ms project'],
    soft: ['leadership', 'communication', 'problem solving', 'negotiation', 'conflict resolution', 'decision making'],
    tools: ['jira', 'asana', 'trello', 'monday.com', 'microsoft teams', 'confluence'],
    atsKeywords: ['project lifecycle', 'stakeholder management', 'deliverables', 'milestones', 'pmo', 'sprint planning']
  }
};

const TECHNICAL_SKILLS = new Set([
  'javascript', 'python', 'java', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'docker', 'kubernetes', 'aws', 'azure', 'gcp',
  'git', 'github', 'typescript', 'graphql', 'rest', 'api', 'html', 'css', 'sass', 'tailwind',
  'figma', 'sketch', 'adobe', 'photoshop', 'illustrator', 'tableau', 'power bi', 'excel',
  'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit',
  'linux', 'bash', 'shell', 'ci/cd', 'jenkins', 'terraform', 'ansible', 'spring', 'hibernate'
]);

const SOFT_SKILLS = new Set([
  'leadership', 'communication', 'teamwork', 'problem solving', 'analytical', 'creative',
  'adaptable', 'organized', 'detail oriented', 'time management', 'collaboration', 'critical thinking',
  'presentation', 'negotiation', 'mentoring', 'strategic', 'innovative', 'proactive'
]);

/**
 * Extract skills from resume text
 */
const extractSkills = (text) => {
  const lowerText = text.toLowerCase();
  const words = lowerText.split(/[\s,;:|•\-\/\n]+/);
  const bigrams = [];

  for (let i = 0; i < words.length - 1; i++) {
    bigrams.push(`${words[i]} ${words[i + 1]}`);
  }

  const allTokens = [...words, ...bigrams];

  const technical = [...TECHNICAL_SKILLS].filter(skill =>
    lowerText.includes(skill.toLowerCase())
  );

  const soft = [...SOFT_SKILLS].filter(skill =>
    lowerText.includes(skill.toLowerCase())
  );

  return { technical: [...new Set(technical)], soft: [...new Set(soft)] };
};

/**
 * Calculate match percentage against a target job role
 */
const calculateJobMatch = (skills, targetRole) => {
  const requirements = JOB_ROLE_REQUIREMENTS[targetRole];
  if (!requirements) return { matchPercentage: 0, matching: [], missing: [] };

  const allRequired = [...requirements.technical, ...requirements.soft];
  const allUserSkills = skills.map(s => s.toLowerCase());

  const matching = allRequired.filter(req =>
    allUserSkills.some(skill => skill.includes(req.toLowerCase()) || req.toLowerCase().includes(skill))
  );

  const missing = allRequired.filter(req =>
    !allUserSkills.some(skill => skill.includes(req.toLowerCase()) || req.toLowerCase().includes(skill))
  ).slice(0, 8);

  const matchPercentage = Math.min(95, Math.round((matching.length / allRequired.length) * 100));

  return { matchPercentage, matching, missing };
};

/**
 * Calculate ATS score based on keyword density and formatting signals
 */
const calculateATSScore = (text, targetRole) => {
  const requirements = JOB_ROLE_REQUIREMENTS[targetRole];
  const lowerText = text.toLowerCase();

  let score = 50; // base

  // Check ATS keywords
  const keywordsFound = requirements.atsKeywords.filter(kw => lowerText.includes(kw.toLowerCase()));
  score += (keywordsFound.length / requirements.atsKeywords.length) * 25;

  // Check for common resume sections (ATS friendly)
  const sections = ['experience', 'education', 'skills', 'summary', 'objective', 'certifications'];
  const sectionsFound = sections.filter(s => lowerText.includes(s));
  score += (sectionsFound.length / sections.length) * 15;

  // Check length (ATS prefers 400-800 words)
  const wordCount = text.split(/\s+/).length;
  if (wordCount >= 300 && wordCount <= 800) score += 10;
  else if (wordCount >= 200) score += 5;

  return Math.min(98, Math.round(score));
};

/**
 * Generate AI-powered improvement suggestions
 */
const generateSuggestions = (parsedData, targetRole, missingSkills, scores) => {
  const suggestions = [];
  const requirements = JOB_ROLE_REQUIREMENTS[targetRole];

  if (scores.ats < 70) {
    suggestions.push('Add more industry-specific keywords to improve ATS compatibility');
    suggestions.push(`Include these ATS-friendly terms: ${requirements.atsKeywords.slice(0, 3).join(', ')}`);
  }

  if (missingSkills.length > 0) {
    suggestions.push(`Add missing key skills: ${missingSkills.slice(0, 3).join(', ')}`);
  }

  if (!parsedData.summary) {
    suggestions.push('Add a compelling professional summary at the top of your resume');
  }

  if (parsedData.experience && parsedData.experience.length < 2) {
    suggestions.push('Expand your work experience section with more detailed descriptions');
  }

  if (parsedData.certifications && parsedData.certifications.length === 0) {
    suggestions.push(`Consider adding relevant certifications for ${targetRole} roles`);
  }

  suggestions.push('Quantify your achievements with specific metrics and numbers');
  suggestions.push('Use strong action verbs to start each bullet point');
  suggestions.push('Ensure consistent date formatting throughout your resume');

  if (parsedData.skills && parsedData.skills.length < 10) {
    suggestions.push('Expand your skills section with more relevant technical and soft skills');
  }

  return suggestions.slice(0, 8);
};

/**
 * Calculate all resume scores
 */
const calculateScores = (parsedData, text, targetRole) => {
  const { technical, soft } = extractSkills(text);
  const allSkills = [...new Set([...(parsedData.skills || []), ...technical])];

  const { matchPercentage, matching, missing } = calculateJobMatch(allSkills, targetRole);
  const atsScore = calculateATSScore(text, targetRole);

  // Skills score
  const skillsScore = Math.min(95, 40 + allSkills.length * 3);

  // Experience score based on years/mentions
  const expMentions = (text.match(/\d+\s*(years?|yrs?)/gi) || []).length;
  const experienceScore = Math.min(95, 50 + expMentions * 10 + (parsedData.experience?.length || 0) * 8);

  // Formatting score based on structure signals
  let formattingScore = 60;
  if (parsedData.email) formattingScore += 8;
  if (parsedData.phone) formattingScore += 8;
  if (parsedData.name) formattingScore += 8;
  if (parsedData.education?.length > 0) formattingScore += 8;
  if (parsedData.skills?.length > 5) formattingScore += 8;
  formattingScore = Math.min(95, formattingScore);

  // Overall score
  const overall = Math.round(
    (atsScore * 0.25 + skillsScore * 0.25 + experienceScore * 0.25 + formattingScore * 0.25)
  );

  const suggestions = generateSuggestions(parsedData, targetRole, missing, { ats: atsScore });

  // Skill distribution
  const skillDistribution = {
    technical: Math.round((technical.length / Math.max(allSkills.length, 1)) * 100),
    soft: Math.round((soft.length / Math.max(allSkills.length, 1)) * 100),
    tools: Math.min(30, Math.round(allSkills.length * 0.2)),
    languages: Math.min(25, Math.round(technical.length * 0.3))
  };

  return {
    scores: { overall, ats: atsScore, skills: skillsScore, experience: experienceScore, formatting: formattingScore },
    matchPercentage,
    matchingSkills: matching,
    missingSkills: missing,
    analysis: {
      strengths: matching.slice(0, 4),
      weaknesses: missing.slice(0, 3),
      suggestions,
      atsKeywords: JOB_ROLE_REQUIREMENTS[targetRole].atsKeywords,
      missingKeywords: missing,
      readabilityScore: Math.min(95, 65 + (parsedData.summary ? 15 : 0) + (parsedData.name ? 10 : 0))
    },
    skillDistribution,
    allSkills
  };
};

module.exports = { calculateScores, extractSkills, calculateJobMatch, JOB_ROLE_REQUIREMENTS };
