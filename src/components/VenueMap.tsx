import { useState } from 'react';
import { Building2, Car, ExternalLink, MapPin, Train } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const JICC_NAME = 'Jakarta International Convention Center (JICC)';
const JICC_ADDRESS =
  'Jl. Gatot Subroto, RT.1/RW.3, Gelora, Kecamatan Tanah Abang, Kota Jakarta Pusat, Daerah Khusus Ibukota Jakarta 10270';
const JICC_MAPS_QUERY = encodeURIComponent(`${JICC_NAME}, ${JICC_ADDRESS}`);
const JICC_EMBED_URL = `https://maps.google.com/maps?q=${JICC_MAPS_QUERY}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
const JICC_MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${JICC_MAPS_QUERY}`;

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
            {JICC_NAME} · {JICC_ADDRESS}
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
            <div className="lg:col-span-8 bg-white rounded-lg p-3 border border-slate-200 overflow-hidden flex flex-col gap-2.5">
              <div className="relative w-full h-[320px] sm:h-[380px] lg:h-full lg:min-h-[380px] rounded overflow-hidden bg-slate-100">
                <iframe
                  title={`${JICC_NAME} — Google Maps`}
                  src={JICC_EMBED_URL}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <div className="flex items-center justify-between gap-3 px-1 pt-0.5 text-xs text-slate-500">
                <span className="truncate">{JICC_NAME}</span>
                <a
                  href={JICC_MAPS_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-sky-600 hover:text-sky-700 shrink-0"
                >
                  {t('Buka di Google Maps', 'Open in Google Maps')}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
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
                      {JICC_NAME}, {JICC_ADDRESS}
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
              <text x="204" y="160" textAnchor="middle" fill="#475569" fontSize="11.5">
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
                  <rect width="384" height="22" rx="4" fill="#FFFFFF" stroke="#BAE6FD" />
                  <text
                    x="12"
                    y="15"
                    fill="#0F172A"
                    fontSize="10.5"
                    fontFamily="DM Sans, sans-serif"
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
              <text
                x="155"
                y="300"
                textAnchor="middle"
                fill="#0284C7"
                fontSize="12.5"
                fontWeight="700"
              >
                REGISTRATION FOYER
              </text>
              <text
                x="430"
                y="300"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="12.5"
                fontWeight="600"
              >
                EXECUTIVE NETWORKING &amp; COFFEE LOUNGE
              </text>
              <text
                x="710"
                y="300"
                textAnchor="middle"
                fill="#0891B2"
                fontSize="12.5"
                fontWeight="700"
              >
                VIP &amp; SPEAKER LOUNGE
              </text>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}