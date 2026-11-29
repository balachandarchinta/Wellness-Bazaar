import { Card } from '../components/Card';
import { HeroVisual } from '../components/HeroVisual';
import { ArrowRightIcon, JourneyStepIcon, ValueThemeIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { BRAND_INFO, JOURNEY_STEPS, VALUE_PROPOSITIONS } from '../data/navigation';
import { cn } from '../utils/classNames';

interface HomePageProps {
  readonly appName: string;
  readonly onStartCurating: () => void;
}

export function HomePage({ appName, onStartCurating }: HomePageProps) {
  return (
    <div className="pb-16 sm:pb-24">
      {/* Hero Section */}
      <section
        id="hero"
        aria-labelledby="hero-heading"
        className="border-b border-slate-200/80 bg-gradient-to-b from-white via-emerald-50/35 to-slate-50"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <StatusBadge label={BRAND_INFO.eyebrow} tone="emerald" />

            <div className="space-y-4">
              <p className="text-sm font-semibold tracking-wide text-emerald-800 uppercase">
                {appName}
              </p>
              <h1
                id="hero-heading"
                className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:leading-[1.1]"
              >
                {BRAND_INFO.headline}
              </h1>
              <p className="text-lg font-medium text-slate-800 sm:text-xl">
                {BRAND_INFO.tagline}
              </p>
              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {BRAND_INFO.supportingCopy}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStartCurating}
                aria-describedby="start-curating-hint"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 sm:text-base"
              >
                <span>Start Curating</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <a
                href="#how-it-works"
                className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-950 sm:text-base"
              >
                Explore How It Works
              </a>
            </div>

            <p id="start-curating-hint" className="text-xs text-slate-600">
              Built for HR leaders, corporate benefits managers and wellbeing
              decision-makers.
            </p>
          </div>

          <div className="lg:col-span-5">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8"
      >
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            How It Works
          </p>
          <h2
            id="how-it-works-heading"
            className="text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl"
          >
            From conversation to a tailored wellness proposal
          </h2>
          <p className="text-base leading-relaxed text-slate-600">
            Wellness Bazaar is designed around a structured seven-step curation journey so
            HR teams can move confidently from initial goals to a reviewable programme
            quote.
          </p>
        </div>

        {/* Decorative Visual Journey Ribbon (semantic list follows immediately below) */}
        <div
          aria-hidden="true"
          className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs"
        >
          <ol className="flex min-w-max items-center justify-between gap-2 text-xs font-semibold text-slate-700 sm:text-sm">
            {JOURNEY_STEPS.map((item, index) => (
              <li key={item.id} className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-950">
                  <span className="text-emerald-700">
                    {String(item.step).padStart(2, '0')}
                  </span>
                  <span>{item.title}</span>
                </span>
                {index < JOURNEY_STEPS.length - 1 && (
                  <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400" />
                )}
              </li>
            ))}
          </ol>
        </div>

        {/* Balanced 7-Step Grid (4 across on row 1, 3 across on row 2 at desktop) */}
        <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {JOURNEY_STEPS.map((item, index) => {
            const isSecondRowDesktop = index >= 4;
            const isLastTablet = index === JOURNEY_STEPS.length - 1;

            return (
              <li
                key={item.id}
                className={cn(
                  'flex',
                  isSecondRowDesktop ? 'lg:col-span-4' : 'lg:col-span-3',
                  isLastTablet && 'sm:col-span-2',
                )}
              >
                <Card
                  as="article"
                  className="flex w-full flex-col justify-between gap-4 border-slate-200/90 transition-colors hover:border-emerald-300"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                        <JourneyStepIcon name={item.id} />
                      </span>
                      <span className="text-xs font-semibold tracking-wider text-slate-600">
                        STEP {String(item.step).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-slate-950">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Value Proposition Section */}
      <section
        id="why-wellness-bazaar"
        aria-labelledby="why-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8"
      >
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 lg:p-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              Why Wellness Bazaar
            </p>
            <h2
              id="why-heading"
              className="text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Built for clear, workforce-aligned benefits decisions
            </h2>
            <p className="text-base leading-relaxed text-slate-600">
              Wellness Bazaar is designed to help HR and corporate benefits teams move
              away from fragmented wellness purchasing toward structured, transparent
              programme curation.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {VALUE_PROPOSITIONS.map((item) => (
              <div key={item.id} className="space-y-2.5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800">
                  <ValueThemeIcon name={item.id} />
                </div>
                <h3 className="text-base font-semibold text-slate-950">{item.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Closing CTA Band */}
      <section
        aria-labelledby="closing-cta-heading"
        className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-900/15 bg-emerald-950 px-6 py-10 text-white shadow-sm sm:px-10 md:flex-row md:items-center">
          <div className="max-w-2xl space-y-2">
            <h2
              id="closing-cta-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {BRAND_INFO.tagline}
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100 sm:text-base">
              Explore the seven-step curation journey or preview what launches next in
              Wellness Bazaar.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onStartCurating}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-50"
            >
              <span>Start Curating</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
