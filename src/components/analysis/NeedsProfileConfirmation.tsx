import type { WellnessNeedsProfile } from '../../types/analysis';
import { Card } from '../Card';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, EditIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface ProfileSnapshotProps {
  readonly profile: WellnessNeedsProfile;
}

function ProfileSnapshotGrid({ profile }: ProfileSnapshotProps) {
  const budgetConstraint = profile.constraints.find((c) => c.id === 'budget');
  const durationConstraint = profile.constraints.find((c) => c.id === 'duration');
  const openGapsCount = profile.coverageAnalysis.filter(
    (item) =>
      item.status === 'reported_gap' ||
      item.status === 'coverage_not_reported' ||
      item.status === 'requires_clarification',
  ).length;

  return (
    <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
      <div>
        <dt className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Primary Priorities (High)
        </dt>
        <dd className="mt-1 text-sm font-semibold text-slate-950">
          {profile.primaryPriorities.length > 0
            ? profile.primaryPriorities.map((item) => item.category).join(', ')
            : 'None classified as High yet'}
        </dd>
      </div>

      <div>
        <dt className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Secondary Priorities (Moderate)
        </dt>
        <dd className="mt-1 text-sm font-semibold text-slate-950">
          {profile.secondaryPriorities.length > 0
            ? profile.secondaryPriorities.map((item) => item.category).join(', ')
            : 'None classified as Moderate'}
        </dd>
      </div>

      <div>
        <dt className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Coverage Gaps / Clarifications
        </dt>
        <dd className="mt-1 text-sm font-semibold text-slate-950">
          {profile.coverageAnalysis.length > 0
            ? `${String(openGapsCount)} of ${String(profile.coverageAnalysis.length)} selected objective(s)`
            : 'Objectives not yet selected'}
        </dd>
      </div>

      <div>
        <dt className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Commercial &amp; Timeline Guardrails
        </dt>
        <dd className="mt-1 text-sm font-semibold text-slate-950">
          {budgetConstraint?.capturedValue ?? 'Undecided'} ·{' '}
          {durationConstraint?.capturedValue ?? 'Flexible'}
        </dd>
      </div>
    </dl>
  );
}

interface NeedsProfileConfirmCardProps {
  readonly profile: WellnessNeedsProfile;
  readonly onEditAssessment: () => void;
  readonly onConfirmProfile: () => void;
}

export function NeedsProfileConfirmCard({
  profile,
  onEditAssessment,
  onConfirmProfile,
}: NeedsProfileConfirmCardProps) {
  return (
    <section aria-labelledby="section-needs-profile">
      <Card className="space-y-5 border-emerald-200 bg-emerald-50/50 p-6 sm:p-8">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Section 8 · Consolidated Wellness Needs Profile
          </p>
          <h2
            id="section-needs-profile"
            className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
          >
            Ready to confirm your Wellness Needs Profile?
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            This structured profile translates your confirmed assessment into an
            explainable foundation for future programme curation. Confirming stores the
            profile for this browser session only and does not modify your original
            assessment.
          </p>
        </div>

        <ProfileSnapshotGrid profile={profile} />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onEditAssessment}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <EditIcon className="h-4 w-4" />
            <span>Edit Assessment</span>
          </button>

          <button
            type="button"
            onClick={onConfirmProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
          >
            <CheckIcon className="h-4 w-4" />
            <span>Confirm Wellness Needs Profile</span>
          </button>
        </div>
      </Card>
    </section>
  );
}

interface AnalysisConfirmedViewProps {
  readonly profile: WellnessNeedsProfile;
  readonly onExploreScenarios?: () => void;
  readonly onExploreCatalogue?: () => void;
  readonly onReturnToAnalysis: () => void;
  readonly onEditAssessment: () => void;
}

export function AnalysisConfirmedView({
  profile,
  onExploreScenarios,
  onExploreCatalogue,
  onReturnToAnalysis,
  onEditAssessment,
}: AnalysisConfirmedViewProps) {
  return (
    <div className="space-y-6">
      <Card
        as="section"
        className="border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white p-6 sm:p-8"
      >
        <div role="status" className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-800 text-white">
              <CheckIcon className="h-5 w-5" />
            </span>
            <StatusBadge label="Wellness Needs Profile Confirmed" tone="emerald" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Wellness Needs Profile Confirmed
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              Your Wellness Needs Profile for{' '}
              <strong className="font-semibold text-slate-950">
                {profile.executiveSummary.organisationLabel}
              </strong>{' '}
              is confirmed for this session. Continue to Scenario Exploration to test
              budget, existing programme, OPD, and preventive health scenarios.
            </p>
          </div>

          <ProfileSnapshotGrid profile={profile} />

          <div className="flex flex-wrap gap-3 pt-1">
            {onExploreScenarios && (
              <button
                type="button"
                onClick={onExploreScenarios}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                <span>Explore Scenarios</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            )}

            {onExploreCatalogue && (
              <button
                type="button"
                onClick={onExploreCatalogue}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-100"
              >
                <span>Browse Wellness Catalogue</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onReturnToAnalysis}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Return to Analysis</span>
            </button>

            <button
              type="button"
              onClick={onEditAssessment}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <EditIcon className="h-4 w-4" />
              <span>Edit Assessment</span>
            </button>
          </div>
        </div>
      </Card>

      <Card as="section" className="border-slate-200 bg-slate-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-950">
            Next Stage: Scenario Exploration
          </h3>
          <StatusBadge label="Step 04 · Ready" tone="emerald" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Explore structured corporate wellness scenarios (Budget-led, Existing Programme,
          OPD-led, and Preventive Health) with synthetic sample datasets, editable
          parameters, and transparent calculations. No catalogue matching or vendor
          pricing is generated yet.
        </p>
      </Card>
    </div>
  );
}
