import type { QuotationPresentation, QuotationSnapshot } from '../../types/quotation';
import { BrandMark } from '../BrandMark';

interface QuotationPageThreeProps {
  readonly appName: string;
  readonly snapshot: QuotationSnapshot;
  readonly presentation: QuotationPresentation;
}

export function QuotationPageThree({
  appName,
  snapshot,
  presentation,
}: QuotationPageThreeProps) {
  return (
    <article
      aria-label="Quotation Page 3: Why Wellness Bazaar?"
      className="quotation-page flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      <div className="space-y-6 print:space-y-4">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b-2 border-emerald-800 pb-3">
          <div className="flex items-center gap-3">
            <BrandMark className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase">
                {appName} · Programme Curation Approach
              </p>
              <h2 className="text-xl font-bold tracking-tight text-slate-950 print:text-lg">
                Why {appName}?
              </h2>
            </div>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-900">
            {snapshot.referenceCode}
          </span>
        </header>

        {/* Grounded Value Statements (strictly supported by app capabilities) */}
        <section aria-label="Wellness Bazaar value propositions" className="space-y-3">
          {snapshot.valuePropositions.map((prop, index) => (
            <div
              key={prop.id}
              className="border-l-2 border-emerald-700 bg-slate-50/60 py-2.5 pr-4 pl-4 print:bg-white print:py-2"
            >
              <h3 className="text-sm font-bold text-slate-950 print:text-xs">
                {String(index + 1)}. {prop.heading}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 print:text-[11px]">
                {prop.description}
              </p>
            </div>
          ))}
        </section>

        {/* Optional Buyer Notes (only shown if entered in editor) */}
        {presentation.notes.trim() && (
          <section
            aria-labelledby="q-p3-notes"
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 print:p-3"
          >
            <h3
              id="q-p3-notes"
              className="text-[11px] font-bold tracking-wider text-slate-700 uppercase"
            >
              Additional Programme Notes
            </h3>
            <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-slate-800">
              {presentation.notes.trim()}
            </p>
          </section>
        )}

        {/* Closing Statement */}
        <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 text-center print:p-3.5">
          <p className="text-sm font-semibold text-emerald-950 italic print:text-xs">
            &ldquo;{presentation.closingStatement}&rdquo;
          </p>
          <p className="mt-2 text-xs font-medium text-slate-700">
            Prepared via {appName} for{' '}
            <strong>
              {presentation.organisationDisplayName ||
                snapshot.corporate.organisationName}
            </strong>
          </p>
        </section>

        {/* Verbatim Indicative Pricing Disclaimer */}
        <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-[11px] leading-relaxed text-amber-950 print:p-2.5 print:text-[10px]">
          <strong className="font-semibold">Indicative Pricing Notice: </strong>
          {snapshot.investment.disclaimer}
        </p>
      </div>

      {/* Page 3 Footer (Final Page) */}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[10px] text-slate-500 print:mt-3">
        <span>
          {appName} · Ref {snapshot.referenceCode} · v{String(snapshot.version)} (
          {snapshot.generatedDateLabel})
        </span>
        <span className="font-semibold text-slate-700">Page 3 of 3</span>
      </footer>
    </article>
  );
}
