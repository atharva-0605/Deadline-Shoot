import React, { useState } from 'react'

export default function CommunicationBox({ actionText }) {
  const [copied, setCopied] = useState(false);
  const [toneValue, setToneValue] = useState(2); // 1: Extreme Desperation, 2: Corporate Diplomatic, 3: The Bluff

  if (!actionText) return null;

  // Tone Slider Urgency Translation Engine
  const getToneText = (text, position) => {
    if (!text) return '';
    
    // Position 1: Extreme Desperation
    if (position === 1) {
      return (
        "Subject: IMMEDIATE ASSISTANCE REQUIRED - TIMELINE EMERGENCY\n\n" +
        "Dear Recipient,\n\n" +
        "I am profoundly sorry, but a catastrophic system failure has occurred on my environment. " +
        "This bottleneck has completely halted my progress, leaving me in a state of absolute desperation. " +
        "I am working tirelessly to recover my files and salvage the commitments. " +
        "I humbly request a brief extension to stabilize this crisis. Thank you for your immense grace and understanding.\n\n" +
        "With deep apologies,\n[Sender]"
      );
    }
    
    // Position 3: The Bluff
    if (position === 3) {
      // Look for any timeline indicators in the text to incorporate dynamically
      let targetTime = "tomorrow morning";
      const matches = text.match(/(by\s+\w+\s+(morning|afternoon|evening|night|noon|\d+\s+am|\d+\s+pm))/i);
      if (matches && matches[0]) {
        targetTime = matches[0];
      }

      return (
        "Hi Team,\n\n" +
        "Just keeping you in the loop. We are currently scaling our core infrastructure; expect delivery slightly staggered " +
        `${targetTime}.\n\n` +
        "The background scripts are processing correctly. Let me know if you need any staging access in the interim.\n\n" +
        "Regards,\n[Sender]"
      );
    }
    
    // Position 2: Corporate Diplomatic (Balanced standard layout from model)
    return text;
  };

  const adjustedText = getToneText(actionText, toneValue);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(adjustedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const getToneLabel = (val) => {
    switch (val) {
      case 1:
        return "🚨 Extreme Desperation";
      case 3:
        return "🧠 The Bluff";
      default:
        return "👔 Corporate Diplomatic";
    }
  };

  return (
    <div className="communication-box glass-panel">
      <div className="comm-header-row" style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
        <h3 className="section-title" style={{ marginBottom: 0 }}>Proactive Communications</h3>
        
        {/* Tone Urgency Slider */}
        <div className="tone-slider-container" style={{ padding: '0.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="tone-label">Urgency & Tone:</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--accent-base)' }}>
              {getToneLabel(toneValue)}
            </span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="3" 
            step="1"
            value={toneValue} 
            onChange={(e) => setToneValue(parseInt(e.target.value, 10))}
            style={{
              width: '100%',
              accentColor: 'var(--accent-base)',
              cursor: 'pointer',
              height: '6px',
              borderRadius: '3px',
              background: 'rgba(255,255,255,0.1)'
            }}
            aria-label="Adjust Escalation Urgency & Tone Slider"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <span>Desperation</span>
            <span>Diplomatic</span>
            <span>The Bluff</span>
          </div>
        </div>
      </div>

      <div className="communication-content" style={{ marginTop: '1rem' }}>
        {adjustedText}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'flex-end' }}>
        {copied && <span className="copied-badge">✓ Copied!</span>}
        <button 
          className="btn-primary hover-scale" 
          onClick={handleCopy}
          aria-label="Copy communication text draft to clipboard"
        >
          {copied ? 'Copied!' : 'Copy Draft'}
        </button>
      </div>
    </div>
  );
}
