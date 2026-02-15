import { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Briefcase, UserCheck, TrendingUp, Plus, Upload,
  Sparkles, Zap, Target, BarChart3, Clock, ChevronRight
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

// Animated counter hook
const useAnimatedCounter = (end, duration = 1000) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(null);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = 0;

    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(startValue + (end - startValue) * easeOut);

      setCount(currentValue);

      if (progress < 1) {
        countRef.current = requestAnimationFrame(animate);
      }
    };

    countRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(countRef.current);
  }, [end, duration]);

  return count;
};

// Sophisticated floating elements
const FloatingOrbs = () => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
    <div style={{
      position: 'absolute',
      top: '10%',
      left: '10%',
      width: '350px',
      height: '350px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(218, 165, 32, 0.08) 0%, transparent 70%)',
      filter: 'blur(40px)',
      animation: 'gentleFloat 12s ease-in-out infinite'
    }} />
    <div style={{
      position: 'absolute',
      top: '60%',
      right: '5%',
      width: '250px',
      height: '250px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(205, 127, 50, 0.06) 0%, transparent 70%)',
      filter: 'blur(50px)',
      animation: 'gentleFloat 15s ease-in-out infinite',
      animationDelay: '-7s'
    }} />
    <div style={{
      position: 'absolute',
      bottom: '20%',
      left: '30%',
      width: '200px',
      height: '200px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(138, 154, 123, 0.05) 0%, transparent 70%)',
      filter: 'blur(45px)',
      animation: 'gentleFloat 10s ease-in-out infinite',
      animationDelay: '-4s'
    }} />
  </div>
);

// Animated stat card with hover effects
const AnimatedMetricCard = ({ icon: Icon, label, value, subtext, color, gradient, delay = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const numericValue = typeof value === 'string' ? parseInt(value) || 0 : value;
  const animatedValue = useAnimatedCounter(numericValue, 1200);
  const displayValue = typeof value === 'string' && value.includes('%') ? `${animatedValue}%` : animatedValue;

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered
          ? `linear-gradient(135deg, ${color}08 0%, ${color}15 100%)`
          : 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(20px)',
        borderRadius: '16px',
        border: `1px solid ${isHovered ? `${color}30` : 'rgba(255, 255, 255, 0.3)'}`,
        padding: '24px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '16px',
        transition: 'all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1)',
        transform: isVisible
          ? isHovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0)'
          : 'translateY(30px)',
        opacity: isVisible ? 1 : 0,
        boxShadow: isHovered
          ? `0 20px 40px ${color}20, 0 0 0 1px ${color}10`
          : '0 4px 20px rgba(0, 0, 0, 0.05)',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer'
      }}
    >
      {/* Shimmer effect on hover */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: isHovered ? '100%' : '-100%',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
        transition: 'left 0.6s ease'
      }} />

      <div style={{
        width: '56px',
        height: '56px',
        borderRadius: '14px',
        background: gradient || `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 8px 20px ${color}40`,
        transform: isHovered ? 'rotate(-5deg) scale(1.1)' : 'rotate(0)',
        transition: 'all 0.3s ease'
      }}>
        <Icon size={26} color="white" strokeWidth={2} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: '36px',
          fontWeight: 700,
          color: 'var(--gray-900)',
          lineHeight: 1.1,
          letterSpacing: '-0.03em'
        }}>
          {displayValue}
        </div>
        <div style={{
          fontSize: '14px',
          color: 'var(--gray-600)',
          fontWeight: 500,
          marginTop: '4px'
        }}>
          {label}
        </div>
        {subtext && (
          <div style={{
            fontSize: '12px',
            color: color,
            marginTop: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontWeight: 500
          }}>
            <TrendingUp size={12} />
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

// Animated progress bar
const AnimatedProgress = ({ value, color, delay = 0 }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <div style={{
      height: '8px',
      backgroundColor: 'var(--gray-100)',
      borderRadius: '4px',
      overflow: 'hidden',
      position: 'relative'
    }}>
      <div style={{
        width: `${width}%`,
        height: '100%',
        background: `linear-gradient(90deg, ${color}, ${color}dd)`,
        borderRadius: '4px',
        transition: 'width 1s cubic-bezier(0.25, 0.1, 0.25, 1)',
        position: 'relative'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
          animation: 'shimmer 2s infinite'
        }} />
      </div>
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { candidates, jobs, getMetrics, getJobMatches } = useApp();
  const [hoveredMatch, setHoveredMatch] = useState(null);
  const [hoveredAction, setHoveredAction] = useState(null);

  const metrics = useMemo(() => getMetrics(), [getMetrics, candidates, jobs]);

  const recentMatches = useMemo(() => {
    const allMatches = [];
    jobs.filter(j => j.status === 'Active').forEach(job => {
      getJobMatches(job.id).slice(0, 2).forEach(match => {
        allMatches.push({ ...match, jobTitle: job.title });
      });
    });
    return allMatches.sort((a, b) => b.totalScore - a.totalScore).slice(0, 5);
  }, [jobs, getJobMatches]);

  const statusDistribution = useMemo(() => {
    const dist = { New: 0, Screening: 0, Interview: 0, Offered: 0, Hired: 0, Rejected: 0 };
    candidates.forEach(c => {
      if (dist[c.status] !== undefined) dist[c.status]++;
    });
    return Object.entries(dist).filter(([_, v]) => v > 0);
  }, [candidates]);

  const quickActions = [
    { label: 'Upload Resume', path: '/upload', icon: Upload, color: '#cd7f32', gradient: 'linear-gradient(135deg, #cd7f32 0%, #daa520 100%)' },
    { label: 'Post New Job', path: '/jobs', icon: Plus, color: '#6b8e65', gradient: 'linear-gradient(135deg, #6b8e65 0%, #8a9a7b 100%)' },
    { label: 'View Candidates', path: '/candidates', icon: Users, color: '#d4873f', gradient: 'linear-gradient(135deg, #d4873f 0%, #e6a05f 100%)' },
    { label: 'AI Matching', path: '/matching', icon: Sparkles, color: '#c85a3d', gradient: 'linear-gradient(135deg, #c85a3d 0%, #d4734d 100%)' },
    { label: 'Analytics', path: '/analytics', icon: BarChart3, color: '#a0612a', gradient: 'linear-gradient(135deg, #a0612a 0%, #b8722d 100%)' }
  ];

  return (
    <div style={{ position: 'relative', minHeight: '100%' }}>
      <FloatingOrbs />

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #2a2419 0%, #4a3f2f 50%, #5a4f40 100%)',
        borderRadius: '24px',
        padding: '48px',
        marginBottom: '40px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 24px 64px rgba(42, 36, 25, 0.25)'
      }}>
        {/* Animated background pattern */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(255,255,255,0.08) 0%, transparent 40%)
          `,
          animation: 'gradientShift 8s ease infinite'
        }} />

        {/* Floating elements */}
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '60px',
          width: '80px',
          height: '80px',
          borderRadius: '20px',
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'float 4s ease-in-out infinite'
        }}>
          <Zap size={36} color="rgba(255,255,255,0.8)" />
        </div>

        <div style={{
          position: 'absolute',
          bottom: '30px',
          right: '180px',
          width: '50px',
          height: '50px',
          borderRadius: '14px',
          background: 'rgba(255,255,255,0.08)',
          animation: 'float 5s ease-in-out infinite',
          animationDelay: '-2s'
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              padding: '6px 14px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 600,
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 10px #10b981'
              }} />
              AI-Powered
            </div>
          </div>

          <h1 style={{
            fontSize: '32px',
            fontWeight: 700,
            color: 'white',
            marginBottom: '8px',
            letterSpacing: '-0.03em'
          }}>
            Welcome back!
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.85)',
            fontSize: '16px',
            maxWidth: '500px',
            lineHeight: 1.6
          }}>
            Your hiring overview at a glance. Discover top talent with AI-powered matching.
          </p>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <Button
              onClick={() => navigate('/upload')}
              style={{
                background: 'white',
                color: '#5e6ad2',
                boxShadow: '0 8px 20px rgba(0,0,0,0.15)'
              }}
            >
              <Upload size={18} /> Upload Resume
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate('/jobs')}
              style={{
                background: 'rgba(255,255,255,0.15)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)'
              }}
            >
              <Plus size={18} /> Post Job
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Grid with staggered animation */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <AnimatedMetricCard
          icon={Users}
          label="Total Candidates"
          value={metrics.totalCandidates}
          subtext={`${metrics.newCandidates} new this week`}
          color="#cd7f32"
          gradient="linear-gradient(135deg, #cd7f32 0%, #daa520 100%)"
          delay={0}
        />
        <AnimatedMetricCard
          icon={Briefcase}
          label="Active Jobs"
          value={metrics.activeJobs}
          subtext={`${jobs.length} total positions`}
          color="#6b8e65"
          gradient="linear-gradient(135deg, #6b8e65 0%, #8a9a7b 100%)"
          delay={100}
        />
        <AnimatedMetricCard
          icon={UserCheck}
          label="In Interview"
          value={metrics.inInterview}
          subtext="Ready for review"
          color="#d4873f"
          gradient="linear-gradient(135deg, #d4873f 0%, #e6a05f 100%)"
          delay={200}
        />
        <AnimatedMetricCard
          icon={Target}
          label="Avg Match Score"
          value={`${metrics.avgMatchScore}%`}
          subtext="AI confidence"
          color="#a0612a"
          gradient="linear-gradient(135deg, #a0612a 0%, #b8722d 100%)"
          delay={300}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '32px' }}>
        {/* Recent Matches with hover effects */}
        <Card style={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #cd7f32 0%, #daa520 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={18} color="white" />
              </div>
              <h2 style={{ fontSize: '16px', fontWeight: 600, fontFamily: '"Crimson Pro", Georgia, serif' }}>Top Matches</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/matching')}>
              View All <ChevronRight size={16} />
            </Button>
          </div>

          {recentMatches.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentMatches.map((match, i) => (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredMatch(i)}
                  onMouseLeave={() => setHoveredMatch(null)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    backgroundColor: hoveredMatch === i ? 'var(--primary-light)' : 'var(--gray-50)',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    transform: hoveredMatch === i ? 'translateX(4px)' : 'none',
                    border: hoveredMatch === i ? '1px solid var(--primary)' : '1px solid transparent'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: `linear-gradient(135deg, ${
                        match.totalScore >= 80 ? '#10b981' :
                        match.totalScore >= 60 ? '#f59e0b' : '#ef4444'
                      } 0%, ${
                        match.totalScore >= 80 ? '#34d399' :
                        match.totalScore >= 60 ? '#fbbf24' : '#f87171'
                      } 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '14px'
                    }}>
                      {match.totalScore}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{match.candidateName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{match.jobTitle}</div>
                    </div>
                  </div>
                  <ChevronRight
                    size={18}
                    style={{
                      color: hoveredMatch === i ? 'var(--primary)' : 'var(--gray-400)',
                      transition: 'all 0.2s ease'
                    }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '50px 20px',
              color: 'var(--gray-400)',
              background: 'var(--gray-50)',
              borderRadius: '12px'
            }}>
              <Sparkles size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <div>No matches yet. Add candidates and jobs to see AI matches.</div>
            </div>
          )}
        </Card>

        {/* Status Distribution with animated progress bars */}
        <Card style={{
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #d4873f 0%, #e6a05f 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <BarChart3 size={18} color="white" />
            </div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, fontFamily: '"Crimson Pro", Georgia, serif' }}>Candidate Pipeline</h2>
          </div>

          {statusDistribution.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {statusDistribution.map(([status, count], index) => {
                const colors = {
                  New: '#cd7f32', Screening: '#d4873f', Interview: '#6b8e65',
                  Offered: '#daa520', Hired: '#8a9a7b', Rejected: '#c85a3d'
                };
                const total = candidates.length;
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={status}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      alignItems: 'center'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: colors[status]
                        }} />
                        <span style={{ fontSize: '13px', fontWeight: 500 }}>{status}</span>
                      </div>
                      <span style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: colors[status]
                      }}>
                        {count}
                      </span>
                    </div>
                    <AnimatedProgress
                      value={pct}
                      color={colors[status]}
                      delay={index * 150}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '50px 20px',
              color: 'var(--gray-400)',
              background: 'var(--gray-50)',
              borderRadius: '12px'
            }}>
              <Users size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <div>No candidates yet</div>
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions with hover animations */}
      <Card style={{
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #2a2419 0%, #3d3325 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Zap size={18} color="#daa520" />
          </div>
          <h2 style={{ fontSize: '16px', fontWeight: 600, fontFamily: '"Crimson Pro", Georgia, serif' }}>Quick Actions</h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {quickActions.map((action, index) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              onMouseEnter={() => setHoveredAction(index)}
              onMouseLeave={() => setHoveredAction(null)}
              style={{
                padding: '14px 20px',
                background: hoveredAction === index ? action.gradient : `${action.color}10`,
                color: hoveredAction === index ? 'white' : action.color,
                border: 'none',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s cubic-bezier(0.25, 0.1, 0.25, 1)',
                transform: hoveredAction === index ? 'translateY(-2px) scale(1.02)' : 'none',
                boxShadow: hoveredAction === index
                  ? `0 10px 20px ${action.color}30`
                  : 'none'
              }}
            >
              <action.icon size={18} />
              {action.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Activity indicator */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        marginTop: '32px',
        padding: '12px',
        color: 'var(--gray-400)',
        fontSize: '12px'
      }}>
        <Clock size={14} />
        <span>Last updated: Just now</span>
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: '#10b981',
          animation: 'pulseGlow 2s ease-in-out infinite'
        }} />
      </div>
    </div>
  );
}
