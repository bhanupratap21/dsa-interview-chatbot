export default function ChatHeader({ onClear, messageCount }) {
  return (
    <header className="chat-header">
      <div className="header-brand">
        <div className="logo">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <div>
          <h1>DSA Interview Chatbot</h1>
          <p>Algorithms · System Design · Interview Prep</p>
        </div>
      </div>
      <div className="header-actions">
        <span className="status-badge">
          <span className="status-dot" />
          Online
        </span>
        <button
          className="clear-btn"
          onClick={onClear}
          disabled={messageCount <= 1}
          title="Clear conversation"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
          </svg>
          Clear chat
        </button>
      </div>
    </header>
  );
}
