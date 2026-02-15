import { useLocation } from 'react-router-dom';

const pageInfo = {
  '/dashboard': { title: 'Overview', subtitle: 'Your recruitment metrics at a glance' },
  '/upload': { title: 'Resume Upload', subtitle: 'Parse and analyze candidate profiles' },
  '/jobs': { title: 'Job Openings', subtitle: 'Manage your active positions' },
  '/candidates': { title: 'Talent Pool', subtitle: 'Browse and evaluate candidates' },
  '/matching': { title: 'Smart Matching', subtitle: 'AI-powered candidate-job alignment' },
  '/analytics': { title: 'Analytics', subtitle: 'Insights and predictions' },
  '/chat': { title: 'AI Assistant', subtitle: 'Intelligent recruitment advisor' }
};

export default function Header() {
  const location = useLocation();
  const currentPage = pageInfo[location.pathname] || { title: 'TalentAI', subtitle: 'AI-Powered Recruitment' };

  return (
    <header style={{
      height: '80px',
      background: 'linear-gradient(to bottom, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border-light)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 40px',
      position: 'relative',
      zIndex: 5,
      boxShadow: '0 4px 24px rgba(42, 36, 25, 0.02)'
    }}>
      <div>
        <h2 style={{
          fontFamily: '"Crimson Pro", Georgia, serif',
          fontSize: '28px',
          fontWeight: 600,
          letterSpacing: '-0.02em',
          color: 'var(--charcoal-900)',
          marginBottom: '2px',
          lineHeight: 1
        }}>
          {currentPage.title}
        </h2>
        <p style={{
          fontSize: '14px',
          color: 'var(--warm-gray-500)',
          fontFamily: '"DM Sans", sans-serif',
          letterSpacing: '0.01em'
        }}>
          {currentPage.subtitle}
        </p>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          padding: '8px 16px',
          background: 'rgba(107, 142, 101, 0.08)',
          border: '1px solid rgba(107, 142, 101, 0.12)',
          borderRadius: 'var(--radius-full)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          fontFamily: '"DM Sans", sans-serif',
          fontWeight: 600,
          color: 'var(--success)'
        }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#6b8e65',
            animation: 'smoothPulse 3s ease-in-out infinite'
          }} />
          System Active
        </div>
      </div>
    </header>
  );
}
