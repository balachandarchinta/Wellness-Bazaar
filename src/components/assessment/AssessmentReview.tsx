import { getAssessmentLabels } from '../../domain/assessmentValidation';
import { sanitizeText } from '../../domain/inputValidation';
import type { AssessmentData, AssessmentStepId } from '../../types/assessment';
import { Card } from '../Card';
import { CheckIcon, EditIcon } from '../Icons';

interface AssessmentReviewProps {
  readonly data: AssessmentData;
  readonly onEditSection: (stepId: AssessmentStepId) => void;
  readonly onConfirm: () => void;
}

interface ReviewSectionProps {
  readonly title: string;
  readonly stepId: AssessmentStepId;
  readonly onEdit: (stepId: AssessmentStepId) => void;
  readonly children: React.ReactNode;
}

function ReviewSection({ title, stepId, onEdit, children }: ReviewSectionProps) {
  return (
    <Card as="section" className="space-y-3 p-5">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <h3 className="text-sm font-bold tracking-tight text-slate-950 sm:text-base">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => {
            onEdit(stepId);
          }}
          aria-label={`Edit ${title}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:border-emerald-300 hover:bg-emerald-50"
        >
          <EditIcon className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>
      </div>
      <div className="text-sm text-slate-700">{children}</div>
    </Card>
  );
}

function SummaryRow({
  label,
  value,
}: {
  readonly label: string;
  readonly value: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
      <dt className="text-xs font-semibold text-slate-600">{label}</dt>
      <dd className="text-sm font-medium text-slate-900 sm:text-right">{value}</dd>
    </div>
  );
}

export function AssessmentReview({
  data,
  onEditSection,
  onConfirm,
}: AssessmentReviewProps) {
  const labels = getAssessmentLabels(data);
  const orgName = sanitizeText(data.organisationName) || 'Not specified';
  const industry = sanitizeText(data.industry) || 'Not specified';
  const locationCount = data.locationCount.trim() || 'Not specified';
  const ageDistribution = sanitizeText(data.ageDistribution) || 'Not specified';
  const workforceDistribution =
    sanitizeText(data.workforceDistribution) || 'Not specified';
  const shiftCharacteristics = sanitizeText(data.shiftCharacteristics) || 'Not specified';
  const additionalPriorities = sanitizeText(data.additionalPriorities);
  const existingNotes = sanitizeText(data.existingProgrammeNotes);
  const specialRequirements = sanitizeText(data.specialRequirements);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ReviewSection
          title="Organisation profile"
          stepId="organisation"
          onEdit={onEditSection}
        >
          <dl className="space-y-2">
            <SummaryRow label="Organisation name" value={orgName} />
            <SummaryRow label="Industry" value={industry} />
            <SummaryRow
              label="Employee count"
              value={
                data.employeeCount.trim()
                  ? Number(data.employeeCount.trim()).toLocaleString('en-IN')
                  : 'Not provided'
              }
            />
            <SummaryRow label="Location footprint" value={labels.locationScope} />
            <SummaryRow label="Number of locations" value={locationCount} />
          </dl>
        </ReviewSection>

        <ReviewSection
          title="Workforce profile"
          stepId="workforce"
          onEdit={onEditSection}
        >
          <dl className="space-y-2">
            <SummaryRow label="Primary profile" value={labels.workforceType} />
            <SummaryRow label="General age mix" value={ageDistribution} />
            <SummaryRow label="Workforce distribution" value={workforceDistribution} />
            <SummaryRow label="Work shift pattern" value={shiftCharacteristics} />
          </dl>
        </ReviewSection>

        <ReviewSection
          title="Wellness objectives"
          stepId="objectives"
          onEdit={onEditSection}
        >
          {labels.objectives.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {labels.objectives.map((label) => (
                <li
                  key={label}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-950"
                >
                  {label}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-600">No specific objectives selected yet.</p>
          )}
          {additionalPriorities && (
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
              <span className="font-semibold text-slate-800">
                Additional priorities:{' '}
              </span>
              {additionalPriorities}
            </p>
          )}
        </ReviewSection>

        <ReviewSection
          title="Existing programme"
          stepId="existing_programmes"
          onEdit={onEditSection}
        >
          {labels.existingProgrammes.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {labels.existingProgrammes.map((label) => (
                <li
                  key={label}
                  className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800"
                >
                  {label}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-600">Not specified.</p>
          )}
          {existingNotes && (
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
              <span className="font-semibold text-slate-800">Notes: </span>
              {existingNotes}
            </p>
          )}
        </ReviewSection>

        <ReviewSection title="Budget" stepId="budget_duration" onEdit={onEditSection}>
          <p className="font-medium text-slate-900">{labels.budget}</p>
        </ReviewSection>

        <ReviewSection
          title="Programme duration"
          stepId="budget_duration"
          onEdit={onEditSection}
        >
          <p className="font-medium text-slate-900">{labels.duration}</p>
        </ReviewSection>
      </div>

      <ReviewSection
        title="Special requirements"
        stepId="special_requirements"
        onEdit={onEditSection}
      >
        <p
          className={
            specialRequirements ? 'whitespace-pre-line text-slate-800' : 'text-slate-600'
          }
        >
          {specialRequirements || 'None specified.'}
        </p>
      </ReviewSection>

      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-emerald-950">
            Ready to confirm this prototype assessment?
          </p>
          <p className="text-xs leading-relaxed text-emerald-900">
            Confirming saves your corporate assessment summary for this browser session.
            Programme recommendations and indicative pricing will be introduced in later
            phases.
          </p>
        </div>

        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
        >
          <CheckIcon className="h-4 w-4" />
          <span>Confirm Assessment</span>
        </button>
      </div>
    </div>
  );
}
