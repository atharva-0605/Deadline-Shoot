import React, { useState, useRef } from 'react';
import PanicButton from './PanicButton';

export default function ChaosTerminal({
  text,
  setText,
  loading,
  micState,
  toggleListening,
  interimTranscript,
  onLoadSample,
  onSubmit, // (text, file)
  onStartInteraction,
  placeholderText = "Dump your unstructured tasks, reminders, schedules, or upload a whiteboard capture, project syllabus, or email thread..."
}) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [elasticBounce, setElasticBounce] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
      setElasticBounce(true);
      setTimeout(() => setElasticBounce(false), 500);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const validExtensions = ['pdf', 'txt', 'png', 'jpg', 'jpeg', 'doc', 'docx'];
    const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
    
    if (validExtensions.includes(fileExtension)) {
      setFile(selectedFile);
    } else {
      alert("Unsupported file format. Please attach a .pdf, .txt, .png, .jpg, .doc, or .docx file.");
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = () => {
    onSubmit(text, file);
  };

  return (
    <div 
      className={`chaos-terminal-container glass-panel floating-card ${dragActive ? 'drag-active' : ''} ${elasticBounce ? 'elastic-bounce' : ''}`}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      style={{
        padding: '1.5rem',
        borderRadius: '14px',
        border: dragActive ? '2px dashed var(--color-ui)' : '1px solid rgba(255,255,255,0.05)',
        background: dragActive ? 'rgba(239, 68, 68, 0.05)' : 'rgba(2, 6, 23, 0.4)',
        transition: 'all 0.3s ease',
        position: 'relative'
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf,.txt,.png,.jpg,.jpeg,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        style={{ display: 'none' }}
      />

      <div className="input-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="mic-controls-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            className={`mic-btn ${micState === 'Listening' ? 'listening' : ''}`}
            onClick={toggleListening}
            disabled={micState === 'Unsupported' || loading}
            style={{
              background: micState === 'Listening' ? 'var(--color-ui)' : 'rgba(255,255,255,0.05)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              cursor: (micState === 'Unsupported' || loading) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: micState === 'Listening' ? '0 0 10px var(--color-ui)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            {micState === 'Listening' ? '🎙️' : '🎤'}
          </button>
          <span className="mic-status-label" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Voice Input: <strong style={{ color: micState === 'Listening' ? 'var(--color-ui)' : '#fff' }}>{micState}</strong>
          </span>
        </div>

        <div className="char-counter" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {text.length} chars
        </div>
      </div>

      {/* Interim Speech Preview */}
      {interimTranscript && (
        <div 
          className="voice-transcript-preview" 
          style={{ 
            background: 'rgba(255,255,255,0.02)',
            padding: '0.5rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            marginBottom: '0.75rem',
            borderLeft: '2px solid var(--color-ui)',
            fontStyle: 'italic'
          }}
        >
          💬 <em>{interimTranscript}</em>
        </div>
      )}

      {/* File Dropzone Messaging Overlay when Dragging */}
      {dragActive && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(2, 6, 23, 0.8)',
          borderRadius: '12px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'var(--color-ui)',
          fontWeight: 'bold',
          pointerEvents: 'none',
          zIndex: 10
        }}>
          📥 Drop your whiteboard, syllabus, text or image file here...
        </div>
      )}

      <textarea
        className="modal-textarea"
        placeholder={placeholderText}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={loading}
        required
        style={{
          width: '100%',
          minHeight: '110px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '8px',
          padding: '0.75rem',
          color: '#fff',
          fontSize: '0.9rem',
          resize: 'vertical',
          fontFamily: 'inherit',
          marginBottom: '0.75rem',
          outline: 'none',
          transition: 'border-color 0.2s ease'
        }}
      />

      {/* Attached file pill overlay */}
      {file && (
        <div 
          className="attached-file-pill animate-fade-in" 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '50px',
            padding: '0.35rem 0.85rem',
            fontSize: '0.75rem',
            color: '#93c5fd',
            marginBottom: '0.75rem',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          <span>📄</span>
          <strong>{file.name}</strong>
          <span style={{ color: 'var(--text-muted)' }}>({(file.size / 1024).toFixed(1)} KB)</span>
          <button 
            type="button" 
            onClick={removeFile}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#93c5fd',
              cursor: 'pointer',
              marginLeft: '2px',
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center'
            }}
            title="Remove attachment"
          >
            ✕
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={triggerFileSelect}
            disabled={loading}
            style={{
              padding: '0.45rem 1rem',
              fontSize: '0.8rem',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.05)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s ease'
            }}
          >
            <span>📎</span> Attach File (.pdf, .txt, .png, .jpg, .doc, .docx)
          </button>

          {onLoadSample && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onLoadSample}
              disabled={loading}
              style={{
                padding: '0.45rem 1rem',
                fontSize: '0.8rem',
                borderRadius: '6px',
                background: 'rgba(255,255,255,0.05)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Load Sample
            </button>
          )}
        </div>
        
        {loading ? (
          <div className="spinner" style={{ margin: 0, width: '28px', height: '28px' }}></div>
        ) : (
          <PanicButton
            onSubmit={handleSubmit}
            onStartInteraction={onStartInteraction}
            disabled={(!text.trim() && !file) || loading}
          />
        )}
      </div>
    </div>
  );
}
