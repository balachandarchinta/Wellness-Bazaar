import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import {
  CATALOGUE_CATEGORIES,
  CATALOGUE_SERVICES,
  INITIAL_CATALOGUE_FILTERS,
} from '../data/catalogue';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import {
  buildCatalogueContextSnapshot,
  computeCatalogueSummary,
  countActiveCatalogueFilters,
  filterCatalogueServices,
} from '../domain/catalogue/catalogueEngine';
import {
  MAX_CATALOGUE_SEARCH_LENGTH,
  sanitizeCatalogueSearchQuery,
  validateCatalogueDataset,
} from '../domain/catalogue/catalogueValidation';
import type {
  CatalogueCategoryDefinition,
  CatalogueCategoryId,
  CatalogueService,
} from '../types/catalogue';

describe('Phase 6 Wellness Catalogue domain & data integrity', () => {
  it('validates the built-in catalogue dataset with zero integrity issues across all 9 categories', () => {
    const issues = validateCatalogueDataset(CATALOGUE_SERVICES, CATALOGUE_CATEGORIES);
    expect(issues).toEqual([]);
    expect(CATALOGUE_CATEGORIES).toHaveLength(9);

    const summary = computeCatalogueSummary(
      CATALOGUE_SERVICES,
      CATALOGUE_SERVICES,
      CATALOGUE_CATEGORIES,
    );
    expect(summary.totalActiveServices).toBe(CATALOGUE_SERVICES.length);
    expect(summary.categoriesWithServicesCount).toBe(9);
    expect(summary.totalCategoriesCount).toBe(9);
    expect(summary.serviceTypesCount).toBeGreaterThanOrEqual(6);

    for (const service of CATALOGUE_SERVICES) {
      expect(service.isIllustrative).toBe(true);
    }

    // Confirms indicativePrice is optional (at least one service omits it while others include it)
    expect(CATALOGUE_SERVICES.some((s) => s.indicativePrice === undefined)).toBe(true);
    expect(CATALOGUE_SERVICES.some((s) => s.indicativePrice !== undefined)).toBe(true);
  });

  it('detects invalid dataset entries such as duplicate IDs and unknown categories', () => {
    const baseService = CATALOGUE_SERVICES[0];
    if (!baseService) {
      throw new Error('Expected base catalogue service.');
    }

    const malformedServices: readonly CatalogueService[] = [
      baseService,
      {
        ...baseService,
        categoryId: 'unknown_category' as CatalogueCategoryId,
        tags: [],
      },
    ];

    const issues = validateCatalogueDataset(malformedServices, CATALOGUE_CATEGORIES);
    expect(issues.some((issue) => issue.message.includes('Duplicate service ID'))).toBe(
      true,
    );
    expect(issues.some((issue) => issue.message.includes('Unknown category ID'))).toBe(
      true,
    );
    expect(issues.some((issue) => issue.field === 'tags')).toBe(true);
  });

  it('sanitizes untrusted search queries by stripping control characters and enforcing max length', () => {
    expect(sanitizeCatalogueSearchQuery('  tele\u0000consult\n\t  GP  ')).toBe(
      'tele consult GP',
    );
    const overlong = 'a'.repeat(MAX_CATALOGUE_SEARCH_LENGTH + 40);
    expect(sanitizeCatalogueSearchQuery(overlong)).toHaveLength(
      MAX_CATALOGUE_SEARCH_LENGTH,
    );
  });

  it('searches across service name, description, category name, and tags with multi-word matching', () => {
    const byName = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      searchQuery: 'Teleconsultation',
    });
    expect(byName.some((s) => s.id === 'cat-pc-gp-teleconsult')).toBe(true);

    const byTag = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      searchQuery: 'flu shot',
    });
    expect(byTag.map((s) => s.id)).toEqual(['cat-opd-vaccination']);

    const byCategory = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      searchQuery: 'Chronic Care',
    });
    expect(byCategory.length).toBeGreaterThanOrEqual(2);
    expect(byCategory.every((s) => s.categoryId === 'chronic_care')).toBe(true);

    const byMultiToken = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      searchQuery: 'dental vision',
    });
    expect(byMultiToken.map((s) => s.id)).toEqual(['cat-opd-dental-vision']);
  });

  it('filters by category, delivery mode, service type, family applicability, and combined filters', () => {
    const opdOnly = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      categoryId: 'opd_services',
    });
    expect(opdOnly.length).toBeGreaterThanOrEqual(3);
    expect(opdOnly.every((s) => s.categoryId === 'opd_services')).toBe(true);

    const combined = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      categoryId: 'diagnostics',
      deliveryMode: 'home_collection',
      familyApplicability: 'employee_and_dependents',
    });
    expect(combined.map((s) => s.id)).toEqual(['cat-diag-lab-home']);

    const empty = filterCatalogueServices(CATALOGUE_SERVICES, {
      ...INITIAL_CATALOGUE_FILTERS,
      categoryId: 'mental_wellness',
      deliveryMode: 'home_collection',
    });
    expect(empty).toEqual([]);

    expect(
      countActiveCatalogueFilters({
        ...INITIAL_CATALOGUE_FILTERS,
        searchQuery: 'eap',
        categoryId: 'mental_wellness',
        familyApplicability: 'employee_and_dependents',
      }),
    ).toBe(3);
  });

  it('excludes inactive services by default and supports data-driven category extensions', () => {
    const baseService = CATALOGUE_SERVICES[0];
    if (!baseService) {
      throw new Error('Expected base catalogue service.');
    }

    const extendedCategories: readonly CatalogueCategoryDefinition[] = [
      ...CATALOGUE_CATEGORIES,
      {
        id: 'ergonomics_custom' as CatalogueCategoryId,
        name: 'Ergonomics Extension',
        shortName: 'Ergonomics',
        description: 'Custom category test.',
        subcategories: ['Desk setup'],
      },
    ];

    const customServices: readonly CatalogueService[] = [
      { ...baseService, id: 'inactive-svc', status: 'inactive' },
      {
        ...baseService,
        id: 'custom-cat-svc',
        name: 'Ergonomic Workstation Review',
        categoryId: 'ergonomics_custom' as CatalogueCategoryId,
      },
    ];

    const activeResults = filterCatalogueServices(
      customServices,
      {
        ...INITIAL_CATALOGUE_FILTERS,
        categoryId: 'ergonomics_custom' as CatalogueCategoryId,
      },
      extendedCategories,
    );
    expect(activeResults.map((s) => s.id)).toEqual(['custom-cat-svc']);

    const allActive = filterCatalogueServices(
      customServices,
      INITIAL_CATALOGUE_FILTERS,
      extendedCategories,
    );
    expect(allActive.some((s) => s.id === 'inactive-svc')).toBe(false);
  });

  it('builds a read-only corporate wellness context snapshot without mutating assessment or profile', () => {
    const assessment = {
      ...INITIAL_ASSESSMENT_DATA,
      organisationName: 'Horizon Tech',
      employeeCount: '800',
      wellnessObjectives: ['preventive_screening', 'mental_wellbeing'] as const,
      existingProgrammes: ['insurance_linked'] as const,
      budgetMode: 'per_employee_annual' as const,
      budgetMinInr: '2500',
      budgetMaxInr: '4000',
      programmeDuration: '12_months' as const,
    };

    const profile = analyseWellnessNeeds(assessment);
    const snapshot = buildCatalogueContextSnapshot(assessment, profile);

    expect(snapshot.organisationLabel).toBe('Horizon Tech');
    expect(snapshot.workforceSizeLabel).toContain('800');
    expect(snapshot.objectives).toEqual([
      'Preventive health screening',
      'Mental wellbeing',
    ]);
    expect(snapshot.primaryPriorities.length).toBeGreaterThanOrEqual(1);
    expect(snapshot.existingProgrammesSummary).toMatch(/insurance/i);
    expect(assessment.organisationName).toBe('Horizon Tech');
  });
});
