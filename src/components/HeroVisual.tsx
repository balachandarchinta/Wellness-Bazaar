const PROGRAMME_DOMAINS = [
  {
    label: 'Preventative Care',
    tone: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  },
  { label: 'Mental Wellbeing', tone: 'bg-teal-50 text-teal-900 border-teal-200' },
  { label: 'Physical Vitality', tone: 'bg-slate-100 text-slate-800 border-slate-200' },
  { label: 'Budget Fit', tone: 'bg-amber-50 text-amber-900 border-amber-200' },
] as const;

/**
 * Lightweight, abstract visual composition representing workforce wellbeing,
 * people-centric benefits, and structured programme curation.
 * Uses native SVG + CSS without external image dependencies.
 */
export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-3xl border border-emerald-900/10 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 p-6 text-white shadow-lg sm:p-8"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-teal-300/15 blur-2xl" />

      <div className="relative space-y-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold tracking-wider text-emerald-200 uppercase">
            Programme Curation Canvas
          </span>
          <span className="rounded-full border border-emerald-300/30 bg-emerald-800/60 px-2.5 py-0.5 text-xs font-medium text-emerald-100">
            7-Stage Flow
          </span>
        </div>

        <svg
          viewBox="0 0 360 220"
          className="h-auto w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle architectural grid lines */}
          <path
            d="M20 110H340M180 18V202"
            stroke="rgba(167, 243, 208, 0.14)"
            strokeDasharray="4 6"
          />

          {/* Concentric wellbeing orbits */}
          <circle
            cx="180"
            cy="110"
            r="84"
            stroke="rgba(167, 243, 208, 0.22)"
            strokeWidth="1.25"
          />
          <circle
            cx="180"
            cy="110"
            r="56"
            stroke="rgba(167, 243, 208, 0.34)"
            strokeWidth="1.25"
          />
          <circle cx="180" cy="110" r="30" fill="rgba(6, 78, 59, 0.9)" />

          {/* Connecting alignment arcs between people, wellbeing, and benefits */}
          <path
            d="M84 68C118 68 134 90 154 102"
            stroke="rgba(167, 243, 208, 0.55)"
            strokeWidth="1.5"
          />
          <path
            d="M276 68C242 68 226 90 206 102"
            stroke="rgba(167, 243, 208, 0.55)"
            strokeWidth="1.5"
          />
          <path
            d="M84 152C118 152 134 130 154 118"
            stroke="rgba(167, 243, 208, 0.55)"
            strokeWidth="1.5"
          />
          <path
            d="M276 152C242 152 226 130 206 118"
            stroke="rgba(167, 243, 208, 0.55)"
            strokeWidth="1.5"
          />

          {/* Central Wellness Bazaar vitality motif */}
          <path
            d="M180 88c-9.5 5.4-15 13.7-15 23.2a15 15 0 0 0 30 0c0-9.5-5.5-17.8-15-23.2Z"
            fill="#A7F3D0"
          />
          <path
            d="M180 97v24M180 109l6.5-5M180 114l-6.5-5"
            stroke="#064E3B"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Satellite nodes representing people, needs, curation, and budget balance */}
          <g>
            <rect
              x="36"
              y="48"
              width="52"
              height="40"
              rx="12"
              fill="rgba(255, 255, 255, 0.1)"
              stroke="rgba(167, 243, 208, 0.4)"
            />
            <circle cx="62" cy="63" r="5" fill="#A7F3D0" />
            <path
              d="M52 78c1.8-4 5.2-6 10-6s8.2 2 10 6"
              stroke="#A7F3D0"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          <g>
            <rect
              x="272"
              y="48"
              width="52"
              height="40"
              rx="12"
              fill="rgba(255, 255, 255, 0.1)"
              stroke="rgba(167, 243, 208, 0.4)"
            />
            <path
              d="M286 73v-6M298 73V61M310 73v-9"
              stroke="#A7F3D0"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          <g>
            <rect
              x="36"
              y="132"
              width="52"
              height="40"
              rx="12"
              fill="rgba(255, 255, 255, 0.1)"
              stroke="rgba(167, 243, 208, 0.4)"
            />
            <path
              d="M52 152h20M62 142v20"
              stroke="#A7F3D0"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
          </g>

          <g>
            <rect
              x="272"
              y="132"
              width="52"
              height="40"
              rx="12"
              fill="rgba(255, 255, 255, 0.1)"
              stroke="rgba(167, 243, 208, 0.4)"
            />
            <path
              d="m288 153 6 6 14-14"
              stroke="#A7F3D0"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Subtle conversational wave cue along bottom arc */}
          <path
            d="M126 192h4m8-4v8m8-11v14m8-17v20m8-14v8m8-16v18m8-12v6m8-10v12m8-7v4"
            stroke="rgba(167, 243, 208, 0.7)"
            strokeWidth="2.25"
            strokeLinecap="round"
          />
        </svg>

        <div className="rounded-2xl border border-white/15 bg-white/95 p-4 text-slate-900">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            Curated around organisational priorities
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PROGRAMME_DOMAINS.map((domain) => (
              <span
                key={domain.label}
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${domain.tone}`}
              >
                {domain.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
