import { useRef, useEffect, useCallback } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
      <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

export default function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  disabled,
  isLoading,
}) {
  const textareaRef = useRef(null);
  const baseValueRef = useRef('');

  const handleTranscript = useCallback(
    (transcript, isFinal) => {
      if (isFinal) {
        onChange(baseValueRef.current ? `${baseValueRef.current} ${transcript}` : transcript);
        baseValueRef.current = '';
      } else {
        const prefix = baseValueRef.current;
        onChange(prefix ? `${prefix} ${transcript}` : transcript);
      }
    },
    [onChange]
  );

  const { isListening, supported, toggle, stop: stopListening } = useSpeechRecognition({
    onTranscript: handleTranscript,
  });

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading) onSend();
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      baseValueRef.current = value.trim();
      toggle();
    }
  };

  return (
    <footer className="chat-input-area">
      {isListening && (
        <div className="listening-banner">
          <span className="listening-pulse" />
          Listening… speak your question
        </div>
      )}

      <div className={`input-wrapper ${isListening ? 'listening' : ''}`}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a DSA or coding question…"
          disabled={disabled && !isLoading}
          rows={1}
        />

        <div className="input-actions">
          {supported && !isLoading && (
            <button
              type="button"
              className={`icon-btn mic-btn ${isListening ? 'active' : ''}`}
              onClick={handleMicClick}
              disabled={disabled}
              title={isListening ? 'Stop listening' : 'Voice input'}
              aria-label={isListening ? 'Stop listening' : 'Voice input'}
            >
              <MicIcon />
            </button>
          )}

          {isLoading ? (
            <button
              type="button"
              className="stop-btn"
              onClick={onStop}
              title="Stop generation"
              aria-label="Stop generation"
            >
              <StopIcon />
            </button>
          ) : (
            <button
              type="button"
              className="send-btn"
              onClick={onSend}
              disabled={disabled || !value.trim()}
              aria-label="Send message"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <p className="input-hint">
        Enter to send · Shift+Enter for new line
        {supported && ' · Mic for voice input'}
        {isLoading && ' · Stop to cancel'}
      </p>
    </footer>
  );
}
