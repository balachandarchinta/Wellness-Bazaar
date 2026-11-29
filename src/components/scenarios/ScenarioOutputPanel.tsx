import type { ScenarioOutput } from '../../types/scenario';
import { Card } from '../Card';

interface ScenarioOutputPanelProps {
  readonly output: ScenarioOutput | null;
  readonly hasValidationErrors: boolean;
}

export function ScenarioOutputPanel({
  output,
  hasValidationErrors,
}: ScenarioOutputPanelProps) {
  if (hasValidationErrors || !output) {
    return (
      <section aria-labelledby="scenario-outputs-heading">
        <Card className="border-amber-200 bg-amber-50/50 p-6">
          <h2
            id="scenario-outputs-heading"
            className="text-base font-bold text-slate-950"
          >
            Scenario Output Pending Valid Inputs
          </h2>
          <p className="mt-1.5 text-sm text-slate-700">
            Resolve the highlighted input validation errors above and select{' '}
            <strong>Recalculate Scenario</strong> to view deterministic scenario outputs.
          </p>
        </Card>
      </section>
    );
  }

  return (
    <section aria-labelledby="scenario-outputs-heading" className="space-y-6">
      <div className="space-y-1">
        <h2
          id="scenario-outputs-heading"
          className="text-xl font-bold tracking-tight text-slate-950"
        >
          Scenario Analysis Output
        </h2>
        <p className="text-xs text-slate-600">
          Deterministic mathematical and structural outputs—no vendor pricing, insurance
          underwriting, or clinical risk inference.
        </p>
      </div>

      {/* Headline Metrics */}
      <dl
        aria-live="polite"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {output.headlineMetrics.map((metric) => (
          <Card key={metric.id} className="space-y-1 p-4">
            <dt className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              {metric.label}
            </dt>
            <dd className="text-base font-bold text-slate-950">{metric.value}</dd>
            {metric.note && <p className="text-xs text-slate-600">{metric.note}</p>}
          </Card>
        ))}
      </dl>

      {/* Transparent Calculation Breakdown */}
      <Card as="section" className="space-y-3 p-5 sm:p-6">
        <h3 className="text-base font-bold text-slate-950">Calculation Explanation</h3>
        <div className="divide-y divide-slate-200">
          {output.calculationSteps.map((step) => (
            <div
              key={step.id}
              className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{step.label}</p>
                <p className="text-xs text-slate-600">{step.formula}</p>
              </div>
              <p className="text-sm font-bold text-emerald-900 sm:text-right">
                {step.result}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Scenario-Specific Findings */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {output.findings.map((group) => (
          <Card key={group.id} as="section" className="space-y-2.5 p-5">
            <h3 className="text-sm font-bold text-slate-950 sm:text-base">
              {group.title}
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {group.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      {/* Assumptions, Clarifications & Limitations */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card as="section" className="space-y-2 p-5">
          <h3 className="text-sm font-bold text-slate-950">Scenario Assumptions</h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {output.assumptions.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </Card>

        <Card
          as="section"
          className="space-y-2 border-emerald-200/80 bg-emerald-50/40 p-5"
        >
          <h3 className="text-sm font-bold text-slate-950">
            Areas Requiring Clarification
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {output.clarificationsNeeded.length > 0 ? (
              output.clarificationsNeeded.map((item) => <li key={item}>• {item}</li>)
            ) : (
              <li>• Core scenario inputs are populated for exploratory review.</li>
            )}
          </ul>
        </Card>

        <Card as="section" className="space-y-2 border-amber-200/80 bg-amber-50/40 p-5">
          <h3 className="text-sm font-bold text-slate-950">Limitations</h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {output.limitations.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
