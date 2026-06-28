export default function ApiKeyBanner({ error }) {
  return (
    <div className="api-key-banner">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <div>
        <strong>API key required</strong>
        <p>{error}</p>
        <p className="banner-steps">
          1. Copy <code>.env.example</code> to <code>.env</code><br />
          2. Get a key from{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            Google AI Studio
          </a><br />
          3. Set <code>VITE_GEMINI_API_KEY</code> and restart the dev server
        </p>
      </div>
    </div>
  );
}
