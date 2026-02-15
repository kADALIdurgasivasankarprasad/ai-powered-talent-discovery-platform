/**
 * API Client for Backend Communication
 */

const API_BASE = 'http://localhost:5000/api';

// Generic fetch wrapper with error handling
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, mergedOptions);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

// ============ Resume Parsing ============

export async function parseResume(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/parse-resume`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to parse resume');
  }

  return await response.json();
}

// ============ Jobs API ============

export async function getJobs() {
  return fetchAPI('/jobs');
}

export async function createJob(jobData) {
  return fetchAPI('/jobs', {
    method: 'POST',
    body: JSON.stringify(jobData),
  });
}

export async function updateJob(jobId, jobData) {
  return fetchAPI(`/jobs/${jobId}`, {
    method: 'PUT',
    body: JSON.stringify(jobData),
  });
}

export async function deleteJob(jobId) {
  return fetchAPI(`/jobs/${jobId}`, {
    method: 'DELETE',
  });
}

export async function checkJobBias(jobId) {
  return fetchAPI(`/jobs/${jobId}/check-bias`);
}

// ============ Candidates API ============

export async function getCandidates() {
  return fetchAPI('/candidates');
}

export async function createCandidate(candidateData) {
  return fetchAPI('/candidates', {
    method: 'POST',
    body: JSON.stringify(candidateData),
  });
}

export async function updateCandidate(candidateId, candidateData) {
  return fetchAPI(`/candidates/${candidateId}`, {
    method: 'PUT',
    body: JSON.stringify(candidateData),
  });
}

export async function deleteCandidate(candidateId) {
  return fetchAPI(`/candidates/${candidateId}`, {
    method: 'DELETE',
  });
}

// ============ Matching API ============

export async function matchCandidateToJob(candidateId, jobId) {
  return fetchAPI('/match', {
    method: 'POST',
    body: JSON.stringify({ candidateId, jobId }),
  });
}

export async function getJobMatches(jobId) {
  return fetchAPI(`/jobs/${jobId}/matches`);
}

export async function getCandidateMatches(candidateId) {
  return fetchAPI(`/candidates/${candidateId}/matches`);
}

// ============ Analytics API ============

export async function getMetrics() {
  return fetchAPI('/analytics/metrics');
}

export async function getAttritionRisks() {
  return fetchAPI('/analytics/attrition');
}

export async function getCandidateAttrition(candidateId) {
  return fetchAPI(`/analytics/attrition/${candidateId}`);
}

export async function getHiringForecast(periods = 3) {
  return fetchAPI(`/analytics/forecast?periods=${periods}`);
}

// ============ Bias Checker API ============

export async function checkBias(text) {
  return fetchAPI('/check-bias', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

export async function getInclusiveText(text) {
  return fetchAPI('/get-inclusive-text', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

// ============ Chatbot API ============

export async function sendChatMessage(message) {
  return fetchAPI('/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}

export async function clearChatHistory() {
  return fetchAPI('/chat/clear', {
    method: 'POST',
  });
}

// ============ Health Check ============

export async function checkHealth() {
  return fetchAPI('/health');
}

export default {
  parseResume,
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  checkJobBias,
  getCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate,
  matchCandidateToJob,
  getJobMatches,
  getCandidateMatches,
  getMetrics,
  getAttritionRisks,
  getCandidateAttrition,
  getHiringForecast,
  checkBias,
  getInclusiveText,
  sendChatMessage,
  clearChatHistory,
  checkHealth,
};
