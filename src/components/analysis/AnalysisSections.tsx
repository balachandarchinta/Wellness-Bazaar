import type {
  CoverageStatus,
  EvidenceSufficiency,
  PriorityItem,
  PriorityLevel,
  WellnessNeedsProfile,
} from '../../types/analysis';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';

interface AnalysisSectionsProps {
  readonly profile: WellnessNeedsProfile;
}

const PRIORITY_STYLE_MAP: Record<
  PriorityLevel,
  { readonly border: string; readonly labelClass: string; readonly levelLabel: string }
> = {
  high: {
    border: 'border-l-4 border-l-emerald-700 border-slate-200',
    labelClass: 'bg-emerald-100 text-emerald-950',
    levelLabel: 'High · Primary priority',
  },
  moderate: {
    border: 'border-l-4 border-l-teal-600 border-slate-200',
    labelClass: 'bg-teal-50 text-teal-950',
    levelLabel: 'Moderate · Secondary priority',
  },
  exploratory: {
    border: 'border-l-4 border-l-amber-500 border-slate-200',
    labelClass: 'bg-amber-50 text-amber-950',
    levelLabel: 'Exploratory · Further clarification',
  },
};

const COVERAGE_STYLE_MAP: Record<CoverageStatus, string> = {
  existing_coverage_indicated: 'bg-emerald-50 text-emerald-950 border-emerald-200',
  reported_gap: 'bg-rose-50 text-rose-950 border-rose-200',
  coverage_not_reported: 'bg-slate-100 text-slate-800 border-slate-200',
  requires_clarification: 'bg-amber-50 text-amber-950 border-amber-200',
};

const SUFFICIENCY_LABEL_MAP: Record<EvidenceSufficiency, string> = {
  strong: 'Evidence: Strong (directly supported)',
  moderate: 'Evidence: Moderate',
  limited: 'Evidence: Limited (needs clarification)',
};

function PriorityCard({ item }: { readonly item: PriorityItem }) {
  const styles = PRIORITY_STYLE_MAP[item.priority];

  return (
    <article className={cn('rounded-2xl border bg-white p-5 shadow-2xs', styles.border)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-bold text-slate-950">{item.category}</h3>
        <span
          className={cn(
            'inline-flex rounded-md px-2.5 py-1 text-xs font-semibold',
            styles.labelClass,
          )}
        >
          {styles.levelLabel}
        </span>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{item.rationale}</p>

      <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-700">
            Supporting assessment inputs
          </span>
          <span className="font-medium text-slate-600">
            {SUFFICIENCY_LABEL_MAP[item.evidenceSufficiency]}
          </span>
        </div>
        <ul className="space-y-1 text-xs text-slate-600">
          {item.supportingInputs.map((input) => (
            <li key={input} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
              />
              <span>{input}</span>
            </li>
          ))}
        </ul>
        {item.limitation && (
          <p className="pt-1 text-xs text-amber-900">
            <span className="font-semibold">Note: </span>
            {item.limitation}
          </p>
        )}
      </div>
    </article>
  );
}

export function AnalysisSections({ profile }: AnalysisSectionsProps) {
  return (
    <div className="space-y-8">
      {/* Section 1 — Executive Summary */}
      <section aria-labelledby="section-executive-summary">
        <Card className="space-y-5 border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-white p-6 sm:p-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              Section 1 · Executive Summary
            </p>
            <h2
              id="section-executive-summary"
              className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
            >
              {profile.executiveSummary.organisationLabel}
            </h2>
            <p className="text-sm font-medium text-slate-600">
              {profile.executiveSummary.workforceSizeLabel}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white px-4 py-3.5">
            <p className="text-xs font-semibold tracking-wide text-emerald-900 uppercase">
              Recommended Programme Direction
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-950 sm:text-base">
              {profile.executiveSummary.programmeDirection}
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base">
            {profile.executiveSummary.narrativeParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </Card>
      </section>

      {/* Section 2 — Workforce Profile */}
      <section aria-labelledby="section-workforce-profile" className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Section 2 · Workforce Context
          </p>
          <h2
            id="section-workforce-profile"
            className="mt-1 text-xl font-bold tracking-tight text-slate-950"
          >
            Workforce Profile Interpretation
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {profile.workforceContext.providedAttributes.map((attr) => (
            <Card key={attr.id} as="article" className="space-y-2 p-5">
              <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
                {attr.label}
              </p>
              <p className="text-base font-bold text-slate-950">{attr.value}</p>
              <p className="text-xs leading-relaxed text-slate-600">{attr.implication}</p>
            </Card>
          ))}
        </div>

        {profile.workforceContext.missingAttributes.length > 0 && (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
            <span className="font-semibold text-slate-900">
              Not provided in assessment:{' '}
            </span>
            {profile.workforceContext.missingAttributes.join('; ')}. These attributes were
            not assumed or estimated.
          </p>
        )}
      </section>

      {/* Section 3 — Wellness Priorities */}
      <section aria-labelledby="section-wellness-priorities" className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Section 3 · Prioritisation
          </p>
          <h2
            id="section-wellness-priorities"
            className="text-xl font-bold tracking-tight text-slate-950"
          >
            Wellness Priorities &amp; Rationale
          </h2>
          <p className="text-sm text-slate-600">
            Deterministic, rule-based prioritisation derived from selected objectives,
            reported coverage, workforce context, and timeline—not clinical risk scoring.
          </p>
        </div>

        <div className="space-y-4">
          {profile.priorities.map((item) => (
            <PriorityCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Section 4 — Existing Programme Coverage */}
      <section aria-labelledby="section-coverage-analysis" className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Section 4 · Gap &amp; Coverage Analysis
          </p>
          <h2
            id="section-coverage-analysis"
            className="text-xl font-bold tracking-tight text-slate-950"
          >
            Existing Programme Coverage Comparison
          </h2>
          <p className="text-sm text-slate-600">
            {profile.existingProgrammeContext.claritySummary}
          </p>
        </div>

        {profile.existingProgrammeContext.notes && (
          <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
            <span className="font-semibold text-slate-900">
              HR notes on existing programme:{' '}
            </span>
            {profile.existingProgrammeContext.notes}
          </p>
        )}

        {profile.coverageAnalysis.length === 0 ? (
          <Card className="p-5 text-sm text-slate-600">
            No wellness objectives were selected in Step 3, so objective-level gap
            comparison cannot be generated yet.
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    <th scope="col" className="px-4 py-3.5">
                      Stated Objective
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Reported Existing Programme
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Coverage Status
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Assessment Interpretation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {profile.coverageAnalysis.map((row) => (
                    <tr key={row.objectiveId} className="align-top">
                      <td className="px-4 py-3.5 font-semibold text-slate-950">
                        {row.objectiveLabel}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {row.matchedExistingProgrammes.length > 0
                          ? row.matchedExistingProgrammes.join(', ')
                          : 'None reported'}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            'inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
                            COVERAGE_STYLE_MAP[row.status],
                          )}
                        >
                          {row.statusLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                        {row.explanation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>

      {/* Section 5 — Programme Constraints */}
      <section aria-labelledby="section-constraints" className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Section 5 · Programme Constraints
          </p>
          <h2
            id="section-constraints"
            className="mt-1 text-xl font-bold tracking-tight text-slate-950"
          >
            Commercial, Scale &amp; Operational Boundaries
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {profile.constraints.map((constraint) => (
            <Card key={constraint.id} as="article" className="space-y-2 p-5">
              <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
                {constraint.dimension}
              </p>
              <p className="text-sm font-bold text-slate-950">
                {constraint.capturedValue}
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                {constraint.designImplication}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 6 — Planning Considerations */}
      <section aria-labelledby="section-planning" className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Section 6 · Planning Considerations
          </p>
          <h2
            id="section-planning"
            className="mt-1 text-xl font-bold tracking-tight text-slate-950"
          >
            Key Factors for Programme Design
          </h2>
        </div>

        <Card className="divide-y divide-slate-200 p-0">
          {profile.planningConsiderations.map((consideration, index) => (
            <div key={consideration.id} className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-950 sm:text-base">
                  {String(index + 1)}. {consideration.title}
                </h3>
                <span className="text-xs font-medium text-emerald-800">
                  {consideration.groundedIn}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {consideration.detail}
              </p>
            </div>
          ))}
        </Card>
      </section>

      {/* Section 7 — Limitations */}
      <section aria-labelledby="section-limitations" className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
            Section 7 · Transparency &amp; Information Gaps
          </p>
          <h2
            id="section-limitations"
            className="mt-1 text-xl font-bold tracking-tight text-slate-950"
          >
            Analytical Limitations
          </h2>
        </div>

        <Card className="border-amber-200/80 bg-amber-50/40 p-5 sm:p-6">
          <ul className="space-y-3">
            {profile.limitations.map((limitation) => (
              <li key={limitation.id} className="text-sm text-slate-800">
                <p className="font-semibold text-slate-950">{limitation.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                  {limitation.detail}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}
