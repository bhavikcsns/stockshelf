export default function Logo() {
  return (
    <span className="logo">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="7" fill="var(--basil)" />
        <path d="M6 18h16M6 22h16" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <rect x="8" y="8" width="5" height="10" rx="1.2" fill="#fff" />
        <rect x="15" y="11" width="5" height="7" rx="1.2" fill="var(--turmeric)" />
      </svg>
      <span className="logo-word">StockShelf</span>
    </span>
  );
}
