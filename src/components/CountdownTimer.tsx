import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface CountdownTimerProps {
  targetDateStr?: string;
  remainingSeats?: number;
  maxSeats?: number;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();
  if (Number.isNaN(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export function CountdownTimer({
  targetDateStr = '2026-12-19',
  remainingSeats,
  maxSeats,
}: CountdownTimerProps) {
  const { t } = useLanguage();
  const targetIso = `${targetDateStr}T08:00:00+07:00`;
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetIso));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetIso));
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  const blocks = [
    { value: timeLeft.days, label: t('Hari', 'Days') },
    { value: timeLeft.hours, label: t('Jam', 'Hours') },
    { value: timeLeft.minutes, label: t('Menit', 'Minutes') },
    { value: timeLeft.seconds, label: t('Detik', 'Seconds') },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100">
        <span className="text-xs font-semibold text-cyan-600">
          {t('Hitung Mundur Pembukaan', 'Countdown to Opening')}
        </span>
        <div className="flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums">
          <span>19 Dec 2026 · 08:00 WIB</span>
          {typeof remainingSeats === 'number' && typeof maxSeats === 'number' && (
            <>
              <span aria-hidden="true" className="text-slate-300">|</span>
              <span className="text-sky-700 font-semibold">
                {remainingSeats}/{maxSeats} {t('Kursi', 'Seats')}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {blocks.map((block) => (
          <div
            key={block.label}
            className="bg-slate-50 border border-slate-200/80 rounded-lg py-2.5 px-2 text-center"
          >
            <div className="font-mono text-2xl sm:text-[28px] font-semibold text-slate-900 tabular-nums leading-none">
              {String(block.value).padStart(2, '0')}
            </div>
            <div className="mt-1.5 text-[11px] font-medium text-slate-500">
              {block.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
