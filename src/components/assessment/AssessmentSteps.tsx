import {
  BUDGET_MODE_OPTIONS,
  EMPLOYEE_COUNT_PRESETS,
  EXISTING_PROGRAMME_OPTIONS,
  LOCATION_SCOPE_OPTIONS,
  PROGRAMME_DURATION_OPTIONS,
  WELLNESS_OBJECTIVE_OPTIONS,
  WORKFORCE_PROFILE_OPTIONS,
} from '../../data/assessment';
import { ASSESSMENT_FIELD_LIMITS } from '../../domain/assessmentValidation';
import { sanitizeText } from '../../domain/inputValidation';
import type {
  AssessmentData,
  AssessmentErrors,
  AssessmentStepId,
  ExistingProgrammeId,
  WellnessObjectiveId,
} from '../../types/assessment';
import { cn } from '../../utils/classNames';

interface AssessmentStepsProps {
  readonly stepId: Exclude<AssessmentStepId, 'review'>;
  readonly data: AssessmentData;
  readonly errors: AssessmentErrors;
  readonly onUpdateField: <K extends keyof AssessmentData>(
    field: K,
    value: AssessmentData[K],
  ) => void;
  readonly onToggleObjective: (id: WellnessObjectiveId) => void;
  readonly onToggleExistingProgramme: (id: ExistingProgrammeId) => void;
}

const INPUT_BASE_CLASS =
  'mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 sm:text-base';

function FieldError({ id, message }: { readonly id: string; readonly message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
      {message}
    </p>
  );
}

function CharacterCount({
  value,
  limit,
}: {
  readonly value: string;
  readonly limit: number;
}) {
  const length = sanitizeText(value).length;
  return (
    <div className="mt-1.5 flex justify-between text-xs text-slate-600">
      <span>Max {String(limit)} characters</span>
      <span className={length > limit ? 'font-semibold text-rose-700' : undefined}>
        {String(length)} / {String(limit)}
      </span>
    </div>
  );
}

export function AssessmentSteps({
  stepId,
  data,
  errors,
  onUpdateField,
  onToggleObjective,
  onToggleExistingProgramme,
}: AssessmentStepsProps) {
  switch (stepId) {
    case 'organisation':
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assessment-org-name"
                className="block text-sm font-semibold text-slate-900"
              >
                Organisation name{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <input
                id="assessment-org-name"
                type="text"
                value={data.organisationName}
                onChange={(event) => {
                  onUpdateField('organisationName', event.target.value);
                }}
                placeholder="e.g. Acme Technologies Pvt. Ltd."
                maxLength={ASSESSMENT_FIELD_LIMITS.organisationName + 20}
                aria-invalid={Boolean(errors.organisationName)}
                aria-describedby={errors.organisationName ? 'org-name-error' : undefined}
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.organisationName ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError id="org-name-error" message={errors.organisationName} />
            </div>

            <div>
              <label
                htmlFor="assessment-industry"
                className="block text-sm font-semibold text-slate-900"
              >
                Industry <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <input
                id="assessment-industry"
                type="text"
                value={data.industry}
                onChange={(event) => {
                  onUpdateField('industry', event.target.value);
                }}
                placeholder="e.g. IT Services, Manufacturing, BFSI"
                maxLength={ASSESSMENT_FIELD_LIMITS.industry + 20}
                aria-invalid={Boolean(errors.industry)}
                aria-describedby={errors.industry ? 'industry-error' : undefined}
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.industry ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError id="industry-error" message={errors.industry} />
            </div>
          </div>

          <div>
            <label
              htmlFor="assessment-employee-count"
              className="block text-sm font-semibold text-slate-900"
            >
              Employee count <span className="text-rose-700">*</span>
            </label>
            <p id="employee-count-help" className="mt-0.5 text-xs text-slate-600">
              An approximate headcount is completely fine (e.g. 250 or 500).
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EMPLOYEE_COUNT_PRESETS.map((preset) => {
                const isSelected = data.employeeCount.trim() === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onUpdateField('employeeCount', preset);
                    }}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                      isSelected
                        ? 'border-emerald-700 bg-emerald-800 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50',
                    )}
                  >
                    ~{Number(preset).toLocaleString('en-IN')}
                  </button>
                );
              })}
            </div>
            <input
              id="assessment-employee-count"
              type="text"
              inputMode="numeric"
              value={data.employeeCount}
              onChange={(event) => {
                onUpdateField('employeeCount', event.target.value);
              }}
              placeholder="Enter approximate employee count"
              aria-required="true"
              aria-invalid={Boolean(errors.employeeCount)}
              aria-describedby={
                errors.employeeCount
                  ? 'employee-count-error employee-count-help'
                  : 'employee-count-help'
              }
              className={cn(
                INPUT_BASE_CLASS,
                'sm:max-w-xs',
                errors.employeeCount ? 'border-rose-400' : 'border-slate-300',
              )}
            />
            <FieldError id="employee-count-error" message={errors.employeeCount} />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">
                Location footprint{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </legend>
              <div className="mt-2 space-y-2">
                {LOCATION_SCOPE_OPTIONS.map((option) => (
                  <label
                    key={option.id}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-colors',
                      data.locationScope === option.id
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                    )}
                  >
                    <input
                      type="radio"
                      name="locationScope"
                      value={option.id}
                      checked={data.locationScope === option.id}
                      onChange={() => {
                        onUpdateField('locationScope', option.id);
                      }}
                      className="h-4 w-4 accent-emerald-800"
                    />
                    <span className="font-medium">{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="assessment-location-count"
                className="block text-sm font-semibold text-slate-900"
              >
                Number of locations{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <p id="location-count-help" className="mt-0.5 text-xs text-slate-600">
                Approximate count of offices, plants, or hubs.
              </p>
              <input
                id="assessment-location-count"
                type="text"
                inputMode="numeric"
                value={data.locationCount}
                onChange={(event) => {
                  onUpdateField('locationCount', event.target.value);
                }}
                placeholder="e.g. 3"
                aria-invalid={Boolean(errors.locationCount)}
                aria-describedby={
                  errors.locationCount
                    ? 'location-count-error location-count-help'
                    : 'location-count-help'
                }
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.locationCount ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError id="location-count-error" message={errors.locationCount} />
            </div>
          </div>
        </div>
      );

    case 'workforce':
      return (
        <div className="space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">
              Primary workforce profile{' '}
              <span className="font-normal text-slate-600">(optional)</span>
            </legend>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {WORKFORCE_PROFILE_OPTIONS.map((option) => {
                const isSelected = data.workforceType === option.id;
                return (
                  <label
                    key={option.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors',
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-200 hover:bg-slate-50',
                    )}
                  >
                    <input
                      type="radio"
                      name="workforceType"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => {
                        onUpdateField('workforceType', option.id);
                      }}
                      className="mt-0.5 h-4 w-4 accent-emerald-800"
                    />
                    <span className="space-y-0.5">
                      <span className="block text-sm font-semibold">{option.label}</span>
                      {option.description && (
                        <span className="block text-xs text-slate-600">
                          {option.description}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {data.workforceType === 'other' && (
            <div>
              <label
                htmlFor="assessment-workforce-other"
                className="block text-sm font-semibold text-slate-900"
              >
                Describe workforce profile{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <input
                id="assessment-workforce-other"
                type="text"
                value={data.workforceTypeOther}
                onChange={(event) => {
                  onUpdateField('workforceTypeOther', event.target.value);
                }}
                placeholder="e.g. Retail store staff and regional warehouse teams"
                aria-invalid={Boolean(errors.workforceTypeOther)}
                aria-describedby={
                  errors.workforceTypeOther ? 'workforce-other-error' : undefined
                }
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.workforceTypeOther ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError
                id="workforce-other-error"
                message={errors.workforceTypeOther}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="assessment-age-distribution"
                className="block text-sm font-semibold text-slate-900"
              >
                General age mix{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <input
                id="assessment-age-distribution"
                type="text"
                value={data.ageDistribution}
                onChange={(event) => {
                  onUpdateField('ageDistribution', event.target.value);
                }}
                placeholder="e.g. Mostly 25–40 years"
                aria-invalid={Boolean(errors.ageDistribution)}
                aria-describedby={errors.ageDistribution ? 'age-dist-error' : undefined}
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.ageDistribution ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError id="age-dist-error" message={errors.ageDistribution} />
            </div>

            <div>
              <label
                htmlFor="assessment-workforce-distribution"
                className="block text-sm font-semibold text-slate-900"
              >
                Workforce distribution{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <input
                id="assessment-workforce-distribution"
                type="text"
                value={data.workforceDistribution}
                onChange={(event) => {
                  onUpdateField('workforceDistribution', event.target.value);
                }}
                placeholder="e.g. Hybrid across 3 cities"
                aria-invalid={Boolean(errors.workforceDistribution)}
                aria-describedby={
                  errors.workforceDistribution ? 'workforce-dist-error' : undefined
                }
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.workforceDistribution ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError
                id="workforce-dist-error"
                message={errors.workforceDistribution}
              />
            </div>

            <div>
              <label
                htmlFor="assessment-shift-characteristics"
                className="block text-sm font-semibold text-slate-900"
              >
                Work shift pattern{' '}
                <span className="font-normal text-slate-600">(optional)</span>
              </label>
              <input
                id="assessment-shift-characteristics"
                type="text"
                value={data.shiftCharacteristics}
                onChange={(event) => {
                  onUpdateField('shiftCharacteristics', event.target.value);
                }}
                placeholder="e.g. Daytime or rotational shifts"
                aria-invalid={Boolean(errors.shiftCharacteristics)}
                aria-describedby={errors.shiftCharacteristics ? 'shift-error' : undefined}
                className={cn(
                  INPUT_BASE_CLASS,
                  errors.shiftCharacteristics ? 'border-rose-400' : 'border-slate-300',
                )}
              />
              <FieldError id="shift-error" message={errors.shiftCharacteristics} />
            </div>
          </div>

          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            Privacy reminder: Share high-level workforce patterns only. Do not include
            individual employee names, identifiers, or medical conditions.
          </p>
        </div>
      );

    case 'objectives':
      return (
        <div className="space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">
              Wellness objectives{' '}
              <span className="font-normal text-slate-600">
                (select any that apply — {String(data.wellnessObjectives.length)}{' '}
                selected)
              </span>
            </legend>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {WELLNESS_OBJECTIVE_OPTIONS.map((option) => {
                const isSelected = data.wellnessObjectives.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors',
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                        : 'border-slate-200 bg-white font-medium text-slate-800 hover:border-emerald-200 hover:bg-slate-50',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        onToggleObjective(option.id);
                      }}
                      className="h-4 w-4 rounded accent-emerald-800"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="assessment-additional-priorities"
              className="block text-sm font-semibold text-slate-900"
            >
              Additional priorities{' '}
              <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <textarea
              id="assessment-additional-priorities"
              rows={3}
              value={data.additionalPriorities}
              onChange={(event) => {
                onUpdateField('additionalPriorities', event.target.value);
              }}
              placeholder="Share any additional goals or context (e.g. improving participation among remote staff)"
              aria-invalid={Boolean(errors.additionalPriorities)}
              aria-describedby={
                errors.additionalPriorities ? 'additional-priorities-error' : undefined
              }
              className={cn(
                INPUT_BASE_CLASS,
                errors.additionalPriorities ? 'border-rose-400' : 'border-slate-300',
              )}
            />
            <CharacterCount
              value={data.additionalPriorities}
              limit={ASSESSMENT_FIELD_LIMITS.additionalPriorities}
            />
            <FieldError
              id="additional-priorities-error"
              message={errors.additionalPriorities}
            />
          </div>
        </div>
      );

    case 'existing_programmes':
      return (
        <div className="space-y-6">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">
              Existing wellness programmes{' '}
              <span className="font-normal text-slate-600">(select all that apply)</span>
            </legend>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {EXISTING_PROGRAMME_OPTIONS.map((option) => {
                const isSelected = data.existingProgrammes.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors',
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                        : 'border-slate-200 bg-white font-medium text-slate-800 hover:border-emerald-200 hover:bg-slate-50',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        onToggleExistingProgramme(option.id);
                      }}
                      className="h-4 w-4 rounded accent-emerald-800"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="assessment-existing-notes"
              className="block text-sm font-semibold text-slate-900"
            >
              Describe existing programme or challenges{' '}
              <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <textarea
              id="assessment-existing-notes"
              rows={3}
              value={data.existingProgrammeNotes}
              onChange={(event) => {
                onUpdateField('existingProgrammeNotes', event.target.value);
              }}
              placeholder="e.g. Current annual check-up has low uptake among field staff, or OPD benefits are missing."
              aria-invalid={Boolean(errors.existingProgrammeNotes)}
              aria-describedby={
                errors.existingProgrammeNotes ? 'existing-notes-error' : undefined
              }
              className={cn(
                INPUT_BASE_CLASS,
                errors.existingProgrammeNotes ? 'border-rose-400' : 'border-slate-300',
              )}
            />
            <CharacterCount
              value={data.existingProgrammeNotes}
              limit={ASSESSMENT_FIELD_LIMITS.existingProgrammeNotes}
            />
            <FieldError
              id="existing-notes-error"
              message={errors.existingProgrammeNotes}
            />
          </div>
        </div>
      );

    case 'budget_duration':
      return (
        <div className="space-y-8">
          <div className="space-y-4">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">
                Budget preference{' '}
                <span className="font-normal text-slate-600">
                  (Currency: INR ₹ — optional)
                </span>
              </legend>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {BUDGET_MODE_OPTIONS.map((option) => {
                  const isSelected = data.budgetMode === option.id;
                  return (
                    <label
                      key={option.id}
                      className={cn(
                        'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 transition-colors',
                        isSelected
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-200 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="radio"
                        name="budgetMode"
                        value={option.id}
                        checked={isSelected}
                        onChange={() => {
                          onUpdateField('budgetMode', option.id);
                        }}
                        className="mt-0.5 h-4 w-4 accent-emerald-800"
                      />
                      <span className="space-y-0.5">
                        <span className="block text-sm font-semibold">
                          {option.label}
                        </span>
                        {option.description && (
                          <span className="block text-xs text-slate-600">
                            {option.description}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {data.budgetMode !== 'undecided' && (
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="assessment-budget-min"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    {data.budgetMode === 'per_employee_annual'
                      ? 'Approximate or minimum (₹ / employee / year)'
                      : 'Approximate or minimum total budget (₹)'}
                  </label>
                  <input
                    id="assessment-budget-min"
                    type="text"
                    inputMode="numeric"
                    value={data.budgetMinInr}
                    onChange={(event) => {
                      onUpdateField('budgetMinInr', event.target.value);
                    }}
                    placeholder={
                      data.budgetMode === 'per_employee_annual'
                        ? 'e.g. 2500'
                        : 'e.g. 500000'
                    }
                    aria-invalid={Boolean(errors.budgetMinInr)}
                    aria-describedby={
                      errors.budgetMinInr ? 'budget-min-error' : undefined
                    }
                    className={cn(
                      INPUT_BASE_CLASS,
                      errors.budgetMinInr ? 'border-rose-400' : 'border-slate-300',
                    )}
                  />
                  <FieldError id="budget-min-error" message={errors.budgetMinInr} />
                </div>

                <div>
                  <label
                    htmlFor="assessment-budget-max"
                    className="block text-sm font-semibold text-slate-900"
                  >
                    Upper range in INR (₹){' '}
                    <span className="font-normal text-slate-600">(optional)</span>
                  </label>
                  <input
                    id="assessment-budget-max"
                    type="text"
                    inputMode="numeric"
                    value={data.budgetMaxInr}
                    onChange={(event) => {
                      onUpdateField('budgetMaxInr', event.target.value);
                    }}
                    placeholder={
                      data.budgetMode === 'per_employee_annual'
                        ? 'e.g. 5000'
                        : 'e.g. 1200000'
                    }
                    aria-invalid={Boolean(errors.budgetMaxInr)}
                    aria-describedby={
                      errors.budgetMaxInr ? 'budget-max-error' : undefined
                    }
                    className={cn(
                      INPUT_BASE_CLASS,
                      errors.budgetMaxInr ? 'border-rose-400' : 'border-slate-300',
                    )}
                  />
                  <FieldError id="budget-max-error" message={errors.budgetMaxInr} />
                </div>
              </div>
            )}
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-slate-900">
              Preferred programme duration
            </legend>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {PROGRAMME_DURATION_OPTIONS.map((option) => {
                const isSelected = data.programmeDuration === option.id;
                return (
                  <label
                    key={option.id}
                    className={cn(
                      'flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3 text-center text-sm transition-colors',
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                        : 'border-slate-200 bg-white font-medium text-slate-800 hover:border-emerald-200 hover:bg-slate-50',
                    )}
                  >
                    <input
                      type="radio"
                      name="programmeDuration"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => {
                        onUpdateField('programmeDuration', option.id);
                      }}
                      className="h-4 w-4 accent-emerald-800"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      );

    case 'special_requirements':
      return (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="assessment-special-requirements"
              className="block text-sm font-semibold text-slate-900"
            >
              Special requirements, constraints, or expectations{' '}
              <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <p id="special-req-help" className="mt-0.5 text-xs text-slate-600">
              Share rollout windows, regional language needs, hybrid/on-site delivery
              preferences, or leadership expectations.
            </p>
            <textarea
              id="assessment-special-requirements"
              rows={5}
              value={data.specialRequirements}
              onChange={(event) => {
                onUpdateField('specialRequirements', event.target.value);
              }}
              placeholder="e.g. Prefer digital-first onboarding across 3 metro hubs and a Q2 rollout window."
              aria-invalid={Boolean(errors.specialRequirements)}
              aria-describedby={
                errors.specialRequirements
                  ? 'special-req-error special-req-help'
                  : 'special-req-help'
              }
              className={cn(
                INPUT_BASE_CLASS,
                errors.specialRequirements ? 'border-rose-400' : 'border-slate-300',
              )}
            />
            <CharacterCount
              value={data.specialRequirements}
              limit={ASSESSMENT_FIELD_LIMITS.specialRequirements}
            />
            <FieldError id="special-req-error" message={errors.specialRequirements} />
          </div>
        </div>
      );
  }
}
