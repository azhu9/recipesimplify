export default function LockIcon({ unlocked = false, className = 'size-5' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="9" width="12" height="8" rx="2" stroke="currentColor" strokeWidth="1.6" />
      {unlocked ? (
        <path d="M6.5 9V6.5a3.5 3.5 0 0 1 6.5-1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <path d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      )}
      <circle cx="10" cy="13" r="1.15" fill="currentColor" />
    </svg>
  )
}
