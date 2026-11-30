import { useState } from 'react';
import { Card } from '../components/Card';
import { ArrowLeftIcon, CheckIcon, ResetIcon } from '../components/Icons';
import { QuotationDocumentPreview } from '../components/quotation/QuotationDocumentPreview';
import { QuotationEditorPanel } from '../components/quotation/QuotationEditorPanel';
import { StatusBadge } from '../components/StatusBadge';
import { formatInrAmount } from '../domain/pricing/pricingEngine';
import type { UseQuotationResult } from '../hooks/useQuotation';
import type { QuotationLifecycleStatus, QuotationSourceMode } from '../types/quotation';
import { cn } from '../utils/classNames';

interface QuotationPageProps {
  readonly appName: string;
  readonly quotation: UseQuotationResult;
  readonly onBackToSegmentation: () => void;
  readonly onBackToCustomisation: () => void;
  readonly onBackToComparison: () => void;
}

const PHASE12_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenarios', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'done' },
  { id: 'templates', label: 'Templates', status: 'done' },
  { id: 'recommendations', label: 'Recommendations', status: 'done' },
  { id: 'compare', label: 'Comparison', status: 'done' },
  { id: 'customise', label: 'Customise', status: 'done' },
  { id: 'segment', label: 'Segments & Tiers', status: 'done' },
  { id: 'quote', label: 'Indicative Quote', status: 'current' },
] as const;

const LIFECYCLE_BADGES: Readonly<
  Record<
    QuotationLifecycleStatus,
    { readonly label: string; readonly tone: 'slate' | 'emerald' | 'amber' }
  >
> = {
  draft: { label: 'Draft', tone: 'slate' },
  generated: { label: 'Generated', tone: 'emerald' },
  revised: { label: 'Revised', tone: 'amber' },
  ready_for_export: { label: 'Ready for Export', tone: 'emerald' },
};

export function QuotationPage({
  appName,
  quotation,
  onBackToSegmentation,
  onBackToCustomisation,
  onBackToComparison,
}: QuotationPageProps) {
  const [showEditor, setShowEditor] = useState(true);
  const [selectedSourceMode, setSelectedSourceMode] = useState<QuotationSourceMode>(
    quotation.activeVersion?.snapshot.sourceMode ?? quotation.preferredSourceMode,
  );

  const { activeVersion, latestVersion } = quotation;

  const handlePrint = () => {
    if (latestVersion && !quotation.isViewingHistoricalVersion) {
      quotation.setLifecycleStatus('ready_for_export');
    }
    if (typeof window.print === 'function') {
      window.print();
    }
  };

  const handleSourceSwitch = (nextMode: QuotationSourceMode) => {
    setSelectedSourceMode(nextMode);
    if (!activeVersion) {
      return;
    }
    if (activeVersion.snapshot.sourceMode !== nextMode) {
      quotation.refreshQuotation({
        preservePresentationEdits: false,
        sourceMode: nextMode,
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 print:m-0 print:max-w-none print:space-y-0 print:p-0">
      {/* Workspace Header (hidden in print) */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between print:hidden">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToSegmentation}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Segments &amp; Tiers</span>
            </button>
            <button
              type="button"
              onClick={onBackToCustomisation}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Package Customisation</span>
            </button>
            <button
              type="button"
              onClick={onBackToComparison}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Comparison</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Indicative Quotation Generator
            </h1>
            <StatusBadge label="Step 11 · Quote & Print" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Review, tailor presentation copy, and print or save as PDF a concise 3-page{' '}
            {appName} indicative corporate wellness quotation directly from your
            configured Phase 10 or Phase 11 programme.
          </p>
        </div>

        {activeVersion && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowEditor((prev) => !prev);
              }}
              aria-expanded={showEditor}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              {showEditor ? 'Hide Editor' : 'Edit Presentation Copy'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              Print / Save PDF (3 Pages)
            </button>
          </div>
        )}
      </div>

      {/* Journey Progression (hidden in print) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5 print:hidden">
        <nav aria-label="Quotation generator progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE12_JOURNEY_STEPS.map((step, index) => (
              <li
                key={step.id}
                aria-current={step.status === 'current' ? 'step' : undefined}
                className="flex items-center gap-2"
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5',
                    step.status === 'current'
                      ? 'border-emerald-700 bg-emerald-800 text-white'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-950',
                  )}
                >
                  {step.status === 'done' ? (
                    <CheckIcon className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <span className="font-bold text-emerald-100">
                      {String(index + 1)}
                    </span>
                  )}
                  <span>{step.label}</span>
                </span>
                {index < PHASE12_JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Empty / Recovery State when no Phase 10 programme exists */}
      {!quotation.canGenerate && !activeVersion ? (
        <Card
          as="section"
          className="border-amber-200 bg-amber-50/40 p-8 text-center print:hidden"
        >
          <div className="mx-auto max-w-lg space-y-3">
            <h2 className="text-lg font-bold text-slate-950">
              Configure a Programme Before Generating an Indicative Quotation
            </h2>
            <p className="text-sm leading-relaxed text-slate-700">
              No active Phase 10 customised package or Phase 11 segmented offering is
              currently selected. Select a preferred programme in Phase 9 Comparison and
              review it in Phase 10 Customisation first.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBackToCustomisation}
                className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                Go to Package Customisation
              </button>
              <button
                type="button"
                onClick={onBackToComparison}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                Return to Package Comparison
              </button>
            </div>
          </div>
        </Card>
      ) : !activeVersion ? (
        /* Ready-to-Generate Draft State */
        <Card
          as="section"
          className="space-y-4 border-emerald-200 bg-white p-6 text-center print:hidden"
        >
          <div className="mx-auto max-w-xl space-y-3">
            <StatusBadge label="Draft · Ready to Generate" tone="slate" />
            <h2 className="text-lg font-bold text-slate-950">
              Generate Your 3-Page Indicative Corporate Quotation
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Choose whether to generate from your Phase 10 customised corporate package
              or your Phase 11 workforce-segmented &amp; tiered offering. Quotations are
              held in session memory only and are not stored in a database.
            </p>

            {quotation.canUsePhase11Source && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  aria-pressed={selectedSourceMode === 'phase10_customised'}
                  onClick={() => {
                    setSelectedSourceMode('phase10_customised');
                  }}
                  className={cn(
                    'rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
                    selectedSourceMode === 'phase10_customised'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  Phase 10 Customised Package
                </button>
                <button
                  type="button"
                  aria-pressed={selectedSourceMode === 'phase11_segmented'}
                  onClick={() => {
                    setSelectedSourceMode('phase11_segmented');
                  }}
                  className={cn(
                    'rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
                    selectedSourceMode === 'phase11_segmented'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  Phase 11 Segmented &amp; Tiered Programme
                </button>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  quotation.generateQuotation(selectedSourceMode);
                }}
                className="rounded-xl bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                Generate Indicative Quotation
              </button>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Lifecycle, Source Mode, Versioning & Stale Reconciliation Bar (hidden in print) */}
          <Card
            as="section"
            aria-label="Quotation version and controls"
            className="space-y-3 border-slate-200 bg-white p-4 sm:p-5 print:hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={`v${String(activeVersion.version)} · ${LIFECYCLE_BADGES[activeVersion.status].label}`}
                  tone={LIFECYCLE_BADGES[activeVersion.status].tone}
                />
                <span className="font-mono text-xs font-bold text-slate-900">
                  {activeVersion.snapshot.referenceCode}
                </span>
                <span className="text-xs text-slate-600">
                  ·{' '}
                  {activeVersion.snapshot.sourceMode === 'phase11_segmented'
                    ? 'Source: Phase 11 Segmented & Tiered'
                    : 'Source: Phase 10 Customised Package'}{' '}
                  ·{' '}
                  <strong className="text-slate-900">
                    {formatInrAmount(
                      activeVersion.snapshot.investment.totalIndicativeCostInr,
                    )}
                  </strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Source switcher */}
                {quotation.canUsePhase11Source && (
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="quote-source-select"
                      className="text-xs font-semibold text-slate-600"
                    >
                      Source:
                    </label>
                    <select
                      id="quote-source-select"
                      value={activeVersion.snapshot.sourceMode}
                      onChange={(event) => {
                        const mode =
                          event.target.value === 'phase11_segmented'
                            ? 'phase11_segmented'
                            : 'phase10_customised';
                        handleSourceSwitch(mode);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                    >
                      <option value="phase10_customised">
                        Phase 10 Customised Package
                      </option>
                      <option value="phase11_segmented">
                        Phase 11 Segmented &amp; Tiered
                      </option>
                    </select>
                  </div>
                )}

                {/* Session Version History Selector */}
                {quotation.versions.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="quote-version-select"
                      className="text-xs font-semibold text-slate-600"
                    >
                      Version:
                    </label>
                    <select
                      id="quote-version-select"
                      value={String(activeVersion.version)}
                      onChange={(event) => {
                        const num = Number(event.target.value);
                        if (!Number.isNaN(num)) {
                          quotation.selectVersion(num);
                        }
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                    >
                      {quotation.versions.map((ver) => (
                        <option key={ver.version} value={String(ver.version)}>
                          v{String(ver.version)} ({LIFECYCLE_BADGES[ver.status].label}
                          {ver.version === latestVersion?.version ? ' · Latest' : ''})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {!quotation.isViewingHistoricalVersion &&
                  activeVersion.status !== 'ready_for_export' && (
                    <button
                      type="button"
                      onClick={() => {
                        quotation.setLifecycleStatus('ready_for_export');
                      }}
                      className="rounded-lg border border-emerald-700/40 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-100"
                    >
                      Mark Ready for Export
                    </button>
                  )}
              </div>
            </div>

            {/* Non-destructive source switch prompt when opened from a different phase */}
            {quotation.pendingSourceSwitchMode && (
              <div
                role="status"
                className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950 sm:flex-row sm:items-center sm:justify-between"
              >
                <p>
                  You opened Quotation from{' '}
                  <strong>
                    {quotation.pendingSourceSwitchMode === 'phase11_segmented'
                      ? 'Phase 11 Segmented & Tiered Programme'
                      : 'Phase 10 Customised Package'}
                  </strong>
                  , while your latest snapshot (v{String(latestVersion?.version ?? 1)})
                  uses{' '}
                  <strong>
                    {latestVersion?.snapshot.sourceMode === 'phase11_segmented'
                      ? 'Phase 11 Segmented & Tiered'
                      : 'Phase 10 Customised Package'}
                  </strong>
                  . Existing edits were preserved.
                </p>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (quotation.pendingSourceSwitchMode) {
                        quotation.refreshQuotation({
                          preservePresentationEdits: true,
                          sourceMode: quotation.pendingSourceSwitchMode,
                        });
                      }
                    }}
                    className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
                  >
                    Generate v{String(quotation.versions.length + 1)} from{' '}
                    {quotation.pendingSourceSwitchMode === 'phase11_segmented'
                      ? 'Phase 11'
                      : 'Phase 10'}
                  </button>
                  <button
                    type="button"
                    onClick={quotation.dismissSourceSwitchPrompt}
                    className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-100"
                  >
                    Keep Current Source
                  </button>
                </div>
              </div>
            )}

            {/* Stale Source Configuration Banner */}
            {quotation.isStale && quotation.staleReason && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <p className="font-bold">Quotation Out of Sync with Programme</p>
                  <p>{quotation.staleReason}</p>
                </div>
                {quotation.canGenerate && (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        quotation.refreshQuotation({
                          preservePresentationEdits: true,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
                    >
                      <ResetIcon className="h-3.5 w-3.5" />
                      <span>Refresh &amp; Keep Copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        quotation.refreshQuotation({
                          preservePresentationEdits: false,
                        });
                      }}
                      className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                    >
                      Regenerate Fresh
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Status announcement */}
            {quotation.statusMessage && (
              <p
                role="status"
                aria-live="polite"
                className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-950"
              >
                {quotation.statusMessage}
              </p>
            )}

            <p className="text-[11px] text-slate-500">
              Session-only workspace: quotation versions exist only in this active browser
              session and are not permanently stored. Use{' '}
              <strong>Print / Save PDF (3 Pages)</strong> to export a clean 3-page
              document without application navigation or editor controls.
            </p>
          </Card>

          {/* Main Split Workspace: Optional Editor Panel + Clean 3-Page Printable Quotation */}
          <div
            className={cn(
              'grid grid-cols-1 items-start gap-6 print:block',
              showEditor ? 'lg:grid-cols-12' : '',
            )}
          >
            {showEditor && (
              <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-4 print:hidden">
                <QuotationEditorPanel
                  presentation={activeVersion.presentation}
                  isReadOnly={quotation.isViewingHistoricalVersion}
                  onUpdate={quotation.updatePresentation}
                  onResetCopy={quotation.resetPresentationToSnapshotDefaults}
                  onReturnToLatest={() => {
                    if (latestVersion) {
                      quotation.selectVersion(latestVersion.version);
                    }
                  }}
                />
              </div>
            )}

            <div className={cn('min-w-0', showEditor ? 'lg:col-span-8' : '')}>
              <QuotationDocumentPreview
                appName={appName}
                snapshot={activeVersion.snapshot}
                presentation={activeVersion.presentation}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
