import type { QuotationPresentationPatch } from '../../hooks/useQuotation';
import type { QuotationPresentation } from '../../types/quotation';
import { Card } from '../Card';
import { ResetIcon } from '../Icons';

interface QuotationEditorPanelProps {
  readonly presentation: QuotationPresentation;
  readonly isReadOnly: boolean;
  readonly onUpdate: (patch: QuotationPresentationPatch) => void;
  readonly onResetCopy: () => void;
  readonly onReturnToLatest: () => void;
}

function parseLines(raw: string): readonly string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Presentation-only quotation editor.
 * Strictly decoupled from Phase 10/11 programme configuration and pricing snapshots.
 */
export function QuotationEditorPanel({
  presentation,
  isReadOnly,
  onUpdate,
  onResetCopy,
  onReturnToLatest,
}: QuotationEditorPanelProps) {
  return (
    <Card
      as="section"
      aria-labelledby="quotation-editor-heading"
      className="space-y-4 border-slate-200 bg-white p-5 print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 id="quotation-editor-heading" className="text-sm font-bold text-slate-950">
            Edit Quotation Presentation
          </h2>
          <p className="text-xs text-slate-600">
            Customise presentation wording without changing Phase 10/11 configuration or
            calculated pricing.
          </p>
        </div>

        {!isReadOnly && (
          <button
            type="button"
            onClick={onResetCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <ResetIcon className="h-3.5 w-3.5" />
            <span>Reset Copy</span>
          </button>
        )}
      </div>

      {isReadOnly && (
        <div
          role="status"
          className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950"
        >
          <p className="font-semibold">
            Viewing an earlier read-only snapshot. Return to the latest version to edit
            presentation copy.
          </p>
          <button
            type="button"
            onClick={onReturnToLatest}
            className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
          >
            Switch to Latest Version
          </button>
        </div>
      )}

      <div className="space-y-3 text-xs">
        <div>
          <label
            htmlFor="quote-programme-title"
            className="mb-1 block font-semibold text-slate-700"
          >
            Programme title
          </label>
          <input
            id="quote-programme-title"
            type="text"
            disabled={isReadOnly}
            value={presentation.programmeTitle}
            onChange={(event) => {
              onUpdate({ programmeTitle: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quote-org-name"
              className="mb-1 block font-semibold text-slate-700"
            >
              Organisation display name
            </label>
            <input
              id="quote-org-name"
              type="text"
              disabled={isReadOnly}
              value={presentation.organisationDisplayName}
              onChange={(event) => {
                onUpdate({ organisationDisplayName: event.target.value });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="quote-industry"
              className="mb-1 block font-semibold text-slate-700"
            >
              Industry (optional)
            </label>
            <input
              id="quote-industry"
              type="text"
              disabled={isReadOnly}
              placeholder="e.g. Information Technology"
              value={presentation.industryDisplay}
              onChange={(event) => {
                onUpdate({ industryDisplay: event.target.value });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="quote-location"
            className="mb-1 block font-semibold text-slate-700"
          >
            Group location display
          </label>
          <input
            id="quote-location"
            type="text"
            disabled={isReadOnly}
            value={presentation.locationDisplay}
            onChange={(event) => {
              onUpdate({ locationDisplay: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="quote-exec-summary"
            className="mb-1 block font-semibold text-slate-700"
          >
            Programme summary (Page 1)
          </label>
          <textarea
            id="quote-exec-summary"
            rows={3}
            disabled={isReadOnly}
            value={presentation.executiveSummary}
            onChange={(event) => {
              onUpdate({ executiveSummary: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="quote-assumptions"
            className="mb-1 block font-semibold text-slate-700"
          >
            Key assumptions (one per line, Page 2)
          </label>
          <textarea
            id="quote-assumptions"
            rows={4}
            disabled={isReadOnly}
            value={presentation.assumptions.join('\n')}
            onChange={(event) => {
              onUpdate({ assumptions: parseLines(event.target.value) });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="quote-exclusions"
            className="mb-1 block font-semibold text-slate-700"
          >
            Important exclusions (one per line, Page 2)
          </label>
          <textarea
            id="quote-exclusions"
            rows={4}
            disabled={isReadOnly}
            value={presentation.exclusions.join('\n')}
            onChange={(event) => {
              onUpdate({ exclusions: parseLines(event.target.value) });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="quote-closing"
            className="mb-1 block font-semibold text-slate-700"
          >
            Closing statement (Page 3)
          </label>
          <textarea
            id="quote-closing"
            rows={2}
            disabled={isReadOnly}
            value={presentation.closingStatement}
            onChange={(event) => {
              onUpdate({ closingStatement: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="quote-notes"
            className="mb-1 block font-semibold text-slate-700"
          >
            Additional notes (optional, shown on Page 3 when filled)
          </label>
          <textarea
            id="quote-notes"
            rows={2}
            disabled={isReadOnly}
            placeholder="e.g. Proposed rollout window or internal stakeholder notes"
            value={presentation.notes}
            onChange={(event) => {
              onUpdate({ notes: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 disabled:bg-slate-50 disabled:text-slate-500"
          />
        </div>
      </div>
    </Card>
  );
}
