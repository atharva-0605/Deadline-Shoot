import React, { useState, useRef, useEffect } from 'react';

export default function PanicButton({ onSubmit, onStartInteraction, disabled }) {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [isFlashed, setIsFlashed] = useState(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const startHolding = (e) => {
    if (disabled) return;
    e.preventDefault();
    if (onStartInteraction) {
      onStartInteraction();
    }
    setIsHolding(true);
    setProgress(0);
    startTimeRef.current = Date.now();

    // Start interval to update progress smoothly
    const intervalTime = 40; // Update progress every 40ms
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / 2000) * 100, 100);
      setProgress(pct);

      if (elapsed >= 2000) {
        clearInterval(timerRef.current);
        triggerAction();
      }
    }, intervalTime);
  };

  const stopHolding = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsHolding(false);
    setProgress(0);
  };

  const triggerAction = () => {
    setIsFlashed(true);
    setTimeout(() => {
      setIsFlashed(false);
      onSubmit();
    }, 300); // 300ms flash feedback delay
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="panic-button-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className={`btn-panic-launch ${isHolding ? 'holding' : ''} ${isFlashed ? 'flash-active' : ''}`}
        onMouseDown={startHolding}
        onMouseUp={stopHolding}
        onMouseLeave={stopHolding}
        onTouchStart={startHolding}
        onTouchEnd={stopHolding}
        disabled={disabled}
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '0.85rem 3.5rem 0.85rem 2rem',
          fontSize: '1rem',
          fontWeight: '800',
          fontFamily: "'Outfit', sans-serif",
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '2px solid rgba(239, 68, 68, 0.5)',
          borderRadius: '50px',
          color: '#fff',
          boxShadow: isHolding
            ? '0 0 25px rgba(239, 68, 68, 0.6), inset 0 0 15px rgba(239, 68, 68, 0.4)'
            : '0 0 15px rgba(239, 68, 68, 0.2)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transform: isFlashed ? 'scale(0.95)' : isHolding ? 'scale(0.97)' : 'scale(1)',
          transition: isHolding 
            ? 'transform 0.3s ease-out, box-shadow 0.15s' 
            : 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.15s',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          userSelect: 'none',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      >
        <span>🚨</span>
        {isHolding ? 'HOLDING ARMED...' : 'HOLD TO INGEST CHAOS'}

        {/* SVG Progress Overlay Ring */}
        <svg
          width="44"
          height="44"
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%) rotate(-90deg)',
            pointerEvents: 'none'
          }}
        >
          <circle
            cx="22"
            cy="22"
            r={radius}
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="3"
            fill="transparent"
          />
          <circle
            cx="22"
            cy="22"
            r={radius}
            stroke="var(--risk-high)"
            strokeWidth="3"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={isHolding ? strokeDashoffset : circumference}
            style={{ transition: isHolding ? 'stroke-dashoffset 0.04s linear' : 'stroke-dashoffset 0.15s ease-out' }}
          />
        </svg>
      </button>

      <style>{`
        .btn-panic-launch.flash-active {
          background: #fff !important;
          color: #ef4444 !important;
          box-shadow: 0 0 60px #fff !important;
          transform: scale(0.95);
        }
        .btn-panic-launch.holding {
          transform: scale(0.97);
          border-color: #ef4444 !important;
        }
      `}</style>
    </div>
  );
}
