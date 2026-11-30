import { useCallback, useMemo, useState } from 'react';
import {
  buildQuotationSnapshot,
  buildQuotationSourceFingerprint,
} from '../domain/quotation/quotationBuilder';
import type { AssessmentData } from '../types/assessment';
import type { CustomisedPackageState } from '../types/customisation';
import type { PackagePricingSummary } from '../types/pricing';
import type {
  QuotationLifecycleStatus,
  QuotationPresentation,
  QuotationSourceMode,
  QuotationVersionRecord,
} from '../types/quotation';
import type { ProgrammeRecommendation } from '../types/recommendation';
import type {
  ConsolidatedSegmentationSummary,
  SegmentedProgrammeState,
} from '../types/segmentation';

export type QuotationPresentationPatch = Partial<QuotationPresentation>;

export interface UseQuotationResult {
  readonly canGenerate: boolean;
  readonly canUsePhase11Source: boolean;
  readonly preferredSourceMode: QuotationSourceMode;
  readonly versions: readonly QuotationVersionRecord[];
  readonly activeVersion: QuotationVersionRecord | null;
  readonly latestVersion: QuotationVersionRecord | null;
  readonly isViewingHistoricalVersion: boolean;
  readonly isStale: boolean;
  readonly staleReason: string | null;
  readonly pendingSourceSwitchMode: QuotationSourceMode | null;
  readonly statusMessage: string | null;
  readonly requestSourceMode: (mode: QuotationSourceMode) => void;
  readonly dismissSourceSwitchPrompt: () => void;
  readonly generateQuotation: (sourceMode?: QuotationSourceMode) => boolean;
  readonly refreshQuotation: (options: {
    readonly preservePresentationEdits: boolean;
    readonly sourceMode?: QuotationSourceMode;
  }) => boolean;
  readonly updatePresentation: (patch: QuotationPresentationPatch) => void;
  readonly setLifecycleStatus: (status: QuotationLifecycleStatus) => void;
  readonly selectVersion: (versionNumber: number) => void;
  readonly resetPresentationToSnapshotDefaults: () => void;
}

/**
 * Session-only Phase 12 Quotation Lifecycle & Versioning hook.
 * Maintains immutable quotation snapshots alongside decoupled presentation edits,
 * detects upstream Phase 3/4/9/10/11 staleness without silently overwriting edits,
 * and preserves previous versions within the active browser session (zero persistence).
 */
export function useQuotation(
  assessmentData: AssessmentData,
  preferredRecommendation: ProgrammeRecommendation | null,
  phase10State: CustomisedPackageState | null,
  phase10Pricing: PackagePricingSummary | null,
  phase11State: SegmentedProgrammeState | null,
  phase11Consolidated: ConsolidatedSegmentationSummary | null,
): UseQuotationResult {
  const [preferredSourceMode, setPreferredSourceMode] =
    useState<QuotationSourceMode>('phase10_customised');
  const [requestedSwitchMode, setRequestedSwitchMode] =
    useState<QuotationSourceMode | null>(null);
  const [versions, setVersions] = useState<readonly QuotationVersionRecord[]>([]);
  const [selectedVersionNumber, setSelectedVersionNumber] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const canGenerate = Boolean(preferredRecommendation && phase10State && phase10Pricing);
  const canUsePhase11Source = Boolean(canGenerate && phase11State && phase11Consolidated);

  const latestVersion =
    versions.length > 0 ? (versions[versions.length - 1] ?? null) : null;

  const activeVersion = useMemo(() => {
    if (!latestVersion) {
      return null;
    }
    if (selectedVersionNumber === null) {
      return latestVersion;
    }
    return versions.find((v) => v.version === selectedVersionNumber) ?? latestVersion;
  }, [versions, latestVersion, selectedVersionNumber]);

  const isViewingHistoricalVersion =
    activeVersion !== null &&
    latestVersion !== null &&
    activeVersion.version !== latestVersion.version;

  // Compare latest snapshot fingerprint against live upstream state using its source mode
  const liveFingerprintForLatest = useMemo(() => {
    if (!latestVersion || !phase10State) {
      return null;
    }
    return buildQuotationSourceFingerprint(
      latestVersion.snapshot.sourceMode,
      assessmentData,
      phase10State,
      phase11State,
    );
  }, [latestVersion, assessmentData, phase10State, phase11State]);

  const isStale = Boolean(
    latestVersion &&
    (!canGenerate ||
      (liveFingerprintForLatest !== null &&
        liveFingerprintForLatest !== latestVersion.snapshot.sourceFingerprint)),
  );

  const staleReason = useMemo(() => {
    if (!isStale || !latestVersion) {
      return null;
    }
    if (!canGenerate) {
      return 'The underlying preferred programme was cleared or reset. Return to Phase 9/10 to re-select a programme before regenerating.';
    }
    return latestVersion.snapshot.sourceMode === 'phase11_segmented'
      ? 'Your Phase 11 workforce segmentation, tiers, or upstream assessment changed since this quotation was generated. Refresh to create a reconciled new version without losing your edits.'
      : 'Your Phase 10 customised package or upstream corporate assessment changed since this quotation was generated. Refresh to create a reconciled new version without losing your edits.';
  }, [isStale, latestVersion, canGenerate]);

  const pendingSourceSwitchMode = useMemo<QuotationSourceMode | null>(() => {
    if (!requestedSwitchMode || !latestVersion || !canGenerate) {
      return null;
    }
    if (requestedSwitchMode === 'phase11_segmented' && !canUsePhase11Source) {
      return null;
    }
    return latestVersion.snapshot.sourceMode !== requestedSwitchMode
      ? requestedSwitchMode
      : null;
  }, [requestedSwitchMode, latestVersion, canGenerate, canUsePhase11Source]);

  const requestSourceMode = useCallback((mode: QuotationSourceMode) => {
    setPreferredSourceMode(mode);
    setRequestedSwitchMode(mode);
  }, []);

  const dismissSourceSwitchPrompt = useCallback(() => {
    setRequestedSwitchMode(null);
  }, []);

  const generateQuotation = useCallback(
    (requestedMode?: QuotationSourceMode): boolean => {
      if (!preferredRecommendation || !phase10State || !phase10Pricing) {
        setStatusMessage(
          'Select and review a programme in Phase 10 before generating a quotation.',
        );
        return false;
      }

      const mode: QuotationSourceMode =
        requestedMode ??
        (canUsePhase11Source ? preferredSourceMode : 'phase10_customised');
      const resolvedMode: QuotationSourceMode =
        mode === 'phase11_segmented' && !canUsePhase11Source
          ? 'phase10_customised'
          : mode;

      setPreferredSourceMode(resolvedMode);

      const nextVersion = versions.length + 1;
      const { snapshot, defaultPresentation } = buildQuotationSnapshot({
        sourceMode: resolvedMode,
        assessmentData,
        preferredRecommendation,
        phase10State,
        phase10Pricing,
        phase11State,
        phase11Consolidated,
        version: nextVersion,
      });

      const record: QuotationVersionRecord = {
        version: nextVersion,
        status: 'generated',
        snapshot,
        presentation: defaultPresentation,
      };

      setVersions((prev) => [...prev, record]);
      setSelectedVersionNumber(nextVersion);
      setRequestedSwitchMode(null);
      setStatusMessage(
        `Generated indicative quotation v${String(nextVersion)} (${snapshot.referenceCode}) from ${resolvedMode === 'phase11_segmented' ? 'Phase 11 Segmented & Tiered Programme' : 'Phase 10 Customised Package'}.`,
      );
      return true;
    },
    [
      preferredRecommendation,
      phase10State,
      phase10Pricing,
      phase11State,
      phase11Consolidated,
      assessmentData,
      canUsePhase11Source,
      preferredSourceMode,
      versions.length,
    ],
  );

  const refreshQuotation = useCallback(
    ({
      preservePresentationEdits,
      sourceMode,
    }: {
      readonly preservePresentationEdits: boolean;
      readonly sourceMode?: QuotationSourceMode;
    }): boolean => {
      if (!preferredRecommendation || !phase10State || !phase10Pricing) {
        return false;
      }

      const targetMode: QuotationSourceMode =
        sourceMode ??
        latestVersion?.snapshot.sourceMode ??
        (canUsePhase11Source ? preferredSourceMode : 'phase10_customised');
      const resolvedMode: QuotationSourceMode =
        targetMode === 'phase11_segmented' && !canUsePhase11Source
          ? 'phase10_customised'
          : targetMode;

      setPreferredSourceMode(resolvedMode);

      const nextVersion = versions.length + 1;
      const { snapshot, defaultPresentation } = buildQuotationSnapshot({
        sourceMode: resolvedMode,
        assessmentData,
        preferredRecommendation,
        phase10State,
        phase10Pricing,
        phase11State,
        phase11Consolidated,
        version: nextVersion,
      });

      const hasCustomSummary =
        latestVersion !== null &&
        latestVersion.presentation.executiveSummary !==
          latestVersion.snapshot.defaultExecutiveSummary;

      const mergedPresentation: QuotationPresentation =
        preservePresentationEdits && latestVersion
          ? {
              ...defaultPresentation,
              programmeTitle: latestVersion.presentation.programmeTitle,
              executiveSummary: hasCustomSummary
                ? latestVersion.presentation.executiveSummary
                : defaultPresentation.executiveSummary,
              organisationDisplayName: latestVersion.presentation.organisationDisplayName,
              industryDisplay: latestVersion.presentation.industryDisplay,
              locationDisplay: latestVersion.presentation.locationDisplay,
              closingStatement: latestVersion.presentation.closingStatement,
              notes: latestVersion.presentation.notes,
              // Refresh pricing-linked assumptions & exclusions from updated snapshot to avoid stale math disclaimers
              assumptions: defaultPresentation.assumptions,
              exclusions: defaultPresentation.exclusions,
            }
          : defaultPresentation;

      const record: QuotationVersionRecord = {
        version: nextVersion,
        status: preservePresentationEdits ? 'revised' : 'generated',
        snapshot,
        presentation: mergedPresentation,
      };

      setVersions((prev) => [...prev, record]);
      setSelectedVersionNumber(nextVersion);
      setRequestedSwitchMode(null);
      setStatusMessage(
        preservePresentationEdits
          ? `Refreshed quotation to v${String(nextVersion)} with updated programme pricing while preserving your presentation copy.`
          : `Regenerated fresh quotation v${String(nextVersion)} from current programme configuration.`,
      );
      return true;
    },
    [
      preferredRecommendation,
      phase10State,
      phase10Pricing,
      phase11State,
      phase11Consolidated,
      assessmentData,
      latestVersion,
      canUsePhase11Source,
      preferredSourceMode,
      versions.length,
    ],
  );

  const updatePresentation = useCallback(
    (patch: QuotationPresentationPatch) => {
      if (!latestVersion) {
        return;
      }
      setVersions((prev) =>
        prev.map((record) =>
          record.version === latestVersion.version
            ? {
                ...record,
                status:
                  record.status === 'ready_for_export'
                    ? 'revised'
                    : record.status === 'generated'
                      ? 'revised'
                      : record.status,
                presentation: {
                  ...record.presentation,
                  ...patch,
                },
              }
            : record,
        ),
      );
      setSelectedVersionNumber(latestVersion.version);
      setStatusMessage(null);
    },
    [latestVersion],
  );

  const setLifecycleStatus = useCallback(
    (status: QuotationLifecycleStatus) => {
      if (!latestVersion) {
        return;
      }
      setVersions((prev) =>
        prev.map((record) =>
          record.version === latestVersion.version ? { ...record, status } : record,
        ),
      );
      if (status === 'ready_for_export') {
        setStatusMessage(
          `Quotation v${String(latestVersion.version)} marked Ready for Export / Print.`,
        );
      }
    },
    [latestVersion],
  );

  const selectVersion = useCallback((versionNumber: number) => {
    setSelectedVersionNumber(versionNumber);
    setStatusMessage(null);
  }, []);

  const resetPresentationToSnapshotDefaults = useCallback(() => {
    if (!latestVersion) {
      return;
    }
    setVersions((prev) =>
      prev.map((record) =>
        record.version === latestVersion.version
          ? {
              ...record,
              status: 'generated',
              presentation: {
                ...record.presentation,
                programmeTitle: `${record.snapshot.corporate.packageName} — Indicative Corporate Proposal`,
                executiveSummary: record.snapshot.defaultExecutiveSummary,
                organisationDisplayName: record.snapshot.corporate.organisationName,
                industryDisplay: record.snapshot.corporate.industry,
                locationDisplay: record.snapshot.corporate.locationLabel,
                assumptions: record.snapshot.defaultAssumptions,
                exclusions: record.snapshot.defaultExclusions,
                notes: '',
              },
            }
          : record,
      ),
    );
    setStatusMessage(
      `Restored default presentation copy for v${String(latestVersion.version)}.`,
    );
  }, [latestVersion]);

  return {
    canGenerate,
    canUsePhase11Source,
    preferredSourceMode,
    versions,
    activeVersion,
    latestVersion,
    isViewingHistoricalVersion,
    isStale,
    staleReason,
    pendingSourceSwitchMode,
    statusMessage,
    requestSourceMode,
    dismissSourceSwitchPrompt,
    generateQuotation,
    refreshQuotation,
    updatePresentation,
    setLifecycleStatus,
    selectVersion,
    resetPresentationToSnapshotDefaults,
  };
}
