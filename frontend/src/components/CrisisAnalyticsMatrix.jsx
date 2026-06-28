import React, { useMemo, useState, useEffect } from 'react';

export default function CrisisAnalyticsMatrix({ 
  tasks = [], 
  isCrisisActive = false, 
  loading = false,
  checkedItems = [],
  metricsForecast = null
}) {
  const [hoveredSegment, setHoveredSegment] = useState(null); // null, 1, 2, 3, 4
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // 1. Calculate Eisenhower Matrix quadrant breakdown dynamically in a useMemo block
  const quadrantCounts = useMemo(() => {
    const counts = { q1: 0, q2: 0, q3: 0, q4: 0 };
    const list = tasks || [];
    list.forEach(task => {
      const risk = (task.deadline_risk || '').toLowerCase();
      const cat = (task.eisenhower_category || '').toLowerCase();
      
      // Critical/High = Q1/Q2
      if (risk === 'high' || risk === 'critical') {
        if (cat.includes('important') && cat.includes('urgent')) {
          counts.q1++;
        } else {
          counts.q2++;
        }
      } else { // Medium/Low = Q3/Q4
        if (cat.includes('urgent') || cat.includes('not important')) {
          counts.q3++;
        } else {
          counts.q4++;
        }
      }
    });
    return counts;
  }, [tasks]);

  const totalTasks = tasks ? tasks.length : 0;
  const remainingCount = Math.max(0, totalTasks - checkedItems.length);

  // Render Shimmering skeletons when loading is active to prevent layout shifts
  if (loading) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '14px', marginBottom: '2rem', animation: 'fadeIn 0.4s ease-out' }}>
        <h3 className="section-title" style={{ marginBottom: '1.25rem' }}>Tactical Stress & Load Analytics</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
          
          {/* Wave Chart skeleton */}
          <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '10px', height: '170px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div className="skele-pulse" style={{ height: '10px', width: '50%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}></div>
            <svg width="100%" height="80" viewBox="0 0 200 100" style={{ marginTop: '0.5rem' }}>
              <path d="M 0,80 Q 50,40 100,70 T 200,90 L 200,100 L 0,100 Z" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.05)" strokeWidth="2" className="skele-pulse" />
              <line x1="0" y1="90" x2="200" y2="90" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
            </svg>
          </div>

          {/* Donut Chart skeleton */}
          <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '10px', height: '170px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div className="skele-pulse" style={{ width: '80px', height: '80px', borderRadius: '50%', border: '8px solid rgba(255,255,255,0.03)', flexShrink: 0 }}></div>
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div className="skele-pulse" style={{ height: '10px', width: '80%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}></div>
              <div className="skele-pulse" style={{ height: '8px', width: '40%', background: 'rgba(255,255,255,0.03)', borderRadius: '4px' }}></div>
            </div>
          </div>

          {/* Runway Forecast skeleton */}
          <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '10px', height: '170px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div className="skele-pulse" style={{ height: '10px', width: '60%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}></div>
            <div className="skele-pulse" style={{ height: '50px', width: '100%', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}></div>
          </div>

        </div>
        
        <style>{`
          .skele-pulse {
            animation: skelePulse 1.5s infinite ease-in-out;
          }
          @keyframes skelePulse {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 0.7; }
          }
        `}</style>
      </div>
    );
  }

  // CHART A: Burn-down Velocity Wave math
  // When crisis is active, peak stress curves up. When stabilized, pulls down to flat baseline.
  const peakHeight = isCrisisActive ? 75 : 0; 
  const wavePathD = `M 0,${90 - peakHeight * 0.75} C 60,${90 - peakHeight * 0.8} 120,${90 - peakHeight * 0.2} 200,90 L 200,90 L 0,90 Z`;
  const waveLineD = `M 0,${90 - peakHeight * 0.75} C 60,${90 - peakHeight * 0.8} 120,${90 - peakHeight * 0.2} 200,90`;

  // CHART B: Donut Chart segment variables
  const r = 35;
  const C = 2 * Math.PI * r; // ~219.91

  const p1 = totalTasks > 0 ? quadrantCounts.q1 / totalTasks : 0.25;
  const p2 = totalTasks > 0 ? quadrantCounts.q2 / totalTasks : 0.25;
  const p3 = totalTasks > 0 ? quadrantCounts.q3 / totalTasks : 0.25;
  const p4 = totalTasks > 0 ? quadrantCounts.q4 / totalTasks : 0.25;

  const strokeDashoffset1 = 0;
  const strokeDashoffset2 = -p1 * C;
  const strokeDashoffset3 = -(p1 + p2) * C;
  const strokeDashoffset4 = -(p1 + p2 + p3) * C;

  const getHoverLabel = (segmentIdx) => {
    switch (segmentIdx) {
      case 1:
        return { title: 'Q1 URGENT', color: 'var(--color-ui)', count: quadrantCounts.q1, percent: Math.round(p1 * 100) };
      case 2:
        return { title: 'Q2 FOCUS', color: 'var(--color-inu)', count: quadrantCounts.q2, percent: Math.round(p2 * 100) };
      case 3:
        return { title: 'Q3 DELEGATE', color: 'var(--color-uni)', count: quadrantCounts.q3, percent: Math.round(p3 * 100) };
      case 4:
        return { title: 'Q4 TRIM', color: 'var(--color-neither)', count: quadrantCounts.q4, percent: Math.round(p4 * 100) };
      default:
        return null;
    }
  };

  const hoveredInfo = getHoverLabel(hoveredSegment);

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '14px', marginBottom: '2rem', animation: 'fadeIn 0.4s ease-out' }}>
      <h3 className="section-title" style={{ marginBottom: '1.25rem' }}>Tactical Stress & Load Analytics</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        
        {/* Wave area chart */}
        <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="detail-label" style={{ fontSize: '0.7rem' }}>Burn-Down Velocity Wave</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: isCrisisActive ? 'var(--color-ui)' : 'var(--stabilized-green)' }}>
              {isCrisisActive ? 'HIGH CRITICAL STRESS' : 'STEADY ACTIVE VELOCITY'}
            </span>
          </div>

          <svg width="100%" height="110" viewBox="0 0 200 100" style={{ overflow: 'visible', marginTop: '0.5rem' }}>
            <defs>
              <linearGradient id="crisisWaveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(239, 68, 68, 0.35)" />
                <stop offset="100%" stopColor="rgba(239, 68, 68, 0.0)" />
              </linearGradient>
              <linearGradient id="stableWaveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(16, 185, 129, 0.35)" />
                <stop offset="100%" stopColor="rgba(16, 185, 129, 0.0)" />
              </linearGradient>
            </defs>

            {/* Grid Helper lines */}
            <line x1="0" y1="20" x2="200" y2="20" stroke="rgba(255,255,255,0.03)" strokeDasharray="2,2" />
            <line x1="0" y1="55" x2="200" y2="55" stroke="rgba(255,255,255,0.03)" strokeDasharray="2,2" />
            <line x1="0" y1="90" x2="200" y2="90" stroke="rgba(255,255,255,0.08)" />

            {/* Area Path representation */}
            <path
              d={wavePathD}
              fill={isCrisisActive ? 'url(#crisisWaveGradient)' : 'url(#stableWaveGradient)'}
              style={{ transition: 'd 0.8s cubic-bezier(0.4, 0, 0.2, 1), fill 0.8s' }}
            />

            {/* Line Path border */}
            <path
              d={waveLineD}
              fill="none"
              stroke={isCrisisActive ? 'var(--color-ui)' : 'var(--stabilized-green)'}
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ transition: 'd 0.8s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.8s' }}
            />

            {/* Timestamps */}
            <text x="0" y="99" fill="var(--text-muted)" fontSize="6.5" textAnchor="start">NOW</text>
            <text x="50" y="99" fill="var(--text-muted)" fontSize="6.5" textAnchor="middle">3H</text>
            <text x="100" y="99" fill="var(--text-muted)" fontSize="6.5" textAnchor="middle">6H</text>
            <text x="150" y="99" fill="var(--text-muted)" fontSize="6.5" textAnchor="middle">9H</text>
            <text x="200" y="99" fill="var(--text-muted)" fontSize="6.5" textAnchor="end">12H</text>
          </svg>
        </div>

        {/* Donut ring chart */}
        <div className="glass-card" style={{ padding: '1.25rem', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', flexGrow: 1 }}>
            <span className="detail-label" style={{ fontSize: '0.7rem' }}>Task Load Quadrants</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-ui)' }}></span>
                <span>Q1 Urgent: {quadrantCounts.q1}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-inu)' }}></span>
                <span>Q2 Focus: {quadrantCounts.q2}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-uni)' }}></span>
                <span>Q3 Delegate: {quadrantCounts.q3}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'var(--color-neither)' }}></span>
                <span>Q4 Trim: {quadrantCounts.q4}</span>
              </div>
            </div>
          </div>

          {/* Interactive Donut Ring Container */}
          <div style={{ position: 'relative', width: '100px', height: '100px', flexShrink: 0 }}>
            <svg width="100" height="100" viewBox="0 0 100 100" style={{ overflow: 'visible' }}>
              {totalTasks === 0 ? (
                <circle cx="50" cy="50" r={r} fill="transparent" stroke="rgba(255,255,255,0.04)" strokeWidth="10" />
              ) : (
                <>
                  {/* Q1 Segment */}
                  {quadrantCounts.q1 > 0 && (
                    <circle
                      cx="50"
                      cy="50"
                      r={r}
                      fill="transparent"
                      stroke="var(--color-ui)"
                      strokeWidth="10"
                      strokeDasharray={`${p1 * C} ${C}`}
                      strokeDashoffset={mounted ? strokeDashoffset1 : C}
                      onMouseEnter={() => setHoveredSegment(1)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      style={{
                        transform: hoveredSegment === 1 ? 'scale(1.1)' : 'scale(1)',
                        transformOrigin: '50px 50px',
                        opacity: hoveredSegment === null ? 1 : (hoveredSegment === 1 ? 1 : 0.3),
                        transition: 'stroke-dashoffset 1s ease-out, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s',
                        cursor: 'pointer'
                      }}
                    />
                  )}

                  {/* Q2 Segment */}
                  {quadrantCounts.q2 > 0 && (
                    <circle
                      cx="50"
                      cy="50"
                      r={r}
                      fill="transparent"
                      stroke="var(--color-inu)"
                      strokeWidth="10"
                      strokeDasharray={`${p2 * C} ${C}`}
                      strokeDashoffset={mounted ? strokeDashoffset2 : C}
                      onMouseEnter={() => setHoveredSegment(2)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      style={{
                        transform: hoveredSegment === 2 ? 'scale(1.1)' : 'scale(1)',
                        transformOrigin: '50px 50px',
                        opacity: hoveredSegment === null ? 1 : (hoveredSegment === 2 ? 1 : 0.3),
                        transition: 'stroke-dashoffset 1s ease-out, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s',
                        cursor: 'pointer'
                      }}
                    />
                  )}

                  {/* Q3 Segment */}
                  {quadrantCounts.q3 > 0 && (
                    <circle
                      cx="50"
                      cy="50"
                      r={r}
                      fill="transparent"
                      stroke="var(--color-uni)"
                      strokeWidth="10"
                      strokeDasharray={`${p3 * C} ${C}`}
                      strokeDashoffset={mounted ? strokeDashoffset3 : C}
                      onMouseEnter={() => setHoveredSegment(3)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      style={{
                        transform: hoveredSegment === 3 ? 'scale(1.1)' : 'scale(1)',
                        transformOrigin: '50px 50px',
                        opacity: hoveredSegment === null ? 1 : (hoveredSegment === 3 ? 1 : 0.3),
                        transition: 'stroke-dashoffset 1s ease-out, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s',
                        cursor: 'pointer'
                      }}
                    />
                  )}

                  {/* Q4 Segment */}
                  {quadrantCounts.q4 > 0 && (
                    <circle
                      cx="50"
                      cy="50"
                      r={r}
                      fill="transparent"
                      stroke="var(--color-neither)"
                      strokeWidth="10"
                      strokeDasharray={`${p4 * C} ${C}`}
                      strokeDashoffset={mounted ? strokeDashoffset4 : C}
                      onMouseEnter={() => setHoveredSegment(4)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      style={{
                        transform: hoveredSegment === 4 ? 'scale(1.1)' : 'scale(1)',
                        transformOrigin: '50px 50px',
                        opacity: hoveredSegment === null ? 1 : (hoveredSegment === 4 ? 1 : 0.3),
                        transition: 'stroke-dashoffset 1s ease-out, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s',
                        cursor: 'pointer'
                      }}
                    />
                  )}
                </>
              )}
            </svg>

            {/* 3. Centered absolute div node inside the donut hole */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              pointerEvents: 'none',
              textAlign: 'center'
            }}>
              {hoveredInfo ? (
                <>
                  <span style={{ fontSize: '0.52rem', fontWeight: '800', color: hoveredInfo.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {hoveredInfo.title.split(' ')[0]}
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '900', color: '#fff', lineHeight: '1' }}>
                    {hoveredInfo.count}
                  </span>
                  <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                    ({hoveredInfo.percent}%)
                  </span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '1.25rem', fontWeight: '900', color: '#fff', lineHeight: '1' }}>
                    {remainingCount}
                  </span>
                  <span style={{ fontSize: '0.52rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>
                    ACTIVE
                  </span>
                </>
              )}
            </div>
          </div>

        </div>

        {/* Cognitive Runway Forecast Card */}
        <div className="glass-card cognitive-runway-card" style={{ padding: '1.25rem', borderRadius: '10px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="detail-label" style={{ fontSize: '0.7rem' }}>Cognitive Runway Forecast</span>
            <span className="pulse-warning-dot" style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: metricsForecast?.is_overloaded ? 'var(--color-ui)' : 'var(--stabilized-green)',
              boxShadow: metricsForecast?.is_overloaded ? '0 0 8px var(--color-ui)' : '0 0 8px var(--stabilized-green)',
              display: 'inline-block'
            }}></span>
          </div>
          
          <div className="forecast-content" style={{ marginTop: '0.5rem', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {metricsForecast?.cognitive_runway_string ? (
              <div 
                className={`runway-alert-banner ${metricsForecast.is_overloaded ? 'alert-pulse-critical' : 'alert-stable'}`}
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '6px',
                  background: metricsForecast.is_overloaded ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  border: metricsForecast.is_overloaded ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(16, 185, 129, 0.2)',
                  fontSize: '0.78rem',
                  color: metricsForecast.is_overloaded ? '#fca5a5' : '#a7f3d0',
                  lineHeight: '1.4'
                }}
              >
                {metricsForecast.cognitive_runway_string}
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', fontStyle: 'italic' }}>
                Runway Stable. Cognitive load monitored.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
