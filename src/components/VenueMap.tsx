import { useState } from 'react';
import { MapPin, Train, Car, Building2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function VenueMap() {
  const { t } = useLanguage();
  const [view, setView] = useState<'location' | 'floorplan'>('location');

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            {t('Peta Lokasi & Denah Venue JICC', 'JICC Location & Venue Floorplan')}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Jakarta International Convention Center · Jl. Gatot Subroto, Senayan, Jakarta Pusat
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setView('location')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              view === 'location'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('Peta Akses Jakarta', 'Jakarta Access Map')}
          </button>
          <button
            type="button"
            onClick={() => setView('floorplan')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              view === 'floorplan'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('Denah Hall CLOUDX', 'CLOUDX Hall Layout')}
          </button>
        </div>
      </div>

      <div className="p-6 bg-slate-50/70">
        {view === 'location' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 bg-white rounded-lg p-3 border border-slate-200 overflow-hidden">
              <svg
                viewBox="0 0 760 400"
                className="w-full h-auto block rounded"
                role="img"
                aria-label="Schematic access map of Jakarta International Convention Center Senayan"
              >
                <defs>
                  <pattern id="mapGridLight" width="38" height="38" patternUnits="userSpaceOnUse">
                    <path
                      d="M 38 0 L 0 0 0 38"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="760" height="400" fill="#F8FAFC" />
                <rect width="760" height="400" fill="url(#mapGridLight)" />

                {/* Major Arterials */}
                <path
                  d="M 0 95 L 760 145"
                  stroke="#BAE6FD"
                  strokeWidth="14"
                />
                <path
                  d="M 0 95 L 760 145"
                  stroke="#0284C7"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                  strokeOpacity="0.6"
                />
                <text x="48" y="80" fill="#475569" fontSize="11" fontFamily="DM Sans, sans-serif">
                  Jl. Jenderal Gatot Subroto (Tol Dalam Kota)
                </text>

                <path
                  d="M 590 0 L 535 400"
                  stroke="#BAE6FD"
                  strokeWidth="14"
                />
                <text
                  x="602"
                  y="240"
                  fill="#475569"
                  fontSize="11"
                  fontFamily="DM Sans, sans-serif"
                >
                  Jl. Jend. Sudirman
                </text>

                <path
                  d="M 180 112 L 155 400"
                  stroke="#CBD5E1"
                  strokeWidth="8"
                />
                <text x="24" y="290" fill="#64748B" fontSize="11" fontFamily="DM Sans, sans-serif">
                  Jl. Gerbang Pemuda
                </text>

                {/* Gelora Bung Karno Complex Zone */}
                <rect
                  x="210"
                  y="145"
                  width="305"
                  height="215"
                  rx="12"
                  fill="#F0F9FF"
                  stroke="#BAE6FD"
                  strokeWidth="1.5"
                />
                <text
                  x="228"
                  y="344"
                  fill="#475569"
                  fontSize="11"
                  fontFamily="DM Sans, sans-serif"
                >
                  Kawasan Gelora Bung Karno (Senayan)
                </text>

                {/* JICC Building Highlight */}
                <rect
                  x="236"
                  y="168"
                  width="172"
                  height="96"
                  rx="8"
                  fill="#0284C7"
                  stroke="#0369A1"
                  strokeWidth="2"
                />
                <text
                  x="322"
                  y="209"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  JICC — CLOUDX 2026
                </text>
                <text
                  x="322"
                  y="229"
                  textAnchor="middle"
                  fill="#E0F2FE"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  Plenary &amp; Exhibition Hall
                </text>

                {/* Gate 10 Marker */}
                <circle cx="290" cy="145" r="5" fill="#06B6D4" />
                <text x="302" y="140" fill="#0F172A" fontSize="10.5" fontWeight="600">
                  Gate 10 Access
                </text>

                {/* MRT Istora Mandiri Marker */}
                <rect
                  x="558"
                  y="175"
                  width="154"
                  height="42"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#06B6D4"
                  strokeWidth="1.5"
                />
                <text
                  x="572"
                  y="194"
                  fill="#0891B2"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  MRT Istora Mandiri
                </text>
                <text x="572" y="209" fill="#475569" fontSize="10">
                  8 min walk · 650 m
                </text>

                {/* TransJakarta Marker */}
                <rect
                  x="430"
                  y="62"
                  width="160"
                  height="40"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#38BDF8"
                  strokeWidth="1.25"
                />
                <text x="444" y="80" fill="#0284C7" fontSize="10.5" fontWeight="700">
                  Halte Semanggi / Senayan
                </text>
                <text x="444" y="94" fill="#475569" fontSize="10">
                  TransJakarta Corridor 1 &amp; 9
                </text>

                {/* Coordinates stamp */}
                <text
                  x="24"
                  y="382"
                  fill="#64748B"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  6.2146° S, 106.8074° E · Jakarta Pusat
                </text>
              </svg>
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between gap-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-sky-600 mt-1 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {t('Alamat Utama', 'Primary Address')}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      Jakarta International Convention Center (JICC), Jl. Gatot Subroto, Gelora,
                      Tanah Abang, Jakarta Pusat 10270
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                  <Train className="w-4 h-4 text-sky-600 mt-1 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {t('Transportasi Publik', 'Public Transit')}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      {t(
                        'Stasiun MRT Istora Mandiri (650 m) dan Halte TransJakarta Senayan JCC.',
                        'MRT Istora Mandiri Station (650 m) and TransJakarta Senayan JCC stop.'
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-3 border-t border-slate-100">
                  <Car className="w-4 h-4 text-sky-600 mt-1 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {t('Akses Parkir & Drop-Off', 'Parking & Drop-Off')}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      {t(
                        'Masuk melalui Pintu 10 GBK atau jalur langsung Jl. Gatot Subroto menuju Lobi Utama JICC.',
                        'Enter via GBK Gate 10 or direct drop-off from Jl. Gatot Subroto to JICC Main Lobby.'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-sky-50 border border-sky-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                  <Building2 className="w-4 h-4 text-cyan-600" strokeWidth={1.75} />
                  {t('Aksesibilitas Delegasi', 'Delegate Accessibility')}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                  {t(
                    'Meja registrasi dibuka mulai pukul 08.00 WIB di Main Foyer. Pastikan membawa bukti registrasi digital CLOUDX 2026.',
                    'Registration desks open at 08:00 WIB in the Main Foyer. Present your digital CLOUDX 2026 confirmation pass.'
                  )}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <svg
              viewBox="0 0 860 360"
              className="w-full h-auto block rounded"
              role="img"
              aria-label="CLOUDX 2026 JICC Plenary Hall and Exhibition Floorplan"
            >
              <rect width="860" height="360" fill="#F8FAFC" />
              {/* Main Plenary Auditorium */}
              <rect
                x="24"
                y="24"
                width="360"
                height="210"
                rx="8"
                fill="#FFFFFF"
                stroke="#0284C7"
                strokeWidth="1.5"
              />
              <rect x="64" y="42" width="280" height="28" rx="4" fill="#0284C7" />
              <text
                x="204"
                y="60"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11.5"
                fontWeight="700"
              >
                MAIN KEYNOTE STAGE
              </text>
              <text
                x="204"
                y="138"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="15"
                fontWeight="700"
              >
                PLENARY CONFERENCE HALL
              </text>
              <text
                x="204"
                y="160"
                textAnchor="middle"
                fill="#475569"
                fontSize="11.5"
              >
                500 Delegate Seating · Keynote &amp; Panel Sessions
              </text>

              {/* Exhibition Zone */}
              <rect
                x="412"
                y="24"
                width="424"
                height="210"
                rx="8"
                fill="#F0F9FF"
                stroke="#06B6D4"
                strokeWidth="1.5"
              />
              <text
                x="624"
                y="54"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="14"
                fontWeight="700"
              >
                INDUSTRY EXHIBITION HALL (20 BOOTHS)
              </text>

              {/* 5 Booth Rows A-E */}
              {[
                'A01-A04 · Data Center',
                'B01-B04 · Cloud Providers',
                'C01-C04 · Cybersecurity',
                'D01-D04 · Network Infra',
                'E01-E04 · Tech Solutions',
              ].map((zone, i) => (
                <g key={zone} transform={`translate(432, ${72 + i * 30})`}>
                  <rect
                    width="384"
                    height="22"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#BAE6FD"
                  />
                  <text
                    x="12"
                    y="15"
                    fill="#0F172A"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {zone}
                  </text>
                </g>
              ))}

              {/* Bottom Foyer & Registration */}
              <rect
                x="24"
                y="256"
                width="812"
                height="80"
                rx="8"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
              <text x="155" y="300" textAnchor="middle" fill="#0284C7" fontSize="12.5" fontWeight="700">
                REGISTRATION FOYER
              </text>
              <text x="430" y="300" textAnchor="middle" fill="#0F172A" fontSize="12.5" fontWeight="600">
                EXECUTIVE NETWORKING &amp; COFFEE LOUNGE
              </text>
              <text x="710" y="300" textAnchor="middle" fill="#0891B2" fontSize="12.5" fontWeight="700">
                VIP &amp; SPEAKER LOUNGE
              </text>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
