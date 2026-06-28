import React, { useState, useEffect } from 'react'

function CountdownHUD({ deadlineText }) {
  const [timeLeft, setTimeLeft] = useState('00:00:00');

  useEffect(() => {
    // Parse target date from deadlineText
    const parseDeadline = (text) => {
      const now = new Date();
      const target = new Date();
      const lower = text.toLowerCase();
      
      // Determine if tomorrow
      if (lower.includes('tomorrow')) {
        target.setDate(now.getDate() + 1);
      }
      
      // Default to 5 PM
      let hour = 17;
      let minute = 0;
      
      // Parse hour and minute patterns e.g. "5 PM", "5:30 PM", "9:00 AM"
      const timeMatch = lower.match(/(\d+)(?::(\d+))?\s*(am|pm)/i);
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10);
        const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
        const ampm = timeMatch[3].toLowerCase();
        
        if (ampm === 'pm' && h < 12) h += 12;
        if (ampm === 'am' && h === 12) h = 0;
        
        hour = h;
        minute = m;
      } else if (lower.includes('noon')) {
        hour = 12;
        minute = 0;
      } else if (lower.includes('tonight')) {
        hour = 23;
        minute = 59;
      }
      
      target.setHours(hour, minute, 0, 0);
      
      // If target time calculated is in the past, fallback to exactly 3 hours from now to keep the hud dramatic!
      if (target.getTime() <= now.getTime()) {
        return new Date(now.getTime() + 3 * 60 * 60 * 1000);
      }
      
      return target;
    };

    const targetDate = parseDeadline(deadlineText);

    const updateTimer = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeLeft('00:00:00');
        return;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      const pad = (n) => String(n).padStart(2, '0');
      setTimeLeft(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [deadlineText]);

  return (
    <span 
      className="countdown-hud" 
      style={{ 
        fontFamily: 'monospace', 
        color: '#ef4444', 
        fontWeight: 'bold', 
        marginLeft: '10px', 
        fontSize: '0.82rem',
        background: 'rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
        padding: '0.15rem 0.45rem',
        borderRadius: '4px',
        display: 'inline-block',
        whiteSpace: 'nowrap',
        boxShadow: '0 0 8px rgba(239, 68, 68, 0.15)'
      }}
    >
      [T-MINUS {timeLeft} UNTIL PROJECT CRASH]
    </span>
  );
}

export default function MissionPanel({ 
  todayMission, 
  checkedItems, 
  onToggleItem,
  isShieldsUp = false,
  setIsShieldsUp = () => {}
}) {
  if (!todayMission || todayMission.length === 0) return null;

  return (
    <div className="mission-panel glass-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 className="section-title" style={{ margin: 0 }}>Today's Rescue Plan</h3>
        <div className="shields-toggle-container">
          <label className="shields-switch">
            <input 
              type="checkbox" 
              checked={isShieldsUp} 
              onChange={(e) => setIsShieldsUp(e.target.checked)} 
            />
            <span className="shields-slider"></span>
          </label>
          <span className="shields-label">SHIELDS UP</span>
        </div>
      </div>
      <ul className="mission-list">
        {todayMission.map((item, index) => {
          const isChecked = checkedItems.includes(index);
          const isHighestPriority = index === 0;
          return (
            <li 
              key={index} 
              className={`mission-item hover-scale ${isChecked ? 'checked-fade-slide' : ''} staggered-cascade`}
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <input 
                type="checkbox" 
                id={`mission-item-${index}`}
                checked={isChecked}
                onChange={() => onToggleItem(index)}
              />
              <label 
                htmlFor={`mission-item-${index}`} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  flexWrap: 'wrap', 
                  width: '100%', 
                  cursor: 'pointer' 
                }}
              >
                <span style={{ flexGrow: 1 }}>{index + 1}. {item}</span>
                {isHighestPriority && !isChecked && <CountdownHUD deadlineText={item} />}
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
