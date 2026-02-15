import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Users, Briefcase, Clock, AlertTriangle, Target, BarChart3 } from 'lucide-react';
import { useApp } from '../store/AppContext';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

export default function Analytics() {
  const { jobs, candidates } = useApp();

  // Calculate analytics data
  const analytics = useMemo(() => {
    // Pipeline metrics
    const statusCounts = candidates.reduce((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {});

    // Department distribution
    const deptCounts = jobs.reduce((acc, j) => {
      acc[j.department] = (acc[j.department] || 0) + 1;
      return acc;
    }, {});

    // Experience distribution
    const expRanges = { '0-2': 0, '3-5': 0, '6-10': 0, '10+': 0 };
    candidates.forEach(c => {
      if (c.experience <= 2) expRanges['0-2']++;
      else if (c.experience <= 5) expRanges['3-5']++;
      else if (c.experience <= 10) expRanges['6-10']++;
      else expRanges['10+']++;
    });

    // Top skills
    const skillCounts = {};
    candidates.forEach(c => {
      c.skills.forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    // Attrition risk (simulated based on status progression)
    const attritionRisk = candidates.map(c => {
      let risk = 'Low';
      let score = 20;

      // Long time in same status = higher risk
      const daysSinceApplied = Math.floor((new Date() - new Date(c.createdAt)) / (1000 * 60 * 60 * 24));
      if (daysSinceApplied > 30 && c.status === 'New') {
        risk = 'High';
        score = 80;
      } else if (daysSinceApplied > 14 && (c.status === 'New' || c.status === 'Screening')) {
        risk = 'Medium';
        score = 50;
      }

      return { ...c, risk, riskScore: score };
    }).filter(c => c.risk !== 'Low' && c.status !== 'Hired' && c.status !== 'Rejected');

    // Hiring velocity
    const hired = candidates.filter(c => c.status === 'Hired').length;
    const totalDays = candidates.length > 0
      ? candidates.reduce((sum, c) => {
          const days = Math.floor((new Date() - new Date(c.createdAt)) / (1000 * 60 * 60 * 24));
          return sum + days;
        }, 0) / candidates.length
      : 0;

    // Conversion rates
    const conversionRates = {
      newToScreening: statusCounts['New'] ? ((statusCounts['Screening'] || 0) / (statusCounts['New'] + (statusCounts['Screening'] || 0) + (statusCounts['Interview'] || 0) + (statusCounts['Offer'] || 0) + (statusCounts['Hired'] || 0))) * 100 : 0,
      screeningToInterview: (statusCounts['Screening'] || 0) + (statusCounts['Interview'] || 0) > 0 ? ((statusCounts['Interview'] || 0) / ((statusCounts['Screening'] || 0) + (statusCounts['Interview'] || 0))) * 100 : 0,
      interviewToOffer: (statusCounts['Interview'] || 0) + (statusCounts['Offer'] || 0) > 0 ? ((statusCounts['Offer'] || 0) / ((statusCounts['Interview'] || 0) + (statusCounts['Offer'] || 0))) * 100 : 0,
      offerToHired: (statusCounts['Offer'] || 0) + (statusCounts['Hired'] || 0) > 0 ? ((statusCounts['Hired'] || 0) / ((statusCounts['Offer'] || 0) + (statusCounts['Hired'] || 0))) * 100 : 0,
    };

    // Forecasting (simple projection)
    const weeklyRate = candidates.length / 4; // Assume 4 weeks of data
    const projectedMonthly = Math.round(weeklyRate * 4);
    const projectedHires = Math.round(projectedMonthly * 0.15); // 15% conversion rate

    return {
      statusCounts,
      deptCounts,
      expRanges,
      topSkills,
      attritionRisk,
      hired,
      avgDays: Math.round(totalDays),
      conversionRates,
      projectedMonthly,
      projectedHires
    };
  }, [jobs, candidates]);

  const ProgressBar = ({ value, max, color = 'var(--primary)' }) => (
    <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--gray-200)', borderRadius: '4px', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min((value / max) * 100, 100)}%`, height: '100%', backgroundColor: color, borderRadius: '4px', transition: 'width 0.3s ease' }} />
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>Analytics</h1>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ padding: '12px', backgroundColor: '#eff6ff', borderRadius: '10px' }}>
              <Users size={24} color="var(--primary)" />
            </div>
            <div>
              <p style={{ fontSize: '24px', fontWeight: 700 }}>{candidates.length}</p>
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
              <p style={{ fontSize: '24px', fontWeight: 700 }}>{analytics.hired}</p>
              <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Total Hired</p>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ padding: '12px', backgroundColor: '#fef3c7', borderRadius: '10px' }}>
              <Clock size={24} color="var(--warning)" />
            </div>
            <div>
              <p style={{ fontSize: '24px', fontWeight: 700 }}>{analytics.avgDays}</p>
              <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Avg. Days in Pipeline</p>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ padding: '12px', backgroundColor: '#fee2e2', borderRadius: '10px' }}>
              <AlertTriangle size={24} color="var(--danger)" />
            </div>
            <div>
              <p style={{ fontSize: '24px', fontWeight: 700 }}>{analytics.attritionRisk.length}</p>
              <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>At-Risk Candidates</p>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Pipeline Funnel */}
        <Card>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Pipeline Funnel</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { label: 'New Applications', count: analytics.statusCounts['New'] || 0, color: '#3b82f6' },
              { label: 'Screening', count: analytics.statusCounts['Screening'] || 0, color: '#f59e0b' },
              { label: 'Interview', count: analytics.statusCounts['Interview'] || 0, color: '#8b5cf6' },
              { label: 'Offer Extended', count: analytics.statusCounts['Offer'] || 0, color: '#10b981' },
              { label: 'Hired', count: analytics.statusCounts['Hired'] || 0, color: '#059669' },
            ].map((stage, i) => (
              <div key={stage.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '14px', color: 'var(--gray-700)' }}>{stage.label}</span>
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>{stage.count}</span>
                </div>
                <ProgressBar value={stage.count} max={candidates.length || 1} color={stage.color} />
              </div>
            ))}
          </div>
        </Card>

        {/* Conversion Rates */}
        <Card>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px' }}>Conversion Rates</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { label: 'New → Screening', value: analytics.conversionRates.newToScreening },
              { label: 'Screening → Interview', value: analytics.conversionRates.screeningToInterview },
              { label: 'Interview → Offer', value: analytics.conversionRates.interviewToOffer },
              { label: 'Offer → Hired', value: analytics.conversionRates.offerToHired },
            ].map(rate => (
              <div key={rate.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--gray-600)' }}>{rate.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {rate.value >= 50 ? (
                    <TrendingUp size={16} color="var(--success)" />
                  ) : (
                    <TrendingDown size={16} color="var(--danger)" />
                  )}
                  <span style={{ fontWeight: 600, color: rate.value >= 50 ? 'var(--success)' : 'var(--danger)' }}>
                    {rate.value.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Top Skills */}
        <Card>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Top Skills in Pool</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {analytics.topSkills.map(([skill, count], i) => (
              <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: i < 3 ? 'var(--primary)' : 'var(--gray-200)',
                  color: i < 3 ? 'white' : 'var(--gray-600)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 600
                }}>
                  {i + 1}
                </span>
                <span style={{ flex: 1, fontSize: '14px' }}>{skill}</span>
                <Badge size="sm" color="blue">{count}</Badge>
              </div>
            ))}
            {analytics.topSkills.length === 0 && (
              <p style={{ color: 'var(--gray-500)', fontSize: '14px' }}>No skills data yet</p>
            )}
          </div>
        </Card>

        {/* Experience Distribution */}
        <Card>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Experience Distribution</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Object.entries(analytics.expRanges).map(([range, count]) => (
              <div key={range}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '14px', color: 'var(--gray-700)' }}>{range} years</span>
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>{count}</span>
                </div>
                <ProgressBar value={count} max={candidates.length || 1} color="var(--primary)" />
              </div>
            ))}
          </div>
        </Card>

        {/* Forecasting */}
        <Card>
          <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Hiring Forecast</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '16px', backgroundColor: 'var(--gray-50)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <TrendingUp size={18} color="var(--primary)" />
                <span style={{ fontSize: '13px', color: 'var(--gray-600)' }}>Projected Applications (Monthly)</span>
              </div>
              <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--primary)' }}>{analytics.projectedMonthly}</p>
            </div>
            <div style={{ padding: '16px', backgroundColor: '#dcfce7', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Target size={18} color="var(--success)" />
                <span style={{ fontSize: '13px', color: 'var(--gray-600)' }}>Projected Hires (Monthly)</span>
              </div>
              <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--success)' }}>{analytics.projectedHires}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Attrition Risk */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <AlertTriangle size={20} color="var(--danger)" />
          <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Attrition Risk - Candidates Needing Attention</h2>
        </div>

        {analytics.attritionRisk.length === 0 ? (
          <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '24px' }}>
            No candidates at risk. Great job keeping the pipeline moving!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {analytics.attritionRisk.slice(0, 5).map(candidate => (
              <div key={candidate.id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                backgroundColor: candidate.risk === 'High' ? '#fef2f2' : '#fffbeb',
                borderRadius: '8px',
                border: `1px solid ${candidate.risk === 'High' ? '#fecaca' : '#fde68a'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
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
                    <p style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
                      Status: {candidate.status} • Applied {Math.floor((new Date() - new Date(candidate.createdAt)) / (1000 * 60 * 60 * 24))} days ago
                    </p>
                  </div>
                </div>
                <Badge color={candidate.risk === 'High' ? 'red' : 'yellow'}>
                  {candidate.risk} Risk
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
