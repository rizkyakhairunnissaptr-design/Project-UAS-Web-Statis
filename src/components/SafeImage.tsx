import { useState } from 'react';
import { Server } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  variant?: 'portrait' | 'wide' | 'logo';
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(Dr\.|Ir\.|Prof\.|M\.Sc\.|MBA|Ph\.D\.|CISSP|M\.Eng\.)\b/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
  variant = 'wide',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (variant === 'portrait') {
      const initials = getInitials(fallbackTitle || alt);
      return (
        <div
          className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50/70 text-slate-900 select-none ${className}`}
          role="img"
          aria-label={alt}
        >
          <div className="w-16 h-16 rounded-full border border-sky-200 bg-white flex items-center justify-center font-display text-xl font-bold tracking-tight text-sky-700 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            {initials}
          </div>
          {fallbackSubtitle && (
            <span className="mt-2.5 px-4 text-center text-xs text-slate-500 line-clamp-1">
              {fallbackSubtitle}
            </span>
          )}
        </div>
      );
    }

    if (variant === 'logo') {
      const initials = getInitials(fallbackTitle || alt);
      return (
        <div
          className={`flex items-center justify-center bg-sky-50 border border-sky-200 text-sky-700 font-display font-bold text-sm tracking-tight select-none ${className}`}
          role="img"
          aria-label={alt}
        >
          {initials}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-50 bg-arch-grid text-slate-700 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Server className="w-8 h-8 text-sky-600 mb-2" strokeWidth={1.5} aria-hidden="true" />
        <span className="text-sm font-semibold text-slate-900">{fallbackTitle || 'CLOUDX 2026'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
