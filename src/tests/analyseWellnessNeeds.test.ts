import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import type { AssessmentData } from '../types/assessment';

const SAMPLE_ASSESSMENT: AssessmentData = {
  ...INITIAL_ASSESSMENT_DATA,
  organisationName: 'Apex HealthWorks',
  industry: 'Technology',
  employeeCount: '500',
  locationScope: 'multi',
  locationCount: '3',
  workforceType: 'mixed',
  ageDistribution: 'Mostly 25-40 years',
  workforceDistribution: 'Hybrid across 3 metro offices',
  shiftCharacteristics: 'Rotational support shifts',
  wellnessObjectives: ['preventive_screening', 'mental_wellbeing', 'opd_support'],
  existingProgrammes: ['fitness_programme', 'mental_wellbeing_programme'],
  existingProgrammeNotes: 'Mental wellbeing helpline has low awareness.',
  budgetMode: 'per_employee_annual',
  budgetMinInr: '2500',
  budgetMaxInr: '5000',
  programmeDuration: '12_months',
  specialRequirements: 'Prefer Q2 digital launch across all 3 offices.',
};

describe('analyseWellnessNeeds deterministic analysis engine', () => {
  it('is strictly deterministic and does not mutate input assessment data', () => {
    const snapshot = structuredClone(SAMPLE_ASSESSMENT);
    const first = analyseWellnessNeeds(SAMPLE_ASSESSMENT);
    const second = analyseWellnessNeeds(SAMPLE_ASSESSMENT);

    expect(first).toEqual(second);
    expect(SAMPLE_ASSESSMENT).toEqual(snapshot);
  });

  it('interprets only provided workforce attributes without fabricating missing context', () => {
    const minimal: AssessmentData = {
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '80',
    };

    const profile = analyseWellnessNeeds(minimal);

    expect(profile.workforceContext.employeeCount).toBe(80);
    expect(profile.workforceContext.populationBand).toBe('small');
    expect(profile.workforceContext.providedAttributes).toHaveLength(1);
    expect(profile.workforceContext.missingAttributes.length).toBeGreaterThanOrEqual(3);
    expect(profile.priorities[0]?.priority).toBe('exploratory');
    expect(profile.limitations.some((item) => item.id === 'no-budget')).toBe(true);
    expect(profile.limitations.some((item) => item.id === 'no-objectives-selected')).toBe(
      true,
    );
  });

  it('classifies existing coverage accurately using cautious, non-definitive language', () => {
    // 1. Direct match vs unreported coverage
    const mixedProfile = analyseWellnessNeeds(SAMPLE_ASSESSMENT);
    const mentalRow = mixedProfile.coverageAnalysis.find(
      (item) => item.objectiveId === 'mental_wellbeing',
    );
    const preventiveRow = mixedProfile.coverageAnalysis.find(
      (item) => item.objectiveId === 'preventive_screening',
    );
    expect(mentalRow?.status).toBe('existing_coverage_indicated');
    expect(mentalRow?.statusLabel).toBe('Existing coverage indicated');
    expect(preventiveRow?.status).toBe('coverage_not_reported');
    expect(preventiveRow?.statusLabel).toBe('Coverage not reported');

    // 2. Explicit "No existing programme" -> Reported gap
    const noProgProfile = analyseWellnessNeeds({
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '300',
      wellnessObjectives: ['preventive_screening'],
      existingProgrammes: ['none'],
    });
    expect(noProgProfile.coverageAnalysis[0]?.status).toBe('reported_gap');
    expect(noProgProfile.coverageAnalysis[0]?.statusLabel).toBe('Reported gap');

    // 3. "Not sure" or broad "Basic wellness programme" -> Requires clarification
    const unsureProfile = analyseWellnessNeeds({
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '300',
      wellnessObjectives: ['opd_support'],
      existingProgrammes: ['not_sure'],
    });
    expect(unsureProfile.coverageAnalysis[0]?.status).toBe('requires_clarification');
    expect(unsureProfile.coverageAnalysis[0]?.statusLabel).toBe('Requires clarification');

    const basicProfile = analyseWellnessNeeds({
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '300',
      wellnessObjectives: ['preventive_screening'],
      existingProgrammes: ['basic_wellness'],
    });
    expect(basicProfile.coverageAnalysis[0]?.status).toBe('requires_clarification');
  });

  it('prioritises unaddressed core objectives above covered ones with supporting evidence and rationale', () => {
    const profile = analyseWellnessNeeds(SAMPLE_ASSESSMENT);

    expect(profile.primaryPriorities.map((item) => item.objectiveId)).toContain(
      'preventive_screening',
    );
    expect(profile.primaryPriorities.map((item) => item.objectiveId)).toContain(
      'opd_support',
    );
    expect(profile.secondaryPriorities.map((item) => item.objectiveId)).toContain(
      'mental_wellbeing',
    );

    for (const item of profile.priorities) {
      expect(item.rationale.length).toBeGreaterThan(20);
      expect(item.supportingInputs.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('generates grounded executive summary, constraints, planning considerations, and limitations', () => {
    const profile = analyseWellnessNeeds(SAMPLE_ASSESSMENT);

    expect(profile.executiveSummary.organisationLabel).toBe(
      'Apex HealthWorks (Technology)',
    );
    expect(profile.executiveSummary.narrativeParagraphs).toHaveLength(3);
    expect(profile.executiveSummary.narrativeParagraphs.join(' ')).toContain(
      '500 employees',
    );
    expect(profile.executiveSummary.narrativeParagraphs.join(' ')).toContain(
      '₹2,500 – ₹5,000',
    );

    expect(profile.constraints.map((c) => c.id)).toEqual(
      expect.arrayContaining([
        'budget',
        'duration',
        'scale_locations',
        'workforce_profile',
        'special_requirements',
      ]),
    );

    expect(profile.planningConsiderations.map((c) => c.id)).toEqual(
      expect.arrayContaining([
        'multi-location-delivery',
        'digital-shift-accessibility',
        'coverage-clarification',
        'budget-phasing',
        'annual-cadence',
        'special-requirements-alignment',
      ]),
    );

    expect(profile.limitations.some((l) => l.id === 'hr-reported-scope')).toBe(true);
  });

  it('adapts duration and undecided budget considerations appropriately for short pilots', () => {
    const pilotProfile = analyseWellnessNeeds({
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '120',
      wellnessObjectives: ['fitness_activity', 'nutrition', 'other'],
      additionalPriorities: 'Ergonomic desk assessments',
      budgetMode: 'undecided',
      programmeDuration: '3_months',
    });

    expect(
      pilotProfile.planningConsiderations.some((item) => item.id === 'duration-focus'),
    ).toBe(true);
    expect(
      pilotProfile.planningConsiderations.some((item) => item.id === 'budget-guardrails'),
    ).toBe(true);
    expect(pilotProfile.exploratoryAreas.map((item) => item.objectiveId)).toContain(
      'other',
    );
  });
});
