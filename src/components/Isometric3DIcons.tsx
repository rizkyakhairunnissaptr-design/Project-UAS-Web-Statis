import { useState, type ReactNode } from 'react';

interface IsometricStageProps {
  children: (hovered: boolean) => ReactNode;
  sizeClass?: string;
}

function IsometricTiltStage({ children, sizeClass = 'w-16 h-16' }: IsometricStageProps) {
  const [tilt, setTilt] = useState({ rx: 14, ry: -18 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: 14 - ny * 22,
      ry: -18 + nx * 26,
    });
  };

  return (
    <div
      className={`relative ${sizeClass} select-none`}
      style={{ perspective: '1000px' }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 14, ry: -18 });
      }}
    >
      <div
        className="w-full h-full transition-transform duration-200 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {children(hovered)}
      </div>
    </div>
  );
}

export type PillarIconVariant = 'cloud-ai' | 'datacenter' | 'sustainability';

export function PillarIsometricIcon({ variant }: { variant: PillarIconVariant }) {
  return (
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl bg-sky-50/80 border border-sky-200/80">
      <IsometricTiltStage sizeClass="w-14 h-14">
        {(hovered) => {
          const z1 = hovered ? '4px' : '0px';
          const z2 = hovered ? '14px' : '8px';
          const z3 = hovered ? '24px' : '15px';

          return (
            <>
              {/* Base isometric plate */}
              <div
                className="absolute inset-1 rounded-lg bg-white border border-sky-200 shadow-[0_4px_10px_rgba(2,132,199,0.08)] transition-transform duration-200"
                style={{ transform: `translateZ(${z1})` }}
              />

              {/* Mid translucent cyan plane */}
              <div
                className="absolute inset-2 rounded-md bg-cyan-500/15 border border-cyan-400/50 transition-transform duration-200"
                style={{ transform: `translateZ(${z2})` }}
              />

              {/* Top extruded vector plane */}
              <div
                className="absolute inset-1.5 flex items-center justify-center rounded-md bg-white/95 border border-sky-300/80 shadow-sm transition-transform duration-200"
                style={{ transform: `translateZ(${z3})` }}
              >
                {variant === 'cloud-ai' && (
                  <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
                    <path
                      d="M18 5L29 11.2V23.8L18 30L7 23.8V11.2L18 5Z"
                      stroke="#0284C7"
                      strokeWidth="1.75"
                      fill="#F0F9FF"
                    />
                    <path
                      d="M7 11.2L18 17.5L29 11.2M18 17.5V30"
                      stroke="#06B6D4"
                      strokeWidth="1.5"
                    />
                    <circle cx="18" cy="17.5" r="2.5" fill="#0284C7" />
                  </svg>
                )}
                {variant === 'datacenter' && (
                  <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
                    <rect
                      x="6"
                      y="7"
                      width="24"
                      height="6"
                      rx="1.5"
                      fill="#E0F2FE"
                      stroke="#0284C7"
                      strokeWidth="1.6"
                    />
                    <rect
                      x="6"
                      y="15.5"
                      width="24"
                      height="6"
                      rx="1.5"
                      fill="#FFFFFF"
                      stroke="#06B6D4"
                      strokeWidth="1.6"
                    />
                    <rect
                      x="6"
                      y="24"
                      width="24"
                      height="6"
                      rx="1.5"
                      fill="#E0F2FE"
                      stroke="#0284C7"
                      strokeWidth="1.6"
                    />
                    <circle cx="10.5" cy="10" r="1.2" fill="#06B6D4" />
                    <circle cx="10.5" cy="18.5" r="1.2" fill="#0284C7" />
                    <circle cx="10.5" cy="27" r="1.2" fill="#06B6D4" />
                  </svg>
                )}
                {variant === 'sustainability' && (
                  <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
                    <path
                      d="M18 5L28 9.2V17.4C28 23.6 23.7 28.9 18 31C12.3 28.9 8 23.6 8 17.4V9.2L18 5Z"
                      fill="#F0F9FF"
                      stroke="#0284C7"
                      strokeWidth="1.75"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13 18.2L16.5 21.7L23.5 14.5"
                      stroke="#0891B2"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
            </>
          );
        }}
      </IsometricTiltStage>
    </div>
  );
}

export function ExhibitionEcosystem3D() {
  const [tilt, setTilt] = useState({ rx: 16, ry: -14 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: 16 - ny * 18,
      ry: -14 + nx * 22,
    });
  };

  return (
    <div
      className="relative w-full h-56 sm:h-64 rounded-xl bg-sky-50/60 border border-sky-200/80 overflow-hidden flex items-center justify-center p-4 select-none"
      style={{ perspective: '1000px' }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 16, ry: -14 });
      }}
      aria-label="3D Exhibition Ecosystem Interconnection Module"
    >
      <div
        className="absolute inset-0 bg-arch-grid-subtle opacity-80 pointer-events-none"
        aria-hidden="true"
      />

      <div
        className="relative w-56 h-40 transition-transform duration-200 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Base Floorplane */}
        <div
          className="absolute inset-0 rounded-xl bg-white border border-slate-200 shadow-sm transition-transform duration-200"
          style={{ transform: `translateZ(${hovered ? '2px' : '0px'})` }}
        />

        {/* Interconnect Bus Grid Plane */}
        <div
          className="absolute inset-2.5 rounded-lg bg-cyan-50/70 border border-cyan-300/60 transition-transform duration-200 flex items-center justify-center"
          style={{ transform: `translateZ(${hovered ? '16px' : '9px'})` }}
        >
          <svg viewBox="0 0 200 120" className="w-full h-full opacity-75" fill="none" aria-hidden="true">
            <path d="M28 60H172M100 20V100" stroke="#06B6D4" strokeWidth="1.25" strokeDasharray="4 4" />
            <rect x="18" y="42" width="52" height="36" rx="4" stroke="#0284C7" strokeWidth="1.25" fill="#F0F9FF" />
            <rect x="130" y="20" width="52" height="32" rx="4" stroke="#06B6D4" strokeWidth="1.25" fill="#FFFFFF" />
            <rect x="130" y="68" width="52" height="32" rx="4" stroke="#0284C7" strokeWidth="1.25" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Elevated Modular Hub Cards */}
        <div
          className="absolute left-4 top-8 w-20 rounded-lg bg-white border border-sky-300 px-2.5 py-2 shadow-sm transition-transform duration-200"
          style={{ transform: `translateZ(${hovered ? '32px' : '18px'})` }}
        >
          <p className="font-mono text-[10px] font-semibold text-cyan-600">PLENARY</p>
          <p className="text-xs font-bold text-slate-900 mt-0.5">Main Stage</p>
        </div>

        <div
          className="absolute right-4 top-4 w-24 rounded-lg bg-sky-600 text-white border border-sky-500 px-2.5 py-2 shadow-sm transition-transform duration-200"
          style={{ transform: `translateZ(${hovered ? '40px' : '22px'})` }}
        >
          <p className="font-mono text-[10px] text-cyan-100 tabular-nums">A01–E04</p>
          <p className="text-xs font-bold mt-0.5 tabular-nums">20 Exhibitor</p>
        </div>

        <div
          className="absolute right-4 bottom-4 w-24 rounded-lg bg-white border border-cyan-300 px-2.5 py-2 shadow-sm transition-transform duration-200"
          style={{ transform: `translateZ(${hovered ? '28px' : '16px'})` }}
        >
          <p className="font-mono text-[10px] font-semibold text-sky-700 tabular-nums">DELEGATES</p>
          <p className="text-xs font-bold text-slate-900 mt-0.5 tabular-nums">500+ Seats</p>
        </div>
      </div>
    </div>
  );
}
