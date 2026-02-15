import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// Skills database
const SKILLS = [
  // Languages
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin', 'Scala', 'R',
  // Frontend
  'React', 'Vue', 'Angular', 'HTML', 'CSS', 'SASS', 'Tailwind', 'Bootstrap', 'jQuery', 'Next.js', 'Redux', 'Webpack',
  // Backend
  'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Rails', 'Laravel', 'FastAPI', 'GraphQL', 'REST',
  // Database
  'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Firebase', 'DynamoDB', 'Oracle',
  // Cloud/DevOps
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'CI/CD', 'Terraform', 'Linux',
  // Data/ML
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Data Analysis', 'Statistics',
  // Design
  'Figma', 'Sketch', 'Adobe XD', 'UI Design', 'UX Design', 'User Research', 'Prototyping',
  // Soft Skills
  'Leadership', 'Communication', 'Agile', 'Scrum', 'Project Management', 'Product Strategy', 'Problem Solving'
];

// Extract text from PDF
async function extractPdfText(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map(item => item.str);
      fullText += strings.join(' ') + '\n';
    }

    return fullText;
  } catch (err) {
    console.error('PDF extraction error:', err);
    return '';
  }
}

// Extract text from DOCX
async function extractDocxText(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (err) {
    console.error('DOCX extraction error:', err);
    return '';
  }
}

// Extract text from plain text file
async function extractPlainText(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => resolve('');
    reader.readAsText(file);
  });
}

// Parse name from text
function parseName(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i];

    // Skip common headers
    if (/^(resume|cv|curriculum|profile|summary|contact|email|phone|address|objective)/i.test(line)) continue;
    if (line.includes('@') || line.match(/^\d/) || line.match(/^[\+\(]/)) continue;
    if (line.length > 50 || line.length < 2) continue;

    // Check if it looks like a name
    if (/^[A-Z][a-z]+(\s+[A-Z][a-z]+)+$/.test(line)) {
      return line;
    }
    if (/^[A-Z][a-z]+\s+[A-Z]\.?\s+[A-Z][a-z]+$/.test(line)) {
      return line;
    }
    if (/^[A-Z][A-Za-z]+\s+[A-Z][A-Za-z]+$/.test(line)) {
      return line;
    }
  }

  // Fallback: look for "Name:" pattern
  const nameMatch = text.match(/name[:\s]+([A-Z][a-z]+\s+[A-Z][a-z]+)/i);
  if (nameMatch) return nameMatch[1];

  return '';
}

// Parse email
function parseEmail(text) {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : '';
}

// Parse phone
function parsePhone(text) {
  const patterns = [
    /\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/,
    /\+?91[-.\s]?[0-9]{10}/,
    /[0-9]{3}[-.\s][0-9]{3}[-.\s][0-9]{4}/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[0];
  }
  return '';
}

// Parse experience
function parseExperience(text) {
  const patterns = [
    /(\d+)\+?\s*(?:years?|yrs?)[\s\w]*experience/i,
    /experience[\s:]+(\d+)\+?\s*(?:years?|yrs?)/i,
    /(\d+)\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:work|professional)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const years = parseInt(match[1]);
      if (years > 0 && years < 50) return years;
    }
  }

  // Calculate from dates
  const yearMatches = text.match(/\b(20[0-2]\d|19[89]\d)\b/g);
  if (yearMatches && yearMatches.length >= 2) {
    const years = yearMatches.map(y => parseInt(y)).sort((a, b) => a - b);
    const range = years[years.length - 1] - years[0];
    if (range > 0 && range < 40) return range;
  }

  // Seniority keywords
  if (/senior|lead|principal|director|manager/i.test(text)) return 5;
  if (/junior|entry|intern|graduate/i.test(text)) return 1;

  return 2;
}

// Parse skills
function parseSkills(text) {
  const found = [];
  const textLower = text.toLowerCase();

  for (const skill of SKILLS) {
    const skillLower = skill.toLowerCase();
    // Word boundary matching
    const regex = new RegExp(`\\b${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(textLower)) {
      found.push(skill);
    }
  }

  return [...new Set(found)];
}

// Main parse function
export async function parseResume(file) {
  let text = '';
  const fileName = file.name.toLowerCase();

  // Extract text based on file type
  if (fileName.endsWith('.pdf')) {
    text = await extractPdfText(file);
  } else if (fileName.endsWith('.docx')) {
    text = await extractDocxText(file);
  } else if (fileName.endsWith('.doc')) {
    // .doc files are harder to parse, try as binary
    text = await extractPlainText(file);
  } else {
    text = await extractPlainText(file);
  }

  // Clean up text
  text = text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  console.log('Extracted text length:', text.length);
  console.log('First 500 chars:', text.substring(0, 500));

  // Parse fields
  const name = parseName(text);
  const email = parseEmail(text);
  const phone = parsePhone(text);
  const experience = parseExperience(text);
  const skills = parseSkills(text);

  console.log('Parsed:', { name, email, phone, experience, skills: skills.length });

  return {
    name,
    email,
    phone,
    experience,
    skills,
    resumeText: text.substring(0, 5000)
  };
}

export default parseResume;
