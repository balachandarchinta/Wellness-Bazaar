import type { WellnessNeedsProfile } from '../../types/analysis';
import type { AssessmentData } from '../../types/assessment';
import { analyseExistingProgrammeContext, analyseProgrammeCoverage } from './gapAnalysis';
import {
  generateExecutiveSummary,
  generateLimitations,
  generatePlanningConsiderations,
} from './narrativeAndPlanning';
import { generatePriorities } from './prioritisation';
import { analyseConstraints, analyseWorkforceContext } from './workforceAndConstraints';

/**
 * Deterministic, pure, UI-independent Phase 4 Wellness Needs Analysis engine.
 * Derives an explainable WellnessNeedsProfile directly from Phase 3 AssessmentData
 * without mutating input data or introducing external API calls.
 */
export function analyseWellnessNeeds(data: AssessmentData): WellnessNeedsProfile {
  const workforceContext = analyseWorkforceContext(data);
  const existingProgrammeContext = analyseExistingProgrammeContext(data);
  const coverageAnalysis = analyseProgrammeCoverage(data);
  const constraints = analyseConstraints(data, workforceContext);
  const priorities = generatePriorities(data, coverageAnalysis, workforceContext);

  const primaryPriorities = priorities.filter((item) => item.priority === 'high');
  const secondaryPriorities = priorities.filter((item) => item.priority === 'moderate');
  const exploratoryAreas = priorities.filter((item) => item.priority === 'exploratory');

  const executiveSummary = generateExecutiveSummary(
    data,
    workforceContext,
    priorities,
    coverageAnalysis,
    existingProgrammeContext,
  );
  const planningConsiderations = generatePlanningConsiderations(
    data,
    workforceContext,
    coverageAnalysis,
    priorities,
  );
  const limitations = generateLimitations(data, workforceContext, coverageAnalysis);

  return {
    executiveSummary,
    workforceContext,
    priorities,
    primaryPriorities,
    secondaryPriorities,
    exploratoryAreas,
    coverageAnalysis,
    existingProgrammeContext,
    constraints,
    planningConsiderations,
    limitations,
  };
}
