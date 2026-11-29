import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import {
  BRAND_INFO,
  FOUNDATION_PILLARS,
  PLANNED_JOURNEY_STAGES,
} from '../data/navigation';

interface HomePageProps {
  readonly appName: string;
}

export function HomePage({ appName }: HomePageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <section
        id="overview"
        aria-labelledby="hero-heading"
        className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 px-6 py-12 text-white shadow-sm sm:px-12 sm:py-16"
      >
        <div className="max-w-3xl space-y-6">
          <StatusBadge
            label="Phase 0 · Foundation & Architecture"
            tone="emerald"
            className="border-emerald-300/30 bg-emerald-800/70 text-emerald-50"
          />

          <div className="space-y-3">
            <h1
              id="hero-heading"
              className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
            >
              {appName}
            </h1>
            <p className="text-xl font-medium text-emerald-100 sm:text-2xl">
              {BRAND_INFO.tagline}
            </p>
          </div>

          <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
            {BRAND_INFO.description}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#foundation"
              className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-950 shadow-xs transition-colors hover:bg-emerald-50"
            >
              Explore Foundation
            </a>
            <a
              href="#journey"
              className="inline-flex items-center rounded-xl border border-emerald-300/50 bg-emerald-900/40 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800/60"
            >
              View Planned Journey
            </a>
          </div>
        </div>
      </section>

      <section id="foundation" aria-labelledby="foundation-heading" className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2
            id="foundation-heading"
            className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Engineering Foundation
          </h2>
          <p className="text-base text-slate-600">
            Phase 0 establishes a secure, accessible, and testable baseline before
            introducing corporate wellness workflows in upcoming phases.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {FOUNDATION_PILLARS.map((pillar) => (
            <Card
              key={pillar.id}
              as="article"
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-950">{pillar.title}</h3>
                  <StatusBadge label={pillar.statusLabel} tone="emerald" />
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {pillar.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section id="journey" aria-labelledby="journey-heading" className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2
            id="journey-heading"
            className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Planned Programme Curation Journey
          </h2>
          <p className="text-base text-slate-600">
            The capabilities below outline the upcoming HR curation workflow. None of
            these business modules are active in Phase 0.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLANNED_JOURNEY_STAGES.map((stage) => (
            <li key={stage.id} className="flex">
              <Card as="article" className="flex w-full flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
                      {stage.step}
                    </span>
                    <StatusBadge label="Upcoming" tone="slate" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-950">
                    {stage.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {stage.summary}
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
