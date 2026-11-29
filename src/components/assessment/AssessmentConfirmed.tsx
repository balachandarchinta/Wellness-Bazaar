import { getAssessmentLabels } from '../../domain/assessmentValidation';
import { sanitizeText } from '../../domain/inputValidation';
import type { AssessmentData } from '../../types/assessment';
import { Card } from '../Card';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, EditIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface AssessmentConfirmedProps {
  readonly data: AssessmentData;
  readonly isProfileConfirmed?: boolean;
  readonly onAnalyseNeeds?: () => void;
  readonly onEditAssessment: () => void;
  readonly onBackToCurator: () => void;
}

export function AssessmentConfirmed({
  data,
  isProfileConfirmed = false,
  onAnalyseNeeds,
  onEditAssessment,
  onBackToCurator,
}: AssessmentConfirmedProps) {
  const labels = getAssessmentLabels(data);
  const orgName = sanitizeText(data.organisationName) || 'Your organisation';

  return (
    <div className="space-y-6">
      <Card
        as="section"
        className="border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white p-6 sm:p-8"
      >
        <div role="status" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-800 text-white">
              <CheckIcon className="h-5 w-5" />
            </span>
            <StatusBadge label="Assessment Completed" tone="emerald" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Corporate wellness assessment confirmed
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              Your structured requirements for{' '}
              <strong className="font-semibold text-slate-950">{orgName}</strong> have
              been captured for this browser session. You can now analyse your wellness
              needs or revisit any section to edit your inputs.
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-semibold text-slate-600">Employee count</dt>
              <dd className="mt-1 text-base font-bold text-slate-950">
                {Number(data.employeeCount.trim()).toLocaleString('en-IN')}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-600">
                Objectives selected
              </dt>
              <dd className="mt-1 text-base font-bold text-slate-950">
                {labels.objectives.length > 0
                  ? `${String(labels.objectives.length)} focus areas`
                  : 'Flexible'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-600">Budget (INR)</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-950">
                {labels.budget}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-600">Duration</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-950">
                {labels.duration}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3 pt-2">
            {onAnalyseNeeds && (
              <button
                type="button"
                onClick={onAnalyseNeeds}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                <span>
                  {isProfileConfirmed
                    ? 'View Confirmed Needs Profile'
                    : 'Analyse Wellness Needs'}
                </span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            )}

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
              onClick={onBackToCurator}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Return to Curator</span>
            </button>
          </div>
        </div>
      </Card>

      <Card as="section" className="border-slate-200 bg-slate-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-950">
            Next Stage: Wellness Needs Analysis
          </h3>
          <StatusBadge
            label={isProfileConfirmed ? 'Profile Confirmed' : 'Step 03 · Ready'}
            tone="emerald"
          />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Generate a deterministic, explainable Wellness Needs Profile highlighting
          primary and secondary priorities, reported coverage gaps or uncertainties,
          programme constraints, and planning considerations. No commercial packages or
          quotations are generated yet.
        </p>
      </Card>
    </div>
  );
}
