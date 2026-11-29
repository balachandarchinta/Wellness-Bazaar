import { describe, expect, it } from 'vitest';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import {
  INITIAL_TEMPLATE_FILTERS,
  PROGRAMME_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '../data/programmeTemplates';
import {
  computeTemplateSummary,
  countActiveTemplateFilters,
  filterProgrammeTemplates,
  formatMonthWindow,
  resolveProgrammeTemplate,
} from '../domain/templates/templateEngine';
import {
  MAX_TEMPLATE_SEARCH_LENGTH,
  sanitizeTemplateSearchQuery,
  validateProgrammeTemplate,
  validateTemplateDataset,
} from '../domain/templates/templateValidation';
import type { CatalogueService } from '../types/catalogue';
import type {
  ProgrammeDurationMonths,
  ProgrammeTemplate,
} from '../types/programmeTemplate';

describe('Phase 7 Wellness Programme Templates domain & validation', () => {
  it('validates the built-in 6-template dataset with zero issues and zero orphaned catalogue references', () => {
    const issues = validateTemplateDataset(
      PROGRAMME_TEMPLATES,
      CATALOGUE_SERVICES,
      TEMPLATE_CATEGORIES,
    );
    expect(issues).toEqual([]);
    expect(PROGRAMME_TEMPLATES).toHaveLength(6);
    expect(TEMPLATE_CATEGORIES).toHaveLength(6);

    for (const template of PROGRAMME_TEMPLATES) {
      expect(template.isIllustrative).toBe(true);
      const resolved = resolveProgrammeTemplate(template, CATALOGUE_SERVICES);
      expect(resolved.missingReferenceIds).toEqual([]);
      expect(resolved.validationIssues).toEqual([]);
      expect(resolved.coreComponents.length).toBeGreaterThanOrEqual(1);
    }

    const summary = computeTemplateSummary(
      PROGRAMME_TEMPLATES,
      PROGRAMME_TEMPLATES,
      TEMPLATE_CATEGORIES,
    );
    expect(summary.totalActiveTemplates).toBe(6);
    expect(summary.categoriesWithTemplatesCount).toBe(6);
    expect(summary.totalUniqueCatalogueServicesReferenced).toBeGreaterThanOrEqual(14);
    expect(summary.supportedDurations).toEqual([3, 6, 9, 12]);
  });

  it('detects missing or inactive catalogue references and duplicate component services', () => {
    const baseTemplate = PROGRAMME_TEMPLATES[0];
    const baseService = CATALOGUE_SERVICES[0];
    if (!baseTemplate || !baseService) {
      throw new Error('Expected base template and catalogue service.');
    }

    const [comp0, comp1, comp2] = baseTemplate.components;
    if (!comp0 || !comp1 || !comp2) {
      throw new Error('Expected at least 3 components in base template.');
    }

    const inactiveCatalogue: readonly CatalogueService[] = [
      ...CATALOGUE_SERVICES.slice(1),
      { ...baseService, status: 'inactive' },
    ];

    const brokenTemplate: ProgrammeTemplate = {
      ...baseTemplate,
      components: [
        {
          ...comp0,
          id: 'dup-id',
          catalogueServiceId: 'cat-does-not-exist',
        },
        {
          ...comp1,
          id: 'dup-id',
          catalogueServiceId: baseService.id,
        },
        {
          ...comp2,
          id: 'dup-service',
          catalogueServiceId: baseService.id,
        },
      ],
    };

    const issues = validateProgrammeTemplate(brokenTemplate, inactiveCatalogue);
    expect(issues.some((i) => i.message.includes('Missing catalogue service'))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes('is inactive'))).toBe(true);
    expect(issues.some((i) => i.message.includes('Duplicate component ID'))).toBe(true);
    expect(issues.some((i) => i.message.includes('Duplicate catalogue service'))).toBe(
      true,
    );

    const resolved = resolveProgrammeTemplate(brokenTemplate, inactiveCatalogue);
    expect(resolved.missingReferenceIds).toEqual(['cat-does-not-exist']);
  });

  it('detects invalid durations, out-of-bounds timelines, missing core components, and invalid dependencies', () => {
    const baseTemplate = PROGRAMME_TEMPLATES[0];
    if (!baseTemplate) {
      throw new Error('Expected base template.');
    }
    const comp0 = baseTemplate.components[0];
    if (!comp0) {
      throw new Error('Expected base component.');
    }

    const invalidConfigTemplate: ProgrammeTemplate = {
      ...baseTemplate,
      defaultDurationMonths: 6,
      supportedDurations: [12, 18 as ProgrammeDurationMonths],
      components: [
        {
          ...comp0,
          inclusionTier: 'optional',
          startMonth: 4,
          endMonth: 9,
          dependsOnComponentIds: [comp0.id, 'missing-dep'],
        },
      ],
      milestones: [
        {
          id: 'bad-milestone',
          month: 8,
          title: 'Too late',
          description: 'Exceeds 6-month duration.',
        },
      ],
    };

    const issues = validateProgrammeTemplate(invalidConfigTemplate, CATALOGUE_SERVICES);
    expect(
      issues.some((i) => i.message.includes('Supported durations must include')),
    ).toBe(true);
    expect(issues.some((i) => i.message.includes('Unsupported duration option'))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes('Invalid component month window'))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes('at least one core component'))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes('cannot depend on itself'))).toBe(true);
    expect(issues.some((i) => i.message.includes('does not match any component'))).toBe(
      true,
    );
    expect(issues.some((i) => i.message.includes('exceeds template duration'))).toBe(
      true,
    );
  });

  it('sanitizes untrusted search queries and formats month windows clearly', () => {
    expect(sanitizeTemplateSearchQuery('  preventive\u0000\n  camp  ')).toBe(
      'preventive camp',
    );
    expect(
      sanitizeTemplateSearchQuery('x'.repeat(MAX_TEMPLATE_SEARCH_LENGTH + 30)),
    ).toHaveLength(MAX_TEMPLATE_SEARCH_LENGTH);
    expect(formatMonthWindow(3, 3)).toBe('Month 3');
    expect(formatMonthWindow(1, 12)).toBe('Months 1–12');
  });

  it('searches by name, objective, tags, and resolved catalogue service names', () => {
    const byName = filterProgrammeTemplates(PROGRAMME_TEMPLATES, {
      ...INITIAL_TEMPLATE_FILTERS,
      searchQuery: 'OPD Access Programme',
    });
    expect(byName.map((t) => t.id)).toEqual(['tpl-opd-access']);

    const byObjective = filterProgrammeTemplates(PROGRAMME_TEMPLATES, {
      ...INITIAL_TEMPLATE_FILTERS,
      searchQuery: 'out-of-pocket outpatient',
    });
    expect(byObjective.map((t) => t.id)).toEqual(['tpl-opd-access']);

    const byResolvedCatalogueService = filterProgrammeTemplates(PROGRAMME_TEMPLATES, {
      ...INITIAL_TEMPLATE_FILTERS,
      searchQuery: 'Elder Care',
    });
    expect(byResolvedCatalogueService.map((t) => t.id)).toEqual([
      'tpl-chronic-care-support',
    ]);
  });

  it('filters by category, duration, delivery mode, combined filters, and excludes inactive templates', () => {
    const threeMonth = filterProgrammeTemplates(PROGRAMME_TEMPLATES, {
      ...INITIAL_TEMPLATE_FILTERS,
      durationMonths: 3,
    });
    expect(threeMonth.map((t) => t.id).sort()).toEqual([
      'tpl-fitness-lifestyle',
      'tpl-mental-wellness',
    ]);

    const combined = filterProgrammeTemplates(PROGRAMME_TEMPLATES, {
      ...INITIAL_TEMPLATE_FILTERS,
      durationMonths: 6,
      deliveryMode: 'home_collection',
      categoryId: 'chronic_care_support',
    });
    expect(combined.map((t) => t.id)).toEqual(['tpl-chronic-care-support']);

    const empty = filterProgrammeTemplates(PROGRAMME_TEMPLATES, {
      ...INITIAL_TEMPLATE_FILTERS,
      categoryId: 'opd_access',
      durationMonths: 3,
    });
    expect(empty).toEqual([]);

    const baseTemplate = PROGRAMME_TEMPLATES[0];
    if (!baseTemplate) {
      throw new Error('Expected base template.');
    }
    const withInactive: readonly ProgrammeTemplate[] = [
      ...PROGRAMME_TEMPLATES,
      { ...baseTemplate, id: 'tpl-inactive', status: 'inactive' },
    ];
    const activeOnly = filterProgrammeTemplates(withInactive, INITIAL_TEMPLATE_FILTERS);
    expect(activeOnly.some((t) => t.id === 'tpl-inactive')).toBe(false);

    expect(
      countActiveTemplateFilters({
        ...INITIAL_TEMPLATE_FILTERS,
        searchQuery: 'opd',
        categoryId: 'opd_access',
        durationMonths: 12,
      }),
    ).toBe(3);
  });
});
