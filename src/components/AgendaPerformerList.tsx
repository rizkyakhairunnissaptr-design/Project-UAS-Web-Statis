import { SafeImage } from './SafeImage';
import type { AgendaPerformer } from '../types/cloudx';

interface AgendaPerformerListProps {
  performers: AgendaPerformer[];
  fallbackLabel?: string;
  mode?: 'compact' | 'detailed';
  maxCompact?: number;
}

export function AgendaPerformerList({
  performers,
  fallbackLabel = 'CLOUDX Event Committee',
  mode = 'compact',
  maxCompact = 3,
}: AgendaPerformerListProps) {
  if (!performers || performers.length === 0) {
    return (
      <div className="text-xs sm:text-sm font-medium text-slate-800">
        {fallbackLabel}
      </div>
    );
  }

  if (mode === 'detailed') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {performers.map((p) => (
          <div
            key={p.id}
            className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3.5"
          >
            <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-200 bg-white">
              <SafeImage
                src={p.photo_url}
                alt={p.name}
                fallbackTitle={p.name}
                variant="portrait"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-cyan-700">
                {p.role || 'Pengisi Acara'}
              </p>
              <h4 className="font-display text-sm font-bold text-slate-900 leading-snug mt-0.5">
                {p.name}
              </h4>
              {p.title && (
                <p className="text-xs text-slate-600 leading-snug mt-0.5">{p.title}</p>
              )}
              {p.organization && (
                <p className="text-xs font-medium text-slate-700 mt-0.5">
                  {p.organization}
                </p>
              )}
              {p.bio && (
                <p className="text-xs text-slate-600 leading-relaxed mt-2 pt-2 border-t border-slate-200/80">
                  {p.bio}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const visible = performers.slice(0, maxCompact);
  const remaining = performers.length - visible.length;

  return (
    <div className="space-y-2.5">
      {visible.map((p) => (
        <div key={p.id} className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-md overflow-hidden shrink-0 border border-slate-200 bg-slate-50 mt-0.5">
            <SafeImage
              src={p.photo_url}
              alt={p.name}
              fallbackTitle={p.name}
              variant="portrait"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-[13px] font-semibold text-slate-900 leading-snug truncate">
              {p.name}
            </p>
            <p className="text-[11px] text-slate-500 leading-snug truncate">
              <span className="font-medium text-sky-700">{p.role}</span>
              {p.organization ? ` · ${p.organization}` : ''}
            </p>
          </div>
        </div>
      ))}
      {remaining > 0 && (
        <p className="text-[11px] font-semibold text-sky-600 pl-11">
          +{remaining} pengisi acara lainnya
        </p>
      )}
    </div>
  );
}
