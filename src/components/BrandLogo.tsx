interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
}

export function BrandLogo({ variant = 'dark', compact = false }: BrandLogoProps) {
  const primaryText = variant === 'light' ? 'text-white' : 'text-slate-900';
  const yearText = variant === 'light' ? 'text-cyan-400' : 'text-cyan-600';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="7"
          fill={variant === 'light' ? '#0F172A' : '#F0F9FF'}
          stroke={variant === 'light' ? '#06B6D4' : '#BAE6FD'}
          strokeWidth="1.5"
        />
        <path
          d="M10 14L18 9.5L26 14V22L18 26.5L10 22V14Z"
          stroke="#0284C7"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 14.2L21.8 21.8M21.8 14.2L14.2 21.8"
          stroke="#06B6D4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="9.5" r="1.75" fill="#0284C7" />
        <circle cx="18" cy="26.5" r="1.75" fill="#06B6D4" />
      </svg>
      <span className={`font-display text-lg font-extrabold tracking-tight ${primaryText}`}>
        CLOUD<span className="text-sky-600">X</span>{' '}
        <span className={yearText}>2026</span>
      </span>
    </span>
  );
}
