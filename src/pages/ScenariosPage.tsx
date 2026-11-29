import { Card } from '../components/Card';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '../components/Icons';
import { ScenarioDatasetPreview } from '../components/scenarios/ScenarioDatasetPreview';
import { ScenarioInputForm } from '../components/scenarios/ScenarioInputForm';
import { ScenarioOutputPanel } from '../components/scenarios/ScenarioOutputPanel';
import { StatusBadge } from '../components/StatusBadge';
import { SCENARIO_DEFINITIONS } from '../data/scenarios';
import { hasScenarioErrors } from '../domain/scenarios/scenarioValidation';
import type { UseScenariosResult } from '../hooks/useScenarios';
import type { AssessmentData } from '../types/assessment';
import { cn } from '../utils/classNames';

interface ScenariosPageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly scenarios: UseScenariosResult;
  readonly onBackToAnalysis: () => void;
  readonly onExploreCatalogue?: () => void;
}

const PHASE5_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenario Exploration', status: 'current' },
  { id: 'catalogue', label: 'Catalogue', status: 'upcoming' },
  { id: 'curate', label: 'Curate', status: 'upcoming' },
] as const;

export function ScenariosPage({
  appName,
  assessmentData,
  scenarios,
  onBackToAnalysis,
  onExploreCatalogue,
}: ScenariosPageProps) {
  const activeMetadata =
    SCENARIO_DEFINITIONS.find((item) => item.id === scenarios.activeScenarioId) ??
    SCENARIO_DEFINITIONS[0];

  if (!activeMetadata) {
    throw new Error('Scenario definitions must not be empty.');
  }

  const activeErrors = scenarios.errorsByScenario[scenarios.activeScenarioId];
  const activeOutput = scenarios.outputsByScenario[scenarios.activeScenarioId];
  const activeSource = scenarios.sourceByScenario[scenarios.activeScenarioId];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackToAnalysis}
            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Back to Wellness Needs Analysis</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Scenario Exploration
            </h1>
            <StatusBadge label="Step 04 · Explore Scenarios" tone="emerald" />
          </div>

          <p className="text-sm text-slate-600">
            Explore structured corporate wellness scenarios for {appName} using synthetic
            sample datasets or parameters seeded from your confirmed assessment.
          </p>
        </div>
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Scenario exploration progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE5_JOURNEY_STEPS.map((step, index) => (
              <li
                key={step.id}
                aria-current={step.status === 'current' ? 'step' : undefined}
                className="flex items-center gap-2"
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5',
                    step.status === 'current'
                      ? 'border-emerald-700 bg-emerald-800 text-white'
                      : step.status === 'done'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-600',
                  )}
                >
                  {step.status === 'done' ? (
                    <CheckIcon className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <span
                      className={cn(
                        'font-bold',
                        step.status === 'current' ? 'text-emerald-100' : 'text-slate-500',
                      )}
                    >
                      {String(index + 1)}
                    </span>
                  )}
                  <span>{step.label}</span>
                </span>
                {index < PHASE5_JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Scenario Selector */}
      <section aria-labelledby="scenario-selector-heading" className="space-y-3">
        <h2
          id="scenario-selector-heading"
          className="text-sm font-bold tracking-wide text-slate-700 uppercase"
        >
          Select a Scenario
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SCENARIO_DEFINITIONS.map((scenario) => {
            const isActive = scenario.id === scenarios.activeScenarioId;
            return (
              <button
                key={scenario.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  scenarios.selectScenario(scenario.id);
                }}
                className={cn(
                  'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-colors',
                  isActive
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-slate-50',
                )}
              >
                <span className="text-xs font-bold tracking-wide text-emerald-800 uppercase">
                  {scenario.code}
                </span>
                <span className="text-sm font-bold text-slate-950">{scenario.title}</span>
                <span className="text-xs leading-relaxed text-slate-600">
                  {scenario.purpose}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Scenario Banner */}
      <Card
        as="section"
        className="border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-white to-white p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={activeMetadata.code} tone="emerald" />
          <h2 className="text-lg font-bold text-slate-950">{activeMetadata.title}</h2>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
          {activeMetadata.purpose}
        </p>
      </Card>

      {/* Sample Dataset Preview */}
      <ScenarioDatasetPreview
        dataset={activeMetadata.dataset}
        activeSource={activeSource}
        onLoadSample={() => {
          scenarios.loadSampleDataset(scenarios.activeScenarioId);
        }}
        onSeedFromAssessment={() => {
          scenarios.seedFromAssessment(assessmentData, scenarios.activeScenarioId);
        }}
      />

      {/* Scenario-Specific Parameter Form */}
      <ScenarioInputForm
        scenarioId={scenarios.activeScenarioId}
        inputsByScenario={scenarios.inputsByScenario}
        errors={activeErrors}
        onUpdateInput={scenarios.updateActiveInput}
        onRecalculate={scenarios.recalculateActiveScenario}
        onReset={() => {
          scenarios.resetScenario(scenarios.activeScenarioId);
        }}
      />

      {/* Deterministic Scenario Output */}
      <ScenarioOutputPanel
        output={activeOutput}
        hasValidationErrors={hasScenarioErrors(activeErrors)}
      />

      {/* Next Stage: Phase 6 Wellness Catalogue */}
      <Card as="section" className="border-emerald-200 bg-emerald-50/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">
            Next Stage: Wellness Catalogue
          </h2>
          <StatusBadge label="Step 05 · Ready" tone="emerald" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Browse the structured Wellness Catalogue across all nine corporate wellness
          categories, filter services by delivery mode and family applicability, and view
          detailed coverage outlines. Your scenario inputs remain preserved in this
          session.
        </p>
        {onExploreCatalogue && (
          <div className="mt-4">
            <button
              type="button"
              onClick={onExploreCatalogue}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              <span>Explore Wellness Catalogue</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
