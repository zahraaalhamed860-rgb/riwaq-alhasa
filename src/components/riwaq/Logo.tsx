export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M8 26V14a8 8 0 0 1 16 0v12" fill="none" stroke="var(--sand)" strokeWidth="2.2" />
      <path d="M12 26V15a4 4 0 0 1 8 0v11" fill="none" stroke="var(--accent)" strokeWidth="2.2" />
    </svg>
  );
}
