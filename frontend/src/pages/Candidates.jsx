import { useState } from 'react';
import { Search, Filter, Mail, Phone, Briefcase, Calendar, Eye, Trash2, ChevronDown } from 'lucide-react';
import { useApp } from '../store/AppContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';

export default function Candidates() {
  const { candidates, jobs, updateCandidate, deleteCandidate, addToast } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [jobFilter, setJobFilter] = useState('all');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || candidate.status === statusFilter;
    const matchesJob = jobFilter === 'all' || candidate.appliedJobId === parseInt(jobFilter);
    return matchesSearch && matchesStatus && matchesJob;
  });

  const getJobTitle = (jobId) => {
    const job = jobs.find(j => j.id === jobId);
    return job ? job.title : 'General Application';
  };

  const handleStatusChange = (candidateId, newStatus) => {
    updateCandidate(candidateId, { status: newStatus });
    addToast(`Candidate status updated to ${newStatus}`, 'success');
  };

  const handleDelete = (candidate) => {
    if (window.confirm(`Are you sure you want to delete ${candidate.name}?`)) {
      deleteCandidate(candidate.id);
      addToast('Candidate deleted', 'success');
    }
  };

  const openDetails = (candidate) => {
    setSelectedCandidate(candidate);
    setShowDetailModal(true);
  };

  const statusColors = {
    'New': 'blue',
    'Screening': 'yellow',
    'Interview': 'purple',
    'Offer': 'green',
    'Hired': 'green',
    'Rejected': 'red'
  };

  const statuses = ['New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Candidates</h1>
        <div style={{ fontSize: '14px', color: 'var(--gray-500)' }}>
          {filteredCandidates.length} of {candidates.length} candidates
        </div>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text"
                placeholder="Search by name, email, or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '1px solid var(--gray-300)',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={18} color="var(--gray-400)" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '10px 12px',
                border: '1px solid var(--gray-300)',
                borderRadius: '8px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
            >
              <option value="all">All Status</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              style={{
                padding: '10px 12px',
                border: '1px solid var(--gray-300)',
                borderRadius: '8px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
            >
              <option value="all">All Jobs</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Candidates Table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--gray-600)' }}>Candidate</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--gray-600)' }}>Applied For</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--gray-600)' }}>Experience</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--gray-600)' }}>Skills</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--gray-600)' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: 'var(--gray-600)' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCandidates.map(candidate => (
              <tr key={candidate.id} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--primary)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '14px'
                    }}>
                      {candidate.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 500, fontSize: '14px' }}>{candidate.name}</p>
                      <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{candidate.email}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '16px', fontSize: '14px', color: 'var(--gray-700)' }}>
                  {getJobTitle(candidate.appliedJobId)}
                </td>
                <td style={{ padding: '16px', fontSize: '14px', color: 'var(--gray-700)' }}>
                  {candidate.experience} years
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '200px' }}>
                    {candidate.skills.slice(0, 3).map(skill => (
                      <Badge key={skill} size="sm" color="blue">{skill}</Badge>
                    ))}
                    {candidate.skills.length > 3 && (
                      <Badge size="sm" color="gray">+{candidate.skills.length - 3}</Badge>
                    )}
                  </div>
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <select
                      value={candidate.status}
                      onChange={(e) => handleStatusChange(candidate.id, e.target.value)}
                      style={{
                        padding: '6px 28px 6px 10px',
                        border: '1px solid var(--gray-300)',
                        borderRadius: '6px',
                        fontSize: '13px',
                        backgroundColor: 'white',
                        cursor: 'pointer',
                        appearance: 'none'
                      }}
                    >
                      {statuses.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--gray-400)' }} />
                  </div>
                </td>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => openDetails(candidate)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '8px',
                        borderRadius: '6px',
                        color: 'var(--gray-600)',
                        cursor: 'pointer'
                      }}
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(candidate)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '8px',
                        borderRadius: '6px',
                        color: 'var(--danger)',
                        cursor: 'pointer'
                      }}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredCandidates.length === 0 && (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--gray-500)' }}>
            No candidates found matching your criteria
          </div>
        )}
      </Card>

      {/* Candidate Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Candidate Details"
        size="lg"
      >
        {selectedCandidate && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '24px'
              }}>
                {selectedCandidate.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 600 }}>{selectedCandidate.name}</h2>
                <Badge color={statusColors[selectedCandidate.status]}>{selectedCandidate.status}</Badge>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-600)' }}>
                <Mail size={16} /> {selectedCandidate.email}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-600)' }}>
                <Phone size={16} /> {selectedCandidate.phone || 'Not provided'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-600)' }}>
                <Briefcase size={16} /> {selectedCandidate.experience} years experience
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-600)' }}>
                <Calendar size={16} /> Applied {new Date(selectedCandidate.createdAt).toLocaleDateString()}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: 'var(--gray-700)' }}>Applied For</h3>
              <p style={{ fontSize: '14px', color: 'var(--gray-600)' }}>
                {getJobTitle(selectedCandidate.appliedJobId)}
              </p>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: 'var(--gray-700)' }}>Skills</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {selectedCandidate.skills.map(skill => (
                  <Badge key={skill} color="blue">{skill}</Badge>
                ))}
              </div>
            </div>

            {selectedCandidate.resumeText && (
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: 'var(--gray-700)' }}>Resume Text</h3>
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  padding: '12px',
                  backgroundColor: 'var(--gray-50)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  color: 'var(--gray-600)',
                  whiteSpace: 'pre-wrap'
                }}>
                  {selectedCandidate.resumeText}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--gray-200)' }}>
              <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
