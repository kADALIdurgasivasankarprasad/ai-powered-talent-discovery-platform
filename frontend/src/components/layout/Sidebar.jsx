import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  Briefcase,
  Users,
  Sparkles,
  BarChart3,
  MessageSquare,
  Zap
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/upload', label: 'Upload', icon: Upload },
  { path: '/jobs', label: 'Jobs', icon: Briefcase },
  { path: '/candidates', label: 'Candidates', icon: Users },
  { path: '/matching', label: 'Matching', icon: Sparkles },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/chat', label: 'AI Chat', icon: MessageSquare },
];

export default function Sidebar() {
  const [hoveredItem, setHoveredItem] = useState(null);

  return (
    <aside style={{
      width: '280px',
      background: 'linear-gradient(to bottom, #ffffff 0%, #fdfcfb 100%)',
      borderRight: '1px solid var(--border-light)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      zIndex: 10,
      boxShadow: '4px 0 24px rgba(42, 36, 25, 0.03)'
    }}>
      {/* Elegant Header */}
      <div style={{
        padding: '32px 24px',
        borderBottom: '1px solid var(--border-light)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '8px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #cd7f32 0%, #daa520 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(205, 127, 50, 0.2)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Zap size={20} color="white" strokeWidth={2.5} />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, transparent 0%, rgba(255,255,255,0.2) 100%)'
            }} />
          </div>
          <div>
            <h1 style={{
              fontFamily: '"Crimson Pro", Georgia, serif',
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--charcoal-900)',
              lineHeight: 1
            }}>
              TalentAI
            </h1>
          </div>
        </div>
        <p style={{
          fontSize: '13px',
          color: 'var(--warm-gray-500)',
          fontFamily: '"DM Sans", sans-serif',
          lineHeight: 1.5
        }}>
          AI-Powered Recruitment
        </p>
      </div>

      {/* Navigation */}
      <nav style={{
        flex: 1,
        padding: '20px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        overflowY: 'auto'
      }}>
        {navItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            onMouseEnter={() => setHoveredItem(item.path)}
            onMouseLeave={() => setHoveredItem(null)}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 16px',
              borderRadius: 'var(--radius)',
              color: isActive ? '#ffffff' : hoveredItem === item.path ? 'var(--charcoal-900)' : 'var(--warm-gray-500)',
              background: isActive
                ? 'linear-gradient(135deg, var(--charcoal-900) 0%, var(--charcoal-800) 100%)'
                : hoveredItem === item.path ? 'var(--bg-hover)' : 'transparent',
              fontWeight: isActive ? 600 : 500,
              fontSize: '15px',
              fontFamily: '"DM Sans", sans-serif',
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              textDecoration: 'none',
              position: 'relative',
              boxShadow: isActive ? '0 8px 24px rgba(42, 36, 25, 0.15)' : 'none',
              transform: isActive ? 'translateX(4px)' : hoveredItem === item.path ? 'translateX(2px)' : 'none',
              opacity: 0,
              animation: `slideInLeft 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.05}s forwards`
            })}
          >
            {({ isActive }) => (
              <>
                <item.icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 2}
                  style={{
                    color: isActive ? '#daa520' : 'currentColor',
                    transition: 'all 0.4s ease'
                  }}
                />
                <span style={{ flex: 1 }}>{item.label}</span>
                {isActive && (
                  <div style={{
                    width: '4px',
                    height: '4px',
                    borderRadius: '50%',
                    background: '#daa520',
                    boxShadow: '0 0 8px rgba(218, 165, 32, 0.6)',
                    animation: 'smoothPulse 3s ease-in-out infinite'
                  }} />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Elegant Footer Status */}
      <div style={{
        padding: '20px 16px',
        borderTop: '1px solid var(--border-light)',
        background: 'linear-gradient(to top, var(--cream-50) 0%, transparent 100%)'
      }}>
        <div style={{
          padding: '16px',
          borderRadius: 'var(--radius)',
          background: 'rgba(205, 127, 50, 0.04)',
          border: '1px solid rgba(205, 127, 50, 0.08)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '8px'
          }}>
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#6b8e65',
              boxShadow: '0 0 12px rgba(107, 142, 101, 0.4)',
              animation: 'smoothPulse 3s ease-in-out infinite'
            }} />
            <div>
              <div style={{
                fontSize: '13px',
                fontWeight: 600,
                fontFamily: '"DM Sans", sans-serif',
                color: 'var(--charcoal-900)',
                lineHeight: 1.3
              }}>
                Qdrant Cloud
              </div>
              <div style={{
                fontSize: '11px',
                color: 'var(--warm-gray-500)',
                fontFamily: '"DM Sans", sans-serif',
                lineHeight: 1.3,
                letterSpacing: '0.02em'
              }}>
                Connected & Synced
              </div>
            </div>
          </div>
        </div>

        <div style={{
          marginTop: '12px',
          padding: '12px 16px',
          borderRadius: 'var(--radius)',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          fontSize: '11px',
          fontFamily: '"DM Sans", sans-serif',
          color: 'var(--warm-gray-500)',
          textAlign: 'center',
          letterSpacing: '0.02em'
        }}>
          <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Llama 3.2</span> • Powered by AI
        </div>
      </div>
    </aside>
  );
}
