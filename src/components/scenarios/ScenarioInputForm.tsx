import type { SyntheticEvent } from 'react';
import {
  EXISTING_PROGRAMME_OPTIONS,
  PROGRAMME_DURATION_OPTIONS,
  WELLNESS_OBJECTIVE_OPTIONS,
} from '../../data/assessment';
import {
  FAMILY_COVERAGE_OPTIONS,
  OPD_REQUIREMENT_OPTIONS,
  OPD_SETTLEMENT_OPTIONS,
  PREVENTIVE_DELIVERY_OPTIONS,
  PREVENTIVE_SCREENING_OPTIONS,
  SCENARIO_BUDGET_MODE_OPTIONS,
} from '../../data/scenarios';
import { toggleExistingProgrammeSelection } from '../../domain/assessmentValidation';
import type { ProgrammeDuration, WellnessObjectiveId } from '../../types/assessment';
import type {
  FamilyCoverageMode,
  OpdSettlementPreference,
  PreventiveDeliveryPreference,
  PreventiveScreeningObjectiveId,
  ScenarioBudgetMode,
  ScenarioId,
  ScenarioInputsMap,
  ScenarioValidationErrors,
} from '../../types/scenario';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';
import { ResetIcon } from '../Icons';

interface ScenarioInputFormProps {
  readonly scenarioId: ScenarioId;
  readonly inputsByScenario: ScenarioInputsMap;
  readonly errors: ScenarioValidationErrors;
  readonly onUpdateInput: <T extends ScenarioId>(
    scenarioId: T,
    updater: (prev: ScenarioInputsMap[T]) => ScenarioInputsMap[T],
  ) => void;
  readonly onRecalculate: () => void;
  readonly onReset: () => void;
}

const INPUT_CLASS =
  'mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-700';

function FieldError({ id, message }: { readonly id: string; readonly message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={id} role="alert" className="mt-1 text-xs font-medium text-rose-700">
      {message}
    </p>
  );
}

function toggleArrayItem<T extends string>(items: readonly T[], value: T): readonly T[] {
  return items.includes(value)
    ? items.filter((item) => item !== value)
    : [...items, value];
}

export function ScenarioInputForm({
  scenarioId,
  inputsByScenario,
  errors,
  onUpdateInput,
  onRecalculate,
  onReset,
}: ScenarioInputFormProps) {
  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    onRecalculate();
  };

  const renderOrganisationAndEmployees = (
    orgLabel: string,
    employeeCount: string,
    employeeFieldLabel: string,
    onChangeOrgLabel: (value: string) => void,
    onChangeEmployeeCount: (value: string) => void,
  ) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <label
          htmlFor={`scenario-${scenarioId}-org`}
          className="block text-xs font-semibold text-slate-900 sm:text-sm"
        >
          Organisation / scenario label
        </label>
        <input
          id={`scenario-${scenarioId}-org`}
          type="text"
          value={orgLabel}
          onChange={(event) => {
            onChangeOrgLabel(event.target.value);
          }}
          aria-invalid={Boolean(errors.organisationLabel)}
          aria-describedby={errors.organisationLabel ? 'scenario-org-error' : undefined}
          className={cn(
            INPUT_CLASS,
            errors.organisationLabel ? 'border-rose-400' : 'border-slate-300',
          )}
        />
        <FieldError id="scenario-org-error" message={errors.organisationLabel} />
      </div>

      <div>
        <label
          htmlFor={`scenario-${scenarioId}-employees`}
          className="block text-xs font-semibold text-slate-900 sm:text-sm"
        >
          {employeeFieldLabel} <span className="text-rose-700">*</span>
        </label>
        <input
          id={`scenario-${scenarioId}-employees`}
          type="text"
          inputMode="numeric"
          value={employeeCount}
          onChange={(event) => {
            onChangeEmployeeCount(event.target.value);
          }}
          aria-required="true"
          aria-invalid={Boolean(errors.employeeCount)}
          aria-describedby={errors.employeeCount ? 'scenario-emp-error' : undefined}
          className={cn(
            INPUT_CLASS,
            errors.employeeCount ? 'border-rose-400' : 'border-slate-300',
          )}
        />
        <FieldError id="scenario-emp-error" message={errors.employeeCount} />
      </div>
    </div>
  );

  const renderBudgetAndDuration = (
    budgetMode: ScenarioBudgetMode,
    budgetAmountInr: string,
    duration: ProgrammeDuration,
    onChangeBudgetMode: (mode: ScenarioBudgetMode) => void,
    onChangeBudgetAmount: (amount: string) => void,
    onChangeDuration: (next: ProgrammeDuration) => void,
  ) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div>
        <label
          htmlFor={`scenario-${scenarioId}-budget-mode`}
          className="block text-xs font-semibold text-slate-900 sm:text-sm"
        >
          Budget mode (INR)
        </label>
        <select
          id={`scenario-${scenarioId}-budget-mode`}
          value={budgetMode}
          onChange={(event) => {
            const nextMode = event.target.value as ScenarioBudgetMode;
            onChangeBudgetMode(nextMode);
          }}
          className={cn(INPUT_CLASS, 'border-slate-300')}
        >
          {SCENARIO_BUDGET_MODE_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`scenario-${scenarioId}-budget-amount`}
          className="block text-xs font-semibold text-slate-900 sm:text-sm"
        >
          {budgetMode === 'total_programme'
            ? 'Total budget (₹ INR)'
            : 'Budget / employee / year (₹ INR)'}
        </label>
        <input
          id={`scenario-${scenarioId}-budget-amount`}
          type="text"
          inputMode="numeric"
          disabled={budgetMode === 'undecided'}
          value={budgetMode === 'undecided' ? '' : budgetAmountInr}
          onChange={(event) => {
            onChangeBudgetAmount(event.target.value);
          }}
          placeholder={
            budgetMode === 'undecided'
              ? 'Budget undecided'
              : budgetMode === 'total_programme'
                ? 'e.g. 1200000'
                : 'e.g. 3000'
          }
          aria-invalid={Boolean(errors.budgetAmountInr)}
          aria-describedby={errors.budgetAmountInr ? 'scenario-budget-error' : undefined}
          className={cn(
            INPUT_CLASS,
            budgetMode === 'undecided' &&
              'cursor-not-allowed bg-slate-100 text-slate-500',
            errors.budgetAmountInr ? 'border-rose-400' : 'border-slate-300',
          )}
        />
        <FieldError id="scenario-budget-error" message={errors.budgetAmountInr} />
      </div>

      <div>
        <label
          htmlFor={`scenario-${scenarioId}-duration`}
          className="block text-xs font-semibold text-slate-900 sm:text-sm"
        >
          Programme duration
        </label>
        <select
          id={`scenario-${scenarioId}-duration`}
          value={duration}
          onChange={(event) => {
            onChangeDuration(event.target.value as ProgrammeDuration);
          }}
          className={cn(INPUT_CLASS, 'border-slate-300')}
        >
          {PROGRAMME_DURATION_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  const renderScenarioFields = () => {
    switch (scenarioId) {
      case 'budget_led': {
        const input = inputsByScenario.budget_led;
        return (
          <div className="space-y-5">
            {renderOrganisationAndEmployees(
              input.organisationLabel,
              input.employeeCount,
              'Employee count',
              (value) => {
                onUpdateInput('budget_led', (prev) => ({
                  ...prev,
                  organisationLabel: value,
                }));
              },
              (value) => {
                onUpdateInput('budget_led', (prev) => ({
                  ...prev,
                  employeeCount: value,
                }));
              },
            )}

            {renderBudgetAndDuration(
              input.budgetMode,
              input.budgetAmountInr,
              input.programmeDuration,
              (mode) => {
                onUpdateInput('budget_led', (prev) => ({
                  ...prev,
                  budgetMode: mode,
                  budgetAmountInr: mode === 'undecided' ? '' : prev.budgetAmountInr,
                }));
              },
              (amount) => {
                onUpdateInput('budget_led', (prev) => ({
                  ...prev,
                  budgetAmountInr: amount,
                }));
              },
              (duration) => {
                onUpdateInput('budget_led', (prev) => ({
                  ...prev,
                  programmeDuration: duration,
                }));
              },
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="budget-led-locations"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Location count (optional)
                </label>
                <input
                  id="budget-led-locations"
                  type="text"
                  inputMode="numeric"
                  value={input.locationCount}
                  onChange={(event) => {
                    onUpdateInput('budget_led', (prev) => ({
                      ...prev,
                      locationCount: event.target.value,
                    }));
                  }}
                  aria-invalid={Boolean(errors.locationCount)}
                  aria-describedby={
                    errors.locationCount ? 'scenario-loc-error' : undefined
                  }
                  className={cn(
                    INPUT_CLASS,
                    errors.locationCount ? 'border-rose-400' : 'border-slate-300',
                  )}
                />
                <FieldError id="scenario-loc-error" message={errors.locationCount} />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="budget-led-distribution"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Workforce distribution (optional)
                </label>
                <input
                  id="budget-led-distribution"
                  type="text"
                  value={input.workforceDistribution}
                  onChange={(event) => {
                    onUpdateInput('budget_led', (prev) => ({
                      ...prev,
                      workforceDistribution: event.target.value,
                    }));
                  }}
                  className={cn(INPUT_CLASS, 'border-slate-300')}
                />
              </div>
            </div>

            <fieldset>
              <legend className="text-xs font-semibold text-slate-900 sm:text-sm">
                Wellness objectives ({String(input.wellnessObjectives.length)} selected)
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {WELLNESS_OBJECTIVE_OPTIONS.map((opt) => {
                  const checked = input.wellnessObjectives.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors',
                        checked
                          ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          onUpdateInput('budget_led', (prev) => ({
                            ...prev,
                            wellnessObjectives: toggleArrayItem<WellnessObjectiveId>(
                              prev.wellnessObjectives,
                              opt.id,
                            ),
                          }));
                        }}
                        className="h-4 w-4 accent-emerald-800"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
        );
      }

      case 'existing_programme': {
        const input = inputsByScenario.existing_programme;
        return (
          <div className="space-y-5">
            {renderOrganisationAndEmployees(
              input.organisationLabel,
              input.employeeCount,
              'Employee count',
              (value) => {
                onUpdateInput('existing_programme', (prev) => ({
                  ...prev,
                  organisationLabel: value,
                }));
              },
              (value) => {
                onUpdateInput('existing_programme', (prev) => ({
                  ...prev,
                  employeeCount: value,
                }));
              },
            )}

            {renderBudgetAndDuration(
              input.budgetMode,
              input.budgetAmountInr,
              input.programmeDuration,
              (mode) => {
                onUpdateInput('existing_programme', (prev) => ({
                  ...prev,
                  budgetMode: mode,
                  budgetAmountInr: mode === 'undecided' ? '' : prev.budgetAmountInr,
                }));
              },
              (amount) => {
                onUpdateInput('existing_programme', (prev) => ({
                  ...prev,
                  budgetAmountInr: amount,
                }));
              },
              (duration) => {
                onUpdateInput('existing_programme', (prev) => ({
                  ...prev,
                  programmeDuration: duration,
                }));
              },
            )}

            <fieldset>
              <legend className="text-xs font-semibold text-slate-900 sm:text-sm">
                Existing programme benefits
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {EXISTING_PROGRAMME_OPTIONS.map((opt) => {
                  const checked = input.existingProgrammes.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors',
                        checked
                          ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          onUpdateInput('existing_programme', (prev) => ({
                            ...prev,
                            existingProgrammes: toggleExistingProgrammeSelection(
                              prev.existingProgrammes,
                              opt.id,
                            ),
                          }));
                        }}
                        className="h-4 w-4 accent-emerald-800"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-xs font-semibold text-slate-900 sm:text-sm">
                Target wellness objectives ({String(input.wellnessObjectives.length)}{' '}
                selected)
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {WELLNESS_OBJECTIVE_OPTIONS.map((opt) => {
                  const checked = input.wellnessObjectives.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors',
                        checked
                          ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          onUpdateInput('existing_programme', (prev) => ({
                            ...prev,
                            wellnessObjectives: toggleArrayItem<WellnessObjectiveId>(
                              prev.wellnessObjectives,
                              opt.id,
                            ),
                          }));
                        }}
                        className="h-4 w-4 accent-emerald-800"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="existing-description"
                className="block text-xs font-semibold text-slate-900 sm:text-sm"
              >
                Existing programme description &amp; observed challenges (optional)
              </label>
              <textarea
                id="existing-description"
                rows={3}
                value={input.existingProgrammeDescription}
                onChange={(event) => {
                  onUpdateInput('existing_programme', (prev) => ({
                    ...prev,
                    existingProgrammeDescription: event.target.value,
                  }));
                }}
                className={cn(INPUT_CLASS, 'border-slate-300')}
              />
            </div>
          </div>
        );
      }

      case 'opd_led': {
        const input = inputsByScenario.opd_led;
        return (
          <div className="space-y-5">
            {renderOrganisationAndEmployees(
              input.organisationLabel,
              input.employeeCount,
              'Employee population',
              (value) => {
                onUpdateInput('opd_led', (prev) => ({
                  ...prev,
                  organisationLabel: value,
                }));
              },
              (value) => {
                onUpdateInput('opd_led', (prev) => ({
                  ...prev,
                  employeeCount: value,
                }));
              },
            )}

            {renderBudgetAndDuration(
              input.budgetMode,
              input.budgetAmountInr,
              input.programmeDuration,
              (mode) => {
                onUpdateInput('opd_led', (prev) => ({
                  ...prev,
                  budgetMode: mode,
                  budgetAmountInr: mode === 'undecided' ? '' : prev.budgetAmountInr,
                }));
              },
              (amount) => {
                onUpdateInput('opd_led', (prev) => ({
                  ...prev,
                  budgetAmountInr: amount,
                }));
              },
              (duration) => {
                onUpdateInput('opd_led', (prev) => ({
                  ...prev,
                  programmeDuration: duration,
                }));
              },
            )}

            <fieldset>
              <legend className="text-xs font-semibold text-slate-900 sm:text-sm">
                OPD benefit components
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {OPD_REQUIREMENT_OPTIONS.map((opt) => {
                  const checked = input.opdRequirements[opt.key];
                  return (
                    <label
                      key={opt.key}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors',
                        checked
                          ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          onUpdateInput('opd_led', (prev) => ({
                            ...prev,
                            opdRequirements: {
                              ...prev.opdRequirements,
                              [opt.key]: !prev.opdRequirements[opt.key],
                            },
                          }));
                        }}
                        className="h-4 w-4 accent-emerald-800"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="opd-family-coverage"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Family coverage assumption
                </label>
                <select
                  id="opd-family-coverage"
                  value={input.familyCoverage}
                  onChange={(event) => {
                    onUpdateInput('opd_led', (prev) => ({
                      ...prev,
                      familyCoverage: event.target.value as FamilyCoverageMode,
                    }));
                  }}
                  className={cn(INPUT_CLASS, 'border-slate-300')}
                >
                  {FAMILY_COVERAGE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="opd-settlement"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Wallet or reimbursement preference
                </label>
                <select
                  id="opd-settlement"
                  value={input.settlementPreference}
                  onChange={(event) => {
                    onUpdateInput('opd_led', (prev) => ({
                      ...prev,
                      settlementPreference: event.target.value as OpdSettlementPreference,
                    }));
                  }}
                  className={cn(INPUT_CLASS, 'border-slate-300')}
                >
                  {OPD_SETTLEMENT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        );
      }

      case 'preventive_health': {
        const input = inputsByScenario.preventive_health;
        return (
          <div className="space-y-5">
            {renderOrganisationAndEmployees(
              input.organisationLabel,
              input.employeeCount,
              'Employee count',
              (value) => {
                onUpdateInput('preventive_health', (prev) => ({
                  ...prev,
                  organisationLabel: value,
                }));
              },
              (value) => {
                onUpdateInput('preventive_health', (prev) => ({
                  ...prev,
                  employeeCount: value,
                }));
              },
            )}

            {renderBudgetAndDuration(
              input.budgetMode,
              input.budgetAmountInr,
              input.programmeDuration,
              (mode) => {
                onUpdateInput('preventive_health', (prev) => ({
                  ...prev,
                  budgetMode: mode,
                  budgetAmountInr: mode === 'undecided' ? '' : prev.budgetAmountInr,
                }));
              },
              (amount) => {
                onUpdateInput('preventive_health', (prev) => ({
                  ...prev,
                  budgetAmountInr: amount,
                }));
              },
              (duration) => {
                onUpdateInput('preventive_health', (prev) => ({
                  ...prev,
                  programmeDuration: duration,
                }));
              },
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="preventive-delivery"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Delivery requirement
                </label>
                <select
                  id="preventive-delivery"
                  value={input.deliveryPreference}
                  onChange={(event) => {
                    onUpdateInput('preventive_health', (prev) => ({
                      ...prev,
                      deliveryPreference: event.target
                        .value as PreventiveDeliveryPreference,
                    }));
                  }}
                  className={cn(INPUT_CLASS, 'border-slate-300')}
                >
                  {PREVENTIVE_DELIVERY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="preventive-locations"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Location count (optional)
                </label>
                <input
                  id="preventive-locations"
                  type="text"
                  inputMode="numeric"
                  value={input.locationCount}
                  onChange={(event) => {
                    onUpdateInput('preventive_health', (prev) => ({
                      ...prev,
                      locationCount: event.target.value,
                    }));
                  }}
                  aria-invalid={Boolean(errors.locationCount)}
                  aria-describedby={
                    errors.locationCount ? 'scenario-loc-error' : undefined
                  }
                  className={cn(
                    INPUT_CLASS,
                    errors.locationCount ? 'border-rose-400' : 'border-slate-300',
                  )}
                />
                <FieldError id="scenario-loc-error" message={errors.locationCount} />
              </div>

              <div>
                <label
                  htmlFor="preventive-distribution"
                  className="block text-xs font-semibold text-slate-900 sm:text-sm"
                >
                  Workforce distribution (optional)
                </label>
                <input
                  id="preventive-distribution"
                  type="text"
                  value={input.workforceDistribution}
                  onChange={(event) => {
                    onUpdateInput('preventive_health', (prev) => ({
                      ...prev,
                      workforceDistribution: event.target.value,
                    }));
                  }}
                  className={cn(INPUT_CLASS, 'border-slate-300')}
                />
              </div>
            </div>

            <fieldset>
              <legend className="text-xs font-semibold text-slate-900 sm:text-sm">
                Screening objectives ({String(input.screeningObjectives.length)} selected)
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {PREVENTIVE_SCREENING_OPTIONS.map((opt) => {
                  const checked = input.screeningObjectives.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors',
                        checked
                          ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          onUpdateInput('preventive_health', (prev) => ({
                            ...prev,
                            screeningObjectives:
                              toggleArrayItem<PreventiveScreeningObjectiveId>(
                                prev.screeningObjectives,
                                opt.id,
                              ),
                          }));
                        }}
                        className="h-4 w-4 accent-emerald-800"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="preventive-segments"
                className="block text-xs font-semibold text-slate-900 sm:text-sm"
              >
                Workforce segments (optional, aggregate logistics only)
              </label>
              <input
                id="preventive-segments"
                type="text"
                value={input.workforceSegments}
                onChange={(event) => {
                  onUpdateInput('preventive_health', (prev) => ({
                    ...prev,
                    workforceSegments: event.target.value,
                  }));
                }}
                placeholder="e.g. Metro hybrid offices; regional branch field teams"
                className={cn(INPUT_CLASS, 'border-slate-300')}
              />
            </div>
          </div>
        );
      }
    }
  };

  return (
    <section aria-labelledby="scenario-inputs-heading">
      <Card className="p-5 sm:p-6">
        <div className="mb-4 space-y-1 border-b border-slate-200 pb-4">
          <h2
            id="scenario-inputs-heading"
            className="text-base font-bold text-slate-950 sm:text-lg"
          >
            Scenario Parameters
          </h2>
          <p className="text-xs text-slate-600">
            Modify parameters below and select <strong>Recalculate Scenario</strong> to
            update outputs deterministically. Your confirmed Phase 3 assessment is never
            altered.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {renderScenarioFields()}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ResetIcon className="h-4 w-4" />
              <span>Reset Scenario</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              Recalculate Scenario
            </button>
          </div>
        </form>
      </Card>
    </section>
  );
}
