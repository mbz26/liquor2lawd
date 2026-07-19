export default function Seal({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Liquor2Lawd seal"
    >
      <circle cx="50" cy="50" r="47" fill="none" stroke="var(--gold)" strokeWidth="3" />
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--gold)" strokeWidth="1" />
      {/* crossed keys */}
      <g stroke="var(--gold)" strokeWidth="4" strokeLinecap="round">
        <line x1="28" y1="28" x2="72" y2="72" />
        <line x1="72" y1="28" x2="28" y2="72" />
      </g>
      <circle cx="28" cy="28" r="6" fill="none" stroke="var(--gold)" strokeWidth="3" />
      <circle cx="72" cy="28" r="6" fill="none" stroke="var(--gold)" strokeWidth="3" />
      {/* chalice */}
      <g fill="var(--gold)">
        <path d="M38 46 h24 a12 12 0 0 1 -24 0 z" />
        <rect x="48" y="58" width="4" height="12" />
        <rect x="42" y="70" width="16" height="4" rx="2" />
      </g>
    </svg>
  )
}
