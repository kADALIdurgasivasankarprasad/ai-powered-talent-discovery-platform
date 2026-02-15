import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, FileText, Sparkles, CheckCircle2, Zap } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { parseResume } from '../services/api';
import Card from '../components/common/Card';
import ResumeUpload from '../components/resume/ResumeUpload';
import ResumeDisplay from '../components/resume/ResumeDisplay';

// Floating background particles
const FloatingParticles = () => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
    {[...Array(5)].map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          width: `${60 + i * 30}px`,
          height: `${60 + i * 30}px`,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(94, 106, 210, ${0.08 - i * 0.01}) 0%, transparent 70%)`,
          top: `${10 + i * 20}%`,
          left: `${5 + i * 20}%`,
          animation: `float ${5 + i}s ease-in-out infinite`,
          animationDelay: `${-i * 0.5}s`
        }}
      />
    ))}
  </div>
);

// Feature cards for the upload page
const FeatureCard = ({ icon: Icon, title, description, delay }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        padding: '20px',
        borderRadius: '16px',
        background: isHovered
          ? 'linear-gradient(135deg, rgba(94, 106, 210, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)'
          : 'rgba(255, 255, 255, 0.6)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        transition: 'all 0.3s cubic-bezier(0.25, 0.1, 0.25, 1)',
        transform: isVisible
          ? isHovered ? 'translateY(-4px)' : 'translateY(0)'
          : 'translateY(20px)',
        opacity: isVisible ? 1 : 0,
        cursor: 'default'
      }}
    >
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-purple) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '14px',
        boxShadow: '0 8px 16px rgba(94, 106, 210, 0.25)',
        transform: isHovered ? 'rotate(-5deg) scale(1.05)' : 'rotate(0)',
        transition: 'all 0.3s ease'
      }}>
        <Icon size={22} color="white" />
      </div>
      <h3 style={{
        fontSize: '15px',
        fontWeight: 600,
        color: 'var(--gray-800)',
        marginBottom: '6px'
      }}>
        {title}
      </h3>
      <p style={{
        fontSize: '13px',
        color: 'var(--gray-500)',
        lineHeight: 1.5,
        margin: 0
      }}>
        {description}
      </p>
    </div>
  );
};

export default function Upload() {
  const navigate = useNavigate();
  const { addCandidate, jobs, addToast } = useApp();

  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    setHeaderVisible(true);
  }, []);

  const handleFileSelected = async (selectedFile) => {
    setFile(selectedFile);
    setParsing(true);
    setParseError('');
    setParsedData(null);

    try {
      const result = await parseResume(selectedFile);

      const formattedData = {
        name: result.name || '',
        email: result.email || '',
        phone: result.phone || '',
        experience: result.experience || 0,
        skills: result.skills || [],
        skills_categorized: result.skills_categorized || {},
        education: result.education || [],
        summary: result.summary || '',
        resumeText: result.resumeText || '',
        projects: result.projects || [],
        certifications: result.certifications || [],
        organizations: result.organizations || [],
        work_history: result.work_history || [],
        linkedin: result.linkedin || '',
        github: result.github || '',
        confidence_scores: result.confidence_scores || {},
        sections_detected: result.sections_detected || []
      };

      setParsedData(formattedData);
      addToast('Resume parsed successfully! Review the extracted information below.', 'success');
    } catch (err) {
      console.error('Parse error:', err);
      setParseError('Failed to parse resume. Please try again or use a different file format.');
      addToast('Error parsing resume. Please try again.', 'error');
    } finally {
      setParsing(false);
    }
  };

  const handleDataChange = (newData) => {
    setParsedData(newData);
  };

  const handleSubmit = (data) => {
    if (!data.name?.trim()) {
      addToast('Please enter candidate name', 'error');
      return;
    }

    addCandidate({
      name: data.name.trim(),
      email: data.email?.trim() || '',
      phone: data.phone?.trim() || '',
      experience: parseInt(data.experience) || 0,
      skills: data.skills || [],
      appliedJobId: selectedJobId ? parseInt(selectedJobId) : null,
      resumeText: data.resumeText || ''
    });

    addToast('Candidate saved successfully!', 'success');
    navigate('/candidates');
  };

  const handleReset = () => {
    setFile(null);
    setParsing(false);
    setParseError('');
    setParsedData(null);
    setSelectedJobId('');
  };

  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Extraction',
      description: 'Advanced NLP extracts skills, experience, and contact info automatically'
    },
    {
      icon: FileText,
      title: 'Multiple Formats',
      description: 'Supports PDF, DOCX, DOC, and TXT resume formats'
    },
    {
      icon: CheckCircle2,
      title: 'Smart Validation',
      description: 'Validates and verifies extracted data for accuracy'
    }
  ];

  return (
    <div style={{ position: 'relative', minHeight: '100%' }}>
      <FloatingParticles />

      {/* Animated Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '32px',
        opacity: headerVisible ? 1 : 0,
        transform: headerVisible ? 'translateY(0)' : 'translateY(-20px)',
        transition: 'all 0.5s cubic-bezier(0.25, 0.1, 0.25, 1)'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #5e6ad2 0%, #8b5cf6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 12px 24px rgba(94, 106, 210, 0.3)',
          animation: 'float 4s ease-in-out infinite'
        }}>
          <UploadIcon size={28} color="white" />
        </div>
        <div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 700,
            color: 'var(--gray-900)',
            marginBottom: '6px',
            letterSpacing: '-0.02em'
          }}>
            Upload Resume
          </h1>
          <p style={{
            fontSize: '15px',
            color: 'var(--gray-500)',
            margin: 0
          }}>
            Upload a resume to automatically extract candidate information
          </p>
        </div>
      </div>

      {!parsedData ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: '32px',
          maxWidth: '1000px'
        }}>
          {/* Main Upload Card */}
          <Card style={{
            padding: '40px',
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.06)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '8px'
            }}>
              <Zap size={20} color="var(--primary)" />
              <h2 style={{
                fontSize: '18px',
                fontWeight: 600,
                color: 'var(--gray-800)'
              }}>
                Select Resume File
              </h2>
            </div>
            <p style={{
              fontSize: '14px',
              color: 'var(--gray-500)',
              marginBottom: '28px',
              lineHeight: 1.6
            }}>
              Upload a resume file to automatically extract candidate details including
              name, contact information, skills, and experience using AI.
            </p>
            <ResumeUpload
              onUploadSuccess={handleFileSelected}
              isUploading={parsing}
              error={parseError}
            />
          </Card>

          {/* Feature Cards */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={200 + index * 100}
              />
            ))}

            {/* Stats Card */}
            <div style={{
              padding: '20px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #5e6ad2 0%, #8b5cf6 100%)',
              color: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                top: '-20px',
                right: '-20px',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)'
              }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  marginBottom: '4px'
                }}>
                  98%
                </div>
                <div style={{
                  fontSize: '13px',
                  opacity: 0.9
                }}>
                  Extraction Accuracy
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ResumeDisplay
          resumeData={parsedData}
          filename={file?.name || 'Resume'}
          onDataChange={handleDataChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          jobs={jobs}
          selectedJobId={selectedJobId}
          onJobChange={setSelectedJobId}
        />
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
