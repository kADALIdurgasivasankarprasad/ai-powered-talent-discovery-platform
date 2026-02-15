import { useState } from 'react';
import { FileText, CheckCircle, User, Briefcase, Code, GraduationCap, FileCheck, RotateCcw, AlertCircle, Building, Award, FolderGit2, Layers, Calendar, MapPin, ExternalLink, Linkedin, Github } from 'lucide-react';
import EditableField from '../common/EditableField';
import Button from '../common/Button';
import Card from '../common/Card';
import { Select } from '../common/Input';

/**
 * ResumeDisplay Component
 * Displays parsed resume data with inline editing capabilities
 * Shows detected sections and their confidence levels
 */
export default function ResumeDisplay({
  resumeData,
  filename,
  onDataChange,
  onSubmit,
  onReset,
  jobs = [],
  selectedJobId,
  onJobChange,
  isSubmitting = false
}) {
  const [data, setData] = useState(resumeData);
  const [showSections, setShowSections] = useState(false);

  const updateField = (field, value) => {
    const newData = { ...data, [field]: value };
    setData(newData);
    onDataChange?.(newData);
  };

  const handleSubmit = () => {
    onSubmit?.(data);
  };

  const activeJobs = jobs.filter(j => j.status === 'Active');

  // Get confidence scores from backend
  const confidenceScores = data.confidence_scores || {};

  // Calculate detection stats with confidence
  const detectionStats = {
    name: { detected: !!data.name?.trim(), confidence: confidenceScores.name || 0 },
    email: { detected: !!data.email?.trim(), confidence: confidenceScores.email || 0 },
    phone: { detected: !!data.phone?.trim(), confidence: confidenceScores.phone || 0 },
    skills: { detected: Array.isArray(data.skills) && data.skills.length > 0, confidence: confidenceScores.skills || 0 },
    experience: { detected: data.experience > 0, confidence: confidenceScores.experience || 0 },
    work_history: { detected: Array.isArray(data.work_history) && data.work_history.length > 0, confidence: confidenceScores.work_history || 0 },
    education: { detected: Array.isArray(data.education) && data.education.length > 0, confidence: confidenceScores.education || 0 },
    summary: { detected: !!data.summary?.trim(), confidence: confidenceScores.summary || 0 },
    certifications: { detected: Array.isArray(data.certifications) && data.certifications.length > 0, confidence: confidenceScores.certifications || 0 },
    projects: { detected: Array.isArray(data.projects) && data.projects.length > 0, confidence: confidenceScores.projects || 0 },
  };

  const detectedCount = Object.values(detectionStats).filter(s => s.detected).length;
  const totalFields = Object.keys(detectionStats).length;

  // Get detected sections from parsed data
  const sectionsDetected = data.sections_detected || [];

  // Helper to render confidence badge
  const renderConfidenceBadge = (confidence) => {
    if (confidence === 0) return null;
    const percentage = Math.round(confidence * 100);
    const bgColor = confidence >= 0.9 ? '#d1fae5' : confidence >= 0.7 ? '#fef3c7' : '#fee2e2';
    const textColor = confidence >= 0.9 ? '#047857' : confidence >= 0.7 ? '#b45309' : '#dc2626';
    return (
      <span style={{
        fontSize: '11px',
        fontWeight: 600,
        padding: '2px 6px',
        borderRadius: '8px',
        backgroundColor: bgColor,
        color: textColor,
        marginLeft: '8px',
      }}>
        {percentage}%
      </span>
    );
  };

  return (
    <div style={styles.container}>
      {/* Success Header */}
      <div style={styles.header}>
        <div style={styles.headerIcon}>
          <CheckCircle size={32} color="white" />
        </div>
        <div style={styles.headerText}>
          <h2 style={styles.headerTitle}>Resume Parsed Successfully</h2>
          <p style={styles.headerFilename}>
            <FileText size={14} style={{ marginRight: '6px' }} />
            {filename}
          </p>
        </div>
        <div style={styles.statsBox}>
          <span style={styles.statsNumber}>{detectedCount}/{totalFields}</span>
          <span style={styles.statsLabel}>Fields Detected</span>
        </div>
      </div>

      {/* Detected Sections Panel */}
      {sectionsDetected.length > 0 && (
        <div style={styles.sectionsPanel}>
          <div
            style={styles.sectionsPanelHeader}
            onClick={() => setShowSections(!showSections)}
          >
            <Layers size={18} />
            <span style={styles.sectionsPanelTitle}>
              {sectionsDetected.length} Resume Sections Detected
            </span>
            <span style={styles.toggleBtn}>
              {showSections ? '▲ Hide' : '▼ Show'}
            </span>
          </div>
          {showSections && (
            <div style={styles.sectionsGrid}>
              {sectionsDetected.map((section, index) => (
                <div key={index} style={styles.sectionItem}>
                  <div style={styles.sectionItemHeader}>
                    <span style={styles.sectionItemName}>{section.header}</span>
                    <span style={{
                      ...styles.confidenceBadge,
                      backgroundColor: section.confidence >= 0.9 ? '#d1fae5' :
                                       section.confidence >= 0.7 ? '#fef3c7' : '#fee2e2',
                      color: section.confidence >= 0.9 ? '#047857' :
                             section.confidence >= 0.7 ? '#b45309' : '#dc2626'
                    }}>
                      {Math.round(section.confidence * 100)}%
                    </span>
                  </div>
                  <div style={styles.sectionItemMeta}>
                    {section.content_length} characters
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div style={styles.instructions}>
        <FileCheck size={18} color="var(--primary)" />
        <span>Review the extracted information below. Click the <strong>pencil icon</strong> to edit any field. Fields marked with <AlertCircle size={14} style={{ verticalAlign: 'middle', color: 'var(--warning)' }} /> were not detected.</span>
      </div>

      {/* Parsed Data Fields */}
      <div style={styles.fieldsGrid}>
        {/* Personal Information Section */}
        <Card style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <User size={18} />
            Personal Information
            {(!detectionStats.name.detected || !detectionStats.email.detected || !detectionStats.phone.detected) && (
              <span style={styles.incompleteTag}>
                <AlertCircle size={14} />
                Incomplete
              </span>
            )}
          </h3>
          <div style={styles.sectionContent}>
            <EditableField
              label={<>Full Name{renderConfidenceBadge(detectionStats.name.confidence)}</>}
              value={data.name}
              onChange={(val) => updateField('name', val)}
              placeholder="Not detected - click to add"
              detected={detectionStats.name.detected}
            />
            <div style={styles.twoColumn}>
              <EditableField
                label={<>Email Address{renderConfidenceBadge(detectionStats.email.confidence)}</>}
                value={data.email}
                onChange={(val) => updateField('email', val)}
                type="email"
                placeholder="Not detected - click to add"
                detected={detectionStats.email.detected}
              />
              <EditableField
                label={<>Phone Number{renderConfidenceBadge(detectionStats.phone.confidence)}</>}
                value={data.phone}
                onChange={(val) => updateField('phone', val)}
                type="tel"
                placeholder="Not detected - click to add"
                detected={detectionStats.phone.detected}
              />
            </div>
          </div>
        </Card>

        {/* Professional Summary Section */}
        <Card style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <FileText size={18} />
            Professional Summary
            {detectionStats.summary.detected ? (
              <span style={styles.countTag}>Detected{renderConfidenceBadge(detectionStats.summary.confidence)}</span>
            ) : (
              <span style={styles.incompleteTag}>
                <AlertCircle size={14} />
                Not Detected
              </span>
            )}
          </h3>
          <div style={styles.sectionContent}>
            <EditableField
              label="Summary"
              value={data.summary || ''}
              onChange={(val) => updateField('summary', val)}
              type="textarea"
              placeholder="No summary detected - click to add"
              detected={detectionStats.summary.detected}
            />
          </div>
        </Card>

        {/* Professional Experience Section */}
        <Card style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <Briefcase size={18} />
            Professional Experience
            {detectionStats.experience.detected ? (
              <span style={styles.countTag}>{data.experience} years{renderConfidenceBadge(detectionStats.experience.confidence)}</span>
            ) : (
              <span style={styles.incompleteTag}>
                <AlertCircle size={14} />
                Not Detected
              </span>
            )}
          </h3>
          <div style={styles.sectionContent}>
            <EditableField
              label="Years of Experience"
              value={data.experience > 0 ? data.experience.toString() : ''}
              onChange={(val) => updateField('experience', parseInt(val) || 0)}
              type="number"
              placeholder="Not detected - click to add"
              detected={detectionStats.experience.detected}
            />

            {/* Organizations/Companies if available */}
            {data.organizations && data.organizations.length > 0 && (
              <div style={styles.orgSection}>
                <label style={styles.orgLabel}>
                  <Building size={14} />
                  Companies/Organizations Detected ({data.organizations.length})
                </label>
                <div style={styles.orgTags}>
                  {data.organizations.map((org, index) => (
                    <span key={index} style={styles.orgTag}>{org}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Work History */}
            {data.work_history && data.work_history.length > 0 && (
              <div style={styles.workHistorySection}>
                <label style={styles.orgLabel}>
                  <Briefcase size={14} />
                  Work History ({data.work_history.length} positions){renderConfidenceBadge(detectionStats.work_history.confidence)}
                </label>
                <div style={styles.workHistoryList}>
                  {data.work_history.map((job, index) => (
                    <div key={index} style={styles.workHistoryItem}>
                      <div style={styles.jobHeader}>
                        <div>
                          {job.role && <div style={styles.jobRole}>{job.role}</div>}
                          {job.company && <div style={styles.jobCompany}>{job.company}</div>}
                        </div>
                        {(job.start_date || job.end_date) && (
                          <div style={styles.jobDates}>
                            <Calendar size={12} />
                            {job.start_date} - {job.end_date || 'Present'}
                            {job.duration && <span style={styles.jobDuration}>({job.duration})</span>}
                          </div>
                        )}
                      </div>
                      {job.location && (
                        <div style={styles.jobLocation}>
                          <MapPin size={12} />
                          {job.location}
                        </div>
                      )}
                      {job.description && (
                        <p style={styles.jobDescription}>{job.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Social Profiles */}
        {(data.linkedin || data.github) && (
          <Card style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <ExternalLink size={18} />
              Social Profiles
            </h3>
            <div style={styles.socialProfiles}>
              {data.linkedin && (
                <a href={data.linkedin} target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                  <Linkedin size={16} />
                  LinkedIn Profile
                </a>
              )}
              {data.github && (
                <a href={data.github} target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                  <Github size={16} />
                  GitHub Profile
                </a>
              )}
            </div>
          </Card>
        )}

        {/* Skills Section */}
        <Card style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <Code size={18} />
            Technical Skills
            {detectionStats.skills.detected ? (
              <span style={styles.countTag}>{data.skills.length} found{renderConfidenceBadge(detectionStats.skills.confidence)}</span>
            ) : (
              <span style={styles.incompleteTag}>
                <AlertCircle size={14} />
                Not Detected
              </span>
            )}
          </h3>
          <div style={styles.sectionContent}>
            {/* Categorized Skills Display */}
            {data.skills_categorized && Object.keys(data.skills_categorized).length > 0 && (
              <div style={styles.categorizedSkills}>
                {Object.entries(data.skills_categorized).map(([category, skills]) => (
                  <div key={category} style={styles.skillCategory}>
                    <div style={styles.skillCategoryHeader}>{category}</div>
                    <div style={styles.skillCategoryTags}>
                      {skills.map((skill, idx) => (
                        <span key={idx} style={styles.skillCategoryTag}>{skill}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <EditableField
              label="All Skills (editable)"
              value={data.skills || []}
              onChange={(val) => updateField('skills', val)}
              isArray={true}
              placeholder="No skills detected - click to add"
              detected={detectionStats.skills.detected}
            />
          </div>
        </Card>

        {/* Education Section */}
        <Card style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <GraduationCap size={18} />
            Education
            {detectionStats.education.detected ? (
              <span style={styles.countTag}>{data.education.length} found{renderConfidenceBadge(detectionStats.education.confidence)}</span>
            ) : (
              <span style={styles.incompleteTag}>
                <AlertCircle size={14} />
                Not Detected
              </span>
            )}
          </h3>
          <div style={styles.sectionContent}>
            <EditableField
              label="Education History"
              value={data.education || []}
              onChange={(val) => updateField('education', val)}
              isArray={true}
              placeholder="No education detected - click to add"
              detected={detectionStats.education.detected}
            />
          </div>
        </Card>

        {/* Certifications Section - Only show if certifications exist in resume */}
        {detectionStats.certifications.detected && (
          <Card style={styles.section}>
            <h3 style={styles.sectionTitle}>
              <Award size={18} />
              Certifications
              <span style={styles.countTag}>{data.certifications.length} found{renderConfidenceBadge(detectionStats.certifications.confidence)}</span>
            </h3>
            <div style={styles.sectionContent}>
              <EditableField
                label="Certifications"
                value={data.certifications || []}
                onChange={(val) => updateField('certifications', val)}
                isArray={true}
                placeholder="No certifications detected"
                detected={true}
              />
            </div>
          </Card>
        )}

        {/* Projects Section - Only show if detected or has data */}
        <Card style={styles.section}>
          <h3 style={styles.sectionTitle}>
            <FolderGit2 size={18} />
            Projects
            {detectionStats.projects.detected ? (
              <span style={styles.countTag}>{data.projects.length} found{renderConfidenceBadge(detectionStats.projects.confidence)}</span>
            ) : (
              <span style={styles.incompleteTag}>
                <AlertCircle size={14} />
                Not Detected
              </span>
            )}
          </h3>
          <div style={styles.sectionContent}>
            <EditableField
              label="Projects"
              value={data.projects || []}
              onChange={(val) => updateField('projects', val)}
              isArray={true}
              placeholder="No projects detected - click to add"
              detected={detectionStats.projects.detected}
            />
          </div>
        </Card>
      </div>

      {/* Job Application Selection */}
      <Card style={{ ...styles.section, marginTop: '24px' }}>
        <h3 style={styles.sectionTitle}>
          <Briefcase size={18} />
          Apply for Position
        </h3>
        <div style={{ padding: '8px 0' }}>
          <Select
            label="Select Job Opening"
            value={selectedJobId || ''}
            onChange={(e) => onJobChange?.(e.target.value)}
          >
            <option value="">General Application (No specific job)</option>
            {activeJobs.map(job => (
              <option key={job.id} value={job.id}>
                {job.title} - {job.department}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* Action Buttons */}
      <div style={styles.actionButtons}>
        <Button
          variant="secondary"
          onClick={onReset}
          disabled={isSubmitting}
          style={styles.resetBtn}
        >
          <RotateCcw size={16} style={{ marginRight: '8px' }} />
          Upload New Resume
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !data.name?.trim()}
          style={styles.submitBtn}
        >
          {isSubmitting ? 'Saving...' : 'Save Candidate'}
        </Button>
      </div>

      {/* Validation Warning */}
      {!data.name?.trim() && (
        <div style={styles.validationWarning}>
          <AlertCircle size={16} />
          <span>Please add a name before saving the candidate.</span>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  header: {
    background: 'linear-gradient(135deg, var(--success) 0%, #059669 100%)',
    color: 'white',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  headerIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: '20px',
    fontWeight: 600,
    margin: 0,
    marginBottom: '4px',
  },
  headerFilename: {
    fontSize: '14px',
    opacity: 0.9,
    margin: 0,
    display: 'flex',
    alignItems: 'center',
  },
  statsBox: {
    textAlign: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: '12px 20px',
    borderRadius: '10px',
  },
  statsNumber: {
    display: 'block',
    fontSize: '24px',
    fontWeight: 700,
  },
  statsLabel: {
    fontSize: '12px',
    opacity: 0.9,
  },
  sectionsPanel: {
    backgroundColor: 'white',
    border: '1px solid var(--gray-200)',
    borderRadius: '10px',
    marginBottom: '24px',
    overflow: 'hidden',
  },
  sectionsPanelHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '14px 18px',
    backgroundColor: 'var(--gray-50)',
    cursor: 'pointer',
    userSelect: 'none',
  },
  sectionsPanelTitle: {
    flex: 1,
    fontWeight: 600,
    color: 'var(--gray-700)',
  },
  toggleBtn: {
    fontSize: '12px',
    color: 'var(--gray-500)',
  },
  sectionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '12px',
    padding: '16px',
  },
  sectionItem: {
    padding: '12px',
    backgroundColor: 'var(--gray-50)',
    borderRadius: '8px',
    border: '1px solid var(--gray-200)',
  },
  sectionItemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  sectionItemName: {
    fontWeight: 600,
    fontSize: '14px',
    color: 'var(--gray-800)',
  },
  confidenceBadge: {
    fontSize: '11px',
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: '10px',
  },
  sectionItemMeta: {
    fontSize: '12px',
    color: 'var(--gray-500)',
  },
  instructions: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '14px 18px',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '10px',
    marginBottom: '24px',
    fontSize: '14px',
    color: 'var(--gray-700)',
    lineHeight: 1.5,
  },
  fieldsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  section: {
    padding: '20px',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '16px',
    fontWeight: 600,
    color: 'var(--gray-800)',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid var(--gray-200)',
  },
  incompleteTag: {
    marginLeft: 'auto',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#b45309',
    backgroundColor: '#fef3c7',
    padding: '4px 10px',
    borderRadius: '12px',
  },
  countTag: {
    marginLeft: 'auto',
    fontSize: '12px',
    fontWeight: 500,
    color: '#047857',
    backgroundColor: '#d1fae5',
    padding: '4px 10px',
    borderRadius: '12px',
  },
  sectionContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  twoColumn: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  orgSection: {
    marginTop: '8px',
  },
  orgLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--gray-500)',
    marginBottom: '8px',
  },
  orgTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  orgTag: {
    backgroundColor: '#f3f4f6',
    color: 'var(--gray-700)',
    padding: '4px 12px',
    borderRadius: '6px',
    fontSize: '13px',
  },
  workHistorySection: {
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px dashed var(--gray-200)',
  },
  workHistoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  workHistoryItem: {
    backgroundColor: 'white',
    border: '1px solid var(--gray-200)',
    borderRadius: '10px',
    padding: '16px',
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '8px',
  },
  jobRole: {
    fontSize: '15px',
    fontWeight: 600,
    color: 'var(--gray-900)',
  },
  jobCompany: {
    fontSize: '14px',
    color: 'var(--primary)',
    fontWeight: 500,
  },
  jobDates: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: 'var(--gray-500)',
    whiteSpace: 'nowrap',
  },
  jobDuration: {
    marginLeft: '4px',
    color: 'var(--gray-400)',
  },
  jobLocation: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '13px',
    color: 'var(--gray-500)',
    marginBottom: '8px',
  },
  jobDescription: {
    fontSize: '13px',
    color: 'var(--gray-600)',
    lineHeight: 1.6,
    margin: 0,
  },
  socialProfiles: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  socialLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    backgroundColor: 'var(--gray-50)',
    border: '1px solid var(--gray-200)',
    borderRadius: '8px',
    color: 'var(--gray-700)',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.15s ease',
  },
  categorizedSkills: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '16px',
    padding: '16px',
    backgroundColor: 'var(--gray-50)',
    borderRadius: '10px',
  },
  skillCategory: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  skillCategoryHeader: {
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--gray-500)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  skillCategoryTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  skillCategoryTag: {
    backgroundColor: 'var(--primary)',
    color: 'white',
    padding: '4px 10px',
    borderRadius: '14px',
    fontSize: '12px',
    fontWeight: 500,
  },
  actionButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '16px',
    marginTop: '32px',
    paddingTop: '24px',
    borderTop: '1px solid var(--gray-200)',
  },
  resetBtn: {
    display: 'flex',
    alignItems: 'center',
  },
  submitBtn: {
    minWidth: '180px',
  },
  validationWarning: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '16px',
    padding: '12px 16px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: 'var(--danger)',
    fontSize: '14px',
  },
};
