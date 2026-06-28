import React, { useState } from 'react'

export default function TaskCard({ task, onAddToSchedule }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Helper to map Eisenhower category to CSS classes and labels
  const getPriorityInfo = (category) => {
    switch (category) {
      case 'Urgent & Important':
        return { className: 'badge-ui', borderClass: 'border-ui', label: 'Urgent & Important' };
      case 'Important but Not Urgent':
        return { className: 'badge-inu', borderClass: 'border-inu', label: 'Important But Not Urgent' };
      case 'Urgent but Not Important':
        return { className: 'badge-uni', borderClass: 'border-uni', label: 'Urgent But Not Important' };
      default:
        return { className: 'badge-neither', borderClass: 'border-neither', label: 'Neither' };
    }
  };

  // Helper to map Risk label to CSS class
  const getRiskClass = (risk) => {
    switch (risk) {
      case 'High':
        return 'risk-high';
      case 'Medium':
        return 'risk-medium';
      default:
        return 'risk-low';
    }
  };

  const priority = getPriorityInfo(task.eisenhower_category);
  const riskClass = getRiskClass(task.deadline_risk);

  // Parse micro_step safely (handles both string array or raw single string)
  const getMicroStepsList = (microStepVal) => {
    if (!microStepVal) return [];
    if (Array.isArray(microStepVal)) return microStepVal;
    if (typeof microStepVal === 'string') {
      return microStepVal
        .split('\n')
        .map(step => step.replace(/^[-*•\d.]\s*/, '').trim())
        .filter(Boolean);
    }
    return [];
  };

  const microSteps = getMicroStepsList(task.micro_step);

  const handleCopyStepText = (text, index) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
      })
      .catch(err => console.error('Failed to copy step: ', err));
  };

  return (
    <div 
      className={`task-card glass-card hover-scale ${priority.borderClass}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/json', JSON.stringify(task));
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <div className="task-card-header">
        <h4 className="task-title">{task.task_name}</h4>
        <div className="badges-row">
          <span className={`badge ${priority.className}`}>
            {priority.label}
          </span>
          <span className={`risk-badge ${riskClass}`}>
            Risk: {task.deadline_risk}
          </span>
        </div>
      </div>

      <div className="task-details">
        <div className="time-row">
          <div className="time-box">
            <div className="detail-label">Implied Deadline</div>
            <div className="detail-value">{task.implied_deadline}</div>
          </div>
          
          {task.explicit_deadline && (
            <div className="time-box">
              <div className="detail-label">Stated Deadline</div>
              <div className="detail-value">{task.explicit_deadline}</div>
            </div>
          )}

          <div className="time-box workblock-box">
            <div>
              <div className="detail-label">Work Block</div>
              <div className="detail-value" title={task.suggested_time_block}>
                {task.suggested_time_block}
              </div>
            </div>
            
            <button 
              className="calendar-btn"
              onClick={() => onAddToSchedule(task)}
              title="Add task to Weekly Schedule"
              aria-label="Add task to Weekly Schedule"
            >
              📅
            </button>
          </div>
        </div>

        {/* Micro Steps Section with Tooltip Copy Handlers */}
        <div className="detail-item">
          <div className="detail-label">Immediate Next Actions</div>
          <div className="micro-steps-container">
            {microSteps.length > 0 ? (
              <ul className="micro-steps-list">
                {microSteps.map((stepText, idx) => (
                  <li key={idx} className="micro-step-item">
                    <span className="step-text">{stepText}</span>
                    <div className="copy-action-wrapper">
                      {copiedIndex === idx && <span className="tooltip-confirm">✓ Copied!</span>}
                      <button 
                        className="copy-item-btn" 
                        onClick={() => handleCopyStepText(stepText, idx)}
                        title="Copy action item text"
                        aria-label="Copy action item text"
                      >
                        📋
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="detail-value">{task.micro_step || 'No actions defined.'}</div>
            )}
          </div>
        </div>

        {task.recovery_step && (
          <div className="detail-item recovery-detail">
            <div className="detail-label">Rescue Containment Plan</div>
            <div className="detail-value">{task.recovery_step}</div>
          </div>
        )}
      </div>
    </div>
  );
}
