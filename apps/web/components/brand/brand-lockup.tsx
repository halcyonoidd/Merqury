export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <span
      role="img"
      aria-label="MERQURY"
      className="inline-flex items-center gap-3"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        className="size-9 shrink-0"
        fill="none"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="12"
          fill="var(--sidebar)"
          stroke="var(--border)"
        />
        <path
          d="M10.5 27V13L20 22.5 29.5 13V27"
          stroke="var(--primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="10.5" r="1.8" fill="var(--mint)" />
      </svg>
      {!compact && (
        <span className="text-[14px] font-semibold tracking-[0.17em] text-[var(--text-primary)]">
          MERQURY
        </span>
      )}
    </span>
  );
}
