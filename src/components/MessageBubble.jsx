import { useState } from 'react';
import MarkdownContent from './MarkdownContent';

function ActionButton({ onClick, title, children, className = '' }) {
  return (
    <button
      type="button"
      className={`message-action-btn ${className}`}
      onClick={onClick}
      title={title}
      aria-label={title}
    >
      {children}
    </button>
  );
}

function CopyMessageButton({ content }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <ActionButton onClick={handleCopy} title="Copy message">
      {copied ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
        </svg>
      )}
    </ActionButton>
  );
}

export default function MessageBubble({
  message,
  isStreaming,
  isLoading,
  onEdit,
  onRegenerate,
}) {
  const isUser = message.role === 'user';
  const canEdit = isUser && message.id !== 'welcome' && !isLoading;
  const canRegenerate =
    !isUser &&
    message.id !== 'welcome' &&
    message.content &&
    !isStreaming &&
    !isLoading &&
    !message.isError;

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className={`avatar ${isUser ? 'user-avatar' : 'bot-avatar'}`}>
        {isUser ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a4 4 0 014 4v1h2a2 2 0 012 2v10a2 2 0 01-2 2H8a2 2 0 01-2-2V9a2 2 0 012-2h2V6a4 4 0 014-4z" />
            <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none" />
            <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none" />
          </svg>
        )}
      </div>

      <div className="message-content">
        <div className="message-meta">
          <span className="message-sender">{isUser ? 'You' : 'DSA Assistant'}</span>
          <div className="message-actions">
            {canEdit && (
              <ActionButton onClick={() => onEdit(message.id)} title="Edit & resend">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </ActionButton>
            )}
            {canRegenerate && (
              <ActionButton onClick={() => onRegenerate(message.id)} title="Regenerate response">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 4v6h6M23 20v-6h-6" />
                  <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
                </svg>
              </ActionButton>
            )}
            {!isUser && message.content && !message.isError && (
              <CopyMessageButton content={message.content} />
            )}
          </div>
        </div>

        <div
          className={`bubble ${isUser ? 'user-bubble' : 'assistant-bubble'} ${message.isError ? 'error-bubble' : ''} ${message.isStopped ? 'stopped-bubble' : ''}`}
        >
          {isUser ? (
            <p>{message.content}</p>
          ) : message.content ? (
            <MarkdownContent content={message.content} isStreaming={isStreaming} />
          ) : (
            <span className="typing-indicator">
              <span /><span /><span />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
