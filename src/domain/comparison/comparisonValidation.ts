import type {
  ComparisonAddCheck,
  ComparisonSelectionStatus,
  ComparisonSelectionValidation,
} from '../../types/comparison';
import type { ProgrammeRecommendation } from '../../types/recommendation';

export const MIN_COMPARISON_PROGRAMMES = 2;
export const MAX_COMPARISON_PROGRAMMES = 3;

/**
 * Validates and reconciles comparison selection IDs against the current valid
 * recommendation set: deduplicates entries, removes stale/invalid IDs, and
 * enforces the comparison limit without silently hiding removals.
 */
export function reconcileComparisonSelection(
  selectedIds: readonly string[],
  availableRecommendations: readonly ProgrammeRecommendation[],
): ComparisonSelectionValidation {
  const validSet = new Set(availableRecommendations.map((item) => item.templateId));
  const seen = new Set<string>();
  const validIds: string[] = [];
  const removedIds: string[] = [];
  const duplicateIdsRemoved: string[] = [];
  let exceededLimit = false;

  for (const rawId of selectedIds) {
    const id = rawId.trim();
    if (!id || !validSet.has(id)) {
      if (id) {
        removedIds.push(id);
      }
      continue;
    }

    if (seen.has(id)) {
      duplicateIdsRemoved.push(id);
      continue;
    }

    seen.add(id);

    if (validIds.length >= MAX_COMPARISON_PROGRAMMES) {
      exceededLimit = true;
      continue;
    }

    validIds.push(id);
  }

  const notices: string[] = [];
  if (removedIds.length > 0) {
    notices.push(
      `Removed ${String(removedIds.length)} programme reference(s) no longer present in the current recommendation set.`,
    );
  }
  if (exceededLimit) {
    notices.push(
      `Comparison is limited to ${String(MAX_COMPARISON_PROGRAMMES)} programmes at a time for readability.`,
    );
  }

  const status: ComparisonSelectionStatus =
    validIds.length === 0
      ? 'empty'
      : validIds.length < MIN_COMPARISON_PROGRAMMES
        ? 'insufficient'
        : 'ready';

  return {
    validIds,
    removedIds,
    duplicateIdsRemoved,
    exceededLimit,
    status,
    notices,
  };
}

/**
 * Checks whether a programme template can be added to the active comparison selection.
 */
export function canAddToComparison(
  selectedIds: readonly string[],
  templateId: string,
  availableRecommendations: readonly ProgrammeRecommendation[],
): ComparisonAddCheck {
  const exists = availableRecommendations.some((item) => item.templateId === templateId);
  if (!exists) {
    return {
      allowed: false,
      reason: 'Selected programme is not available in the current recommendation set.',
    };
  }

  if (selectedIds.includes(templateId)) {
    return {
      allowed: false,
      reason: 'Programme is already in the comparison.',
    };
  }

  if (selectedIds.length >= MAX_COMPARISON_PROGRAMMES) {
    return {
      allowed: false,
      reason: `You can compare up to ${String(MAX_COMPARISON_PROGRAMMES)} programmes at once. Remove one to add another.`,
    };
  }

  return { allowed: true };
}
