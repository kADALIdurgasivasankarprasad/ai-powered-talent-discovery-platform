import { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

// Initial seed data
const initialJobs = [
  {
    id: 1,
    title: 'Senior Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    status: 'Active',
    description: 'Looking for an experienced frontend engineer with React expertise.',
    requiredSkills: ['React', 'TypeScript', 'CSS', 'JavaScript', 'Git'],
    experience: 5,
    salary: '$120k - $160k',
    createdAt: new Date('2024-01-15')
  },
  {
    id: 2,
    title: 'Product Manager',
    department: 'Product',
    location: 'New York',
    type: 'Full-time',
    status: 'Active',
    description: 'Lead product strategy and roadmap for our core platform.',
    requiredSkills: ['Product Strategy', 'Agile', 'Data Analysis', 'Communication'],
    experience: 4,
    salary: '$130k - $170k',
    createdAt: new Date('2024-01-10')
  },
  {
    id: 3,
    title: 'Backend Developer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    status: 'Active',
    description: 'Build scalable APIs and microservices.',
    requiredSkills: ['Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
    experience: 4,
    salary: '$110k - $150k',
    createdAt: new Date('2024-01-08')
  },
  {
    id: 4,
    title: 'UX Designer',
    department: 'Design',
    location: 'San Francisco',
    type: 'Full-time',
    status: 'Paused',
    description: 'Create beautiful and intuitive user experiences.',
    requiredSkills: ['Figma', 'User Research', 'Prototyping', 'UI Design'],
    experience: 3,
    salary: '$100k - $140k',
    createdAt: new Date('2024-01-05')
  },
  {
    id: 5,
    title: 'Data Scientist',
    department: 'Data',
    location: 'Remote',
    type: 'Full-time',
    status: 'Closed',
    description: 'Analyze data and build ML models.',
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
    experience: 3,
    salary: '$120k - $160k',
    createdAt: new Date('2023-12-20')
  }
];

const initialCandidates = [
  {
    id: 1,
    name: 'Sarah Johnson',
    email: 'sarah.johnson@email.com',
    phone: '555-0101',
    skills: ['React', 'TypeScript', 'JavaScript', 'CSS', 'Node.js', 'Git'],
    experience: 6,
    status: 'Interview',
    appliedJobId: 1,
    resumeText: 'Senior frontend developer with 6 years of experience building scalable web applications using React and TypeScript.',
    createdAt: new Date('2024-01-16')
  },
  {
    id: 2,
    name: 'Michael Chen',
    email: 'michael.chen@email.com',
    phone: '555-0102',
    skills: ['Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes'],
    experience: 5,
    status: 'Screening',
    appliedJobId: 3,
    resumeText: 'Backend engineer specializing in distributed systems and cloud architecture with 5 years experience.',
    createdAt: new Date('2024-01-14')
  },
  {
    id: 3,
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
    phone: '555-0103',
    skills: ['Figma', 'User Research', 'Prototyping', 'UI Design', 'Adobe XD'],
    experience: 4,
    status: 'New',
    appliedJobId: 4,
    resumeText: 'Creative UX designer passionate about creating user-centered designs with 4 years in tech.',
    createdAt: new Date('2024-01-12')
  },
  {
    id: 4,
    name: 'James Wilson',
    email: 'james.wilson@email.com',
    phone: '555-0104',
    skills: ['Product Strategy', 'Agile', 'Data Analysis', 'SQL', 'Communication'],
    experience: 7,
    status: 'Offered',
    appliedJobId: 2,
    resumeText: 'Product manager with 7 years experience leading cross-functional teams and delivering successful products.',
    createdAt: new Date('2024-01-11')
  },
  {
    id: 5,
    name: 'Lisa Anderson',
    email: 'lisa.anderson@email.com',
    phone: '555-0105',
    skills: ['React', 'Vue.js', 'JavaScript', 'CSS', 'HTML'],
    experience: 3,
    status: 'Rejected',
    appliedJobId: 1,
    resumeText: 'Frontend developer with 3 years of experience in web development.',
    createdAt: new Date('2024-01-10')
  }
];

export function AppProvider({ children }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [candidates, setCandidates] = useState(initialCandidates);
  const [toasts, setToasts] = useState([]);

  // Toast notifications
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Job CRUD
  const addJob = useCallback((job) => {
    const newJob = {
      ...job,
      id: Date.now(),
      status: 'Active',
      createdAt: new Date()
    };
    setJobs(prev => [newJob, ...prev]);
    addToast('Job posted successfully!');
    return newJob;
  }, [addToast]);

  const updateJob = useCallback((id, updates) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, ...updates } : j));
    addToast('Job updated successfully!');
  }, [addToast]);

  const deleteJob = useCallback((id) => {
    setJobs(prev => prev.filter(j => j.id !== id));
    addToast('Job deleted');
  }, [addToast]);

  // Candidate CRUD
  const addCandidate = useCallback((candidate) => {
    const newCandidate = {
      ...candidate,
      id: Date.now(),
      status: 'New',
      createdAt: new Date()
    };
    setCandidates(prev => [newCandidate, ...prev]);
    addToast(`${candidate.name || 'Candidate'} added successfully!`);
    return newCandidate;
  }, [addToast]);

  const updateCandidate = useCallback((id, updates) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const deleteCandidate = useCallback((id) => {
    setCandidates(prev => prev.filter(c => c.id !== id));
    addToast('Candidate removed');
  }, [addToast]);

  // Match scoring algorithm
  const calculateMatch = useCallback((candidate, job) => {
    if (!candidate || !job) return null;

    const candidateSkills = candidate.skills.map(s => s.toLowerCase());
    const jobSkills = (job.requiredSkills || []).map(s => s.toLowerCase());

    // Skill match
    const matchedSkills = jobSkills.filter(s => candidateSkills.some(cs => cs.includes(s) || s.includes(cs)));
    const missingSkills = jobSkills.filter(s => !candidateSkills.some(cs => cs.includes(s) || s.includes(cs)));
    const skillScore = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 50;

    // Experience match
    const expDiff = candidate.experience - (job.experience || 0);
    let expScore = 70;
    if (expDiff >= 2) expScore = 100;
    else if (expDiff >= 0) expScore = 85;
    else if (expDiff >= -1) expScore = 70;
    else if (expDiff >= -2) expScore = 50;
    else expScore = 30;

    // Semantic score (simplified)
    const resumeText = (candidate.resumeText || '').toLowerCase();
    const jobDesc = (job.description || '').toLowerCase();
    const keywords = jobDesc.split(/\s+/).filter(w => w.length > 4);
    const matchedKeywords = keywords.filter(kw => resumeText.includes(kw));
    const semanticScore = keywords.length > 0 ? Math.round((matchedKeywords.length / keywords.length) * 100) : 60;

    // Total score
    const totalScore = Math.round(skillScore * 0.5 + expScore * 0.3 + semanticScore * 0.2);

    return {
      candidateId: candidate.id,
      candidateName: candidate.name,
      jobId: job.id,
      totalScore,
      skillScore,
      expScore,
      semanticScore,
      matchedSkills: matchedSkills.map(s => job.requiredSkills.find(js => js.toLowerCase() === s) || s),
      missingSkills: missingSkills.map(s => job.requiredSkills.find(js => js.toLowerCase() === s) || s)
    };
  }, []);

  // Get matches for a job
  const getJobMatches = useCallback((jobId) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return [];

    return candidates
      .filter(c => c.status !== 'Rejected')
      .map(c => calculateMatch(c, job))
      .filter(m => m !== null)
      .sort((a, b) => b.totalScore - a.totalScore);
  }, [jobs, candidates, calculateMatch]);

  // Get metrics
  const getMetrics = useCallback(() => {
    const activeJobs = jobs.filter(j => j.status === 'Active').length;
    const totalCandidates = candidates.length;
    const newCandidates = candidates.filter(c => c.status === 'New').length;
    const inInterview = candidates.filter(c => c.status === 'Interview').length;
    const hired = candidates.filter(c => c.status === 'Hired').length;

    // Avg match score
    let totalScore = 0;
    let matchCount = 0;
    jobs.filter(j => j.status === 'Active').forEach(job => {
      const matches = getJobMatches(job.id);
      matches.forEach(m => {
        totalScore += m.totalScore;
        matchCount++;
      });
    });

    return {
      activeJobs,
      totalCandidates,
      newCandidates,
      inInterview,
      hired,
      avgMatchScore: matchCount > 0 ? Math.round(totalScore / matchCount) : 0
    };
  }, [jobs, candidates, getJobMatches]);

  const value = {
    jobs,
    candidates,
    toasts,
    addToast,
    removeToast,
    addJob,
    updateJob,
    deleteJob,
    addCandidate,
    updateCandidate,
    deleteCandidate,
    calculateMatch,
    getJobMatches,
    getMetrics
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
