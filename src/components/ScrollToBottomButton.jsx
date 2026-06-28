export default function ScrollToBottomButton({ visible, onClick }) {
  if (!visible) return null;

  return (
    <button
      type="button"
      className="scroll-to-bottom-btn"
      onClick={onClick}
      aria-label="Scroll to bottom"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 5v14M5 12l7 7 7-7" />
      </svg>
      New messages
    </button>
  );
}
