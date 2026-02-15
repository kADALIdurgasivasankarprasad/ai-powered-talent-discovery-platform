import { useState, useMemo } from 'react';
import { GitMerge, Users, Target, TrendingUp, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';

export default function Matching() {
  const navigate = useNavigate();
  const { jobs, candidates, calculateMatch, updateCandidate, addToast } = useApp();

  const [selectedJobId, setSelectedJobId] = useState('');

  const activeJobs = jobs.filter(j => j.status === 'Active');
  const selectedJob = jobs.find(j => j.id === parseInt(selectedJobId));

  const matches = useMemo(() => {
    if (!selectedJob) return [];

    return candidates
      .map(candidate => calculateMatch(candidate, selectedJob))
      .sort((a, b) => b.totalScore - a.totalScore);
  }, [selectedJob, candidates, calculateMatch]);

  const getScoreColor = (score) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'yellow';
    if (score >= 40) return 'blue';
    return 'gray';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Potential Match';
    return 'Low Match';
  };

  const handleMoveToScreening = (candidateId) => {
    updateCandidate(candidateId, { status: 'Screening' });
    addToast('Candidate moved to Screening', 'success');
  };

  const topMatches = matches.filter(m => m.totalScore >= 60);
  const potentialMatches = matches.filter(m => m.totalScore >= 40 && m.totalScore < 60);
  const lowMatches = matches.filter(m => m.totalScore < 40);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>AI Matching</h1>
      </div>

      {/* Job Selection */}
      <Card style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <GitMerge size={24} color="var(--primary)" />
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
              Select a job to find matching candidates
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              style={{
                width: '100%',
                maxWidth: '400px',
                padding: '12px 16px',
                border: '1px solid var(--gray-300)',
                borderRadius: '8px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
            >
              <option value="">-- Select a job --</option>
              {activeJobs.map(job => (
                <option key={job.id} value={job.id}>
                  {job.title} - {job.department}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {!selectedJob ? (
        <Card style={{ textAlign: 'center', padding: '64px' }}>
          <GitMerge size={48} color="var(--gray-300)" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: 'var(--gray-700)' }}>
            Select a Job to Start Matching
          </h2>
          <p style={{ color: 'var(--gray-500)', marginBottom: '24px' }}>
            Choose a job from the dropdown above to see AI-powered candidate matches
          </p>
          {activeJobs.length === 0 && (
            <Button onClick={() => navigate('/jobs')}>
              Create Your First Job
            </Button>
          )}
        </Card>
      ) : (
        <>
          {/* Stats Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ padding: '12px', backgroundColor: '#eff6ff', borderRadius: '10px' }}>
                  <Users size={24} color="var(--primary)" />
                </div>
                <div>
                  <p style={{ fontSize: '24px', fontWeight: 700 }}>{matches.length}</p>
                  <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Total Candidates</p>
                </div>
              </div>
            </Card>

            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ padding: '12px', backgroundColor: '#dcfce7', borderRadius: '10px' }}>
                  <Target size={24} color="var(--success)" />
                </div>
                <div>
                  <p style={{ fontSize: '24px', fontWeight: 700 }}>{topMatches.length}</p>
                  <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Top Matches (60%+)</p>
                </div>
              </div>
            </Card>

            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ padding: '12px', backgroundColor: '#fef3c7', borderRadius: '10px' }}>
                  <TrendingUp size={24} color="var(--warning)" />
                </div>
                <div>
                  <p style={{ fontSize: '24px', fontWeight: 700 }}>{potentialMatches.length}</p>
                  <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Potential (40-60%)</p>
                </div>
              </div>
            </Card>

            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ padding: '12px', backgroundColor: 'var(--gray-100)', borderRadius: '10px' }}>
                  <Users size={24} color="var(--gray-400)" />
                </div>
                <div>
                  <p style={{ fontSize: '24px', fontWeight: 700 }}>{lowMatches.length}</p>
                  <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Low Match (&lt;40%)</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Job Requirements */}
          <Card style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>
              Matching for: {selectedJob.title}
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(selectedJob.requiredSkills || []).map((req, i) => (
                <Badge key={i} color="blue">{req}</Badge>
              ))}
            </div>
          </Card>

          {/* Matches List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {matches.length === 0 ? (
              <Card style={{ textAlign: 'center', padding: '48px' }}>
                <p style={{ color: 'var(--gray-500)' }}>No candidates to match. Upload some resumes first!</p>
                <Button onClick={() => navigate('/upload')} style={{ marginTop: '16px' }}>
                  Upload Resume
                </Button>
              </Card>
            ) : (
              matches.map((match, index) => (
                <Card key={match.candidateId} style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {/* Rank */}
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: index < 3 ? 'var(--primary)' : 'var(--gray-200)',
                      color: index < 3 ? 'white' : 'var(--gray-600)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '16px'
                    }}>
                      #{index + 1}
                    </div>

                    {/* Candidate Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{match.candidateName}</h3>
                        <Badge color={getScoreColor(match.totalScore)}>
                          {match.totalScore}% - {getScoreLabel(match.totalScore)}
                        </Badge>
                      </div>

                      {/* Score Breakdown */}
                      <div style={{ display: 'flex', gap: '24px', fontSize: '13px', color: 'var(--gray-600)', marginBottom: '12px' }}>
                        <span>Skills: {match.skillScore}%</span>
                        <span>Experience: {match.expScore}%</span>
                        <span>Relevance: {match.semanticScore}%</span>
                      </div>

                      {/* Skills Match */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                        {match.matchedSkills.slice(0, 5).map(skill => (
                          <span key={skill} style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            backgroundColor: '#dcfce7',
                            color: '#166534',
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}>
                            <CheckCircle size={12} /> {skill}
                          </span>
                        ))}
                        {match.missingSkills.slice(0, 3).map(skill => (
                          <span key={skill} style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            backgroundColor: '#fee2e2',
                            color: '#991b1b',
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}>
                            <XCircle size={12} /> {skill}
                          </span>
                        ))}
                        {match.matchedSkills.length > 5 && (
                          <Badge size="sm" color="gray">+{match.matchedSkills.length - 5} more</Badge>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate('/candidates')}
                      >
                        View Profile
                      </Button>
                      {match.totalScore >= 50 && (
                        <Button
                          size="sm"
                          onClick={() => handleMoveToScreening(match.candidateId)}
                        >
                          Screen <ArrowRight size={14} />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
