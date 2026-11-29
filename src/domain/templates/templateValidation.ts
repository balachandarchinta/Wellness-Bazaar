import { CATALOGUE_SERVICES, DELIVERY_MODE_OPTIONS } from '../../data/catalogue';
import { CADENCE_OPTIONS, TEMPLATE_CATEGORIES } from '../../data/programmeTemplates';
import type { CatalogueDeliveryMode, CatalogueService } from '../../types/catalogue';
import type {
  ProgrammeDurationMonths,
  ProgrammeTemplate,
  ScheduleCadence,
  TemplateCategoryDefinition,
  TemplateCategoryId,
  TemplateValidationIssue,
} from '../../types/programmeTemplate';
import { sanitizeText } from '../inputValidation';

export const MAX_TEMPLATE_SEARCH_LENGTH = 120;

const VALID_DURATIONS = new Set<number>([3, 6, 9, 12]);
const VALID_DELIVERY_MODES = new Set<string>(
  DELIVERY_MODE_OPTIONS.map((item) => item.id),
);
const VALID_CADENCES = new Set<string>(CADENCE_OPTIONS.map((item) => item.id));

export function sanitizeTemplateSearchQuery(rawQuery: string): string {
  return sanitizeText(rawQuery).slice(0, MAX_TEMPLATE_SEARCH_LENGTH);
}

export function isValidTemplateCategoryId(
  value: string,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): value is TemplateCategoryId {
  return categories.some((category) => category.id === value);
}

export function isValidDurationMonths(value: number): value is ProgrammeDurationMonths {
  return VALID_DURATIONS.has(value);
}

export function isValidTemplateDeliveryMode(
  value: string,
): value is CatalogueDeliveryMode {
  return VALID_DELIVERY_MODES.has(value);
}

export function isValidScheduleCadence(value: string): value is ScheduleCadence {
  return VALID_CADENCES.has(value);
}

/**
 * Validates a single ProgrammeTemplate for structural soundness, duration rules,
 * timeline bounds, component uniqueness, dependencies, and active catalogue references.
 */
export function validateProgrammeTemplate(
  template: ProgrammeTemplate,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): readonly TemplateValidationIssue[] {
  const issues: TemplateValidationIssue[] = [];
  const categoryIds = new Set<string>(categories.map((item) => item.id));
  const catalogueMap = new Map<string, CatalogueService>(
    catalogueServices.map((service) => [service.id, service]),
  );

  if (template.id.trim().length === 0) {
    issues.push({ field: 'id', message: 'Template ID must not be empty.' });
  }

  if (template.name.trim().length === 0) {
    issues.push({
      templateId: template.id,
      field: 'name',
      message: 'Template name must not be empty.',
    });
  }

  if (!categoryIds.has(template.categoryId)) {
    issues.push({
      templateId: template.id,
      field: 'categoryId',
      message: `Unknown template category "${template.categoryId}".`,
    });
  }

  if (template.objectives.length === 0) {
    issues.push({
      templateId: template.id,
      field: 'objectives',
      message: 'Template must define at least one programme objective.',
    });
  }

  if (!isValidDurationMonths(template.defaultDurationMonths)) {
    issues.push({
      templateId: template.id,
      field: 'defaultDurationMonths',
      message: `Unsupported default duration (${String(template.defaultDurationMonths)} months).`,
    });
  }

  if (template.supportedDurations.length === 0) {
    issues.push({
      templateId: template.id,
      field: 'supportedDurations',
      message: 'Template must specify at least one supported duration.',
    });
  } else {
    for (const duration of template.supportedDurations) {
      if (!isValidDurationMonths(duration)) {
        issues.push({
          templateId: template.id,
          field: 'supportedDurations',
          message: `Unsupported duration option (${String(duration)} months).`,
        });
      }
    }
    if (!template.supportedDurations.includes(template.defaultDurationMonths)) {
      issues.push({
        templateId: template.id,
        field: 'supportedDurations',
        message: 'Supported durations must include the default duration.',
      });
    }
  }

  if (template.components.length === 0) {
    issues.push({
      templateId: template.id,
      field: 'components',
      message: 'Template must contain at least one service component.',
    });
  }

  const componentIds = new Set<string>();
  const referencedServiceIds = new Set<string>();
  let coreCount = 0;

  for (const component of template.components) {
    if (component.id.trim().length === 0) {
      issues.push({
        templateId: template.id,
        field: 'components.id',
        message: 'Component ID must not be empty.',
      });
    } else if (componentIds.has(component.id)) {
      issues.push({
        templateId: template.id,
        componentId: component.id,
        field: 'components.id',
        message: `Duplicate component ID "${component.id}".`,
      });
    } else {
      componentIds.add(component.id);
    }

    if (component.inclusionTier === 'core') {
      coreCount += 1;
    }

    // Catalogue referential integrity
    const resolvedService = catalogueMap.get(component.catalogueServiceId);
    if (!resolvedService) {
      issues.push({
        templateId: template.id,
        componentId: component.id,
        field: 'catalogueServiceId',
        message: `Missing catalogue service reference "${component.catalogueServiceId}".`,
      });
    } else if (resolvedService.status !== 'active') {
      issues.push({
        templateId: template.id,
        componentId: component.id,
        field: 'catalogueServiceId',
        message: `Referenced catalogue service "${component.catalogueServiceId}" is inactive.`,
      });
    }

    // Component service uniqueness within template
    if (referencedServiceIds.has(component.catalogueServiceId)) {
      issues.push({
        templateId: template.id,
        componentId: component.id,
        field: 'catalogueServiceId',
        message: `Duplicate catalogue service "${component.catalogueServiceId}" within template.`,
      });
    } else {
      referencedServiceIds.add(component.catalogueServiceId);
    }

    // Timeline month bounds validation
    if (
      !Number.isInteger(component.startMonth) ||
      !Number.isInteger(component.endMonth) ||
      component.startMonth < 1 ||
      component.endMonth < component.startMonth ||
      component.endMonth > template.defaultDurationMonths
    ) {
      issues.push({
        templateId: template.id,
        componentId: component.id,
        field: 'timeline',
        message: `Invalid component month window (${String(component.startMonth)}–${String(component.endMonth)}) for ${String(template.defaultDurationMonths)}-month template.`,
      });
    }

    if (!isValidScheduleCadence(component.cadence)) {
      issues.push({
        templateId: template.id,
        componentId: component.id,
        field: 'cadence',
        message: `Invalid cadence "${String(component.cadence)}".`,
      });
    }
  }

  if (template.components.length > 0 && coreCount === 0) {
    issues.push({
      templateId: template.id,
      field: 'components',
      message: 'Template must include at least one core component.',
    });
  }

  // Dependency validation (second pass once all componentIds are known)
  for (const component of template.components) {
    if (!component.dependsOnComponentIds) {
      continue;
    }
    for (const depId of component.dependsOnComponentIds) {
      if (depId === component.id) {
        issues.push({
          templateId: template.id,
          componentId: component.id,
          field: 'dependsOnComponentIds',
          message: `Component "${component.id}" cannot depend on itself.`,
        });
      } else if (!componentIds.has(depId)) {
        issues.push({
          templateId: template.id,
          componentId: component.id,
          field: 'dependsOnComponentIds',
          message: `Dependency "${depId}" does not match any component in template.`,
        });
      }
    }
  }

  // Milestone validation
  const milestoneIds = new Set<string>();
  for (const milestone of template.milestones) {
    if (milestoneIds.has(milestone.id)) {
      issues.push({
        templateId: template.id,
        field: 'milestones',
        message: `Duplicate milestone ID "${milestone.id}".`,
      });
    } else {
      milestoneIds.add(milestone.id);
    }

    if (
      !Number.isInteger(milestone.month) ||
      milestone.month < 1 ||
      milestone.month > template.defaultDurationMonths
    ) {
      issues.push({
        templateId: template.id,
        field: 'milestones',
        message: `Milestone "${milestone.id}" month (${String(milestone.month)}) exceeds template duration (${String(template.defaultDurationMonths)} months).`,
      });
    }
  }

  if (template.limitations.length === 0) {
    issues.push({
      templateId: template.id,
      field: 'limitations',
      message: 'Template must document at least one limitation.',
    });
  }

  return issues;
}

/**
 * Validates an entire dataset of programme templates, checking dataset-level
 * ID uniqueness and per-template composition/referential rules.
 */
export function validateTemplateDataset(
  templates: readonly ProgrammeTemplate[],
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): readonly TemplateValidationIssue[] {
  const issues: TemplateValidationIssue[] = [];
  const templateIds = new Set<string>();

  for (const template of templates) {
    if (template.id.trim().length > 0) {
      if (templateIds.has(template.id)) {
        issues.push({
          templateId: template.id,
          field: 'id',
          message: `Duplicate template ID "${template.id}".`,
        });
      } else {
        templateIds.add(template.id);
      }
    }

    issues.push(...validateProgrammeTemplate(template, catalogueServices, categories));
  }

  return issues;
}
