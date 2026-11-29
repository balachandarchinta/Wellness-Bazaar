import type { ScenarioDataSource } from '../../hooks/useScenarios';
import type { ScenarioDatasetPreview as DatasetPreviewType } from '../../types/scenario';
import { downloadScenarioCsv } from '../../utils/csvExport';
import { Card } from '../Card';
import { DownloadIcon, ResetIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface ScenarioDatasetPreviewProps {
  readonly dataset: DatasetPreviewType;
  readonly activeSource: ScenarioDataSource;
  readonly onLoadSample: () => void;
  readonly onSeedFromAssessment: () => void;
}

const SOURCE_LABELS: Record<ScenarioDataSource, string> = {
  sample: 'Active inputs: Synthetic sample dataset',
  assessment: 'Active inputs: Seeded from your confirmed assessment',
  customised: 'Active inputs: Customised scenario parameters',
};

export function ScenarioDatasetPreview({
  dataset,
  activeSource,
  onLoadSample,
  onSeedFromAssessment,
}: ScenarioDatasetPreviewProps) {
  return (
    <section aria-labelledby="dataset-preview-heading">
      <Card className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="dataset-preview-heading"
                className="text-base font-bold text-slate-950"
              >
                Sample Worksheet Preview: {dataset.worksheetName}
              </h2>
              <StatusBadge label="Synthetic Data" tone="amber" />
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {dataset.syntheticDisclaimer}
            </p>
            <p className="text-xs font-medium text-emerald-800">
              {SOURCE_LABELS[activeSource]}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ResetIcon className="h-3.5 w-3.5" />
              <span>Load Sample Dataset</span>
            </button>

            <button
              type="button"
              onClick={onSeedFromAssessment}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-100"
            >
              <span>Use My Assessment</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadScenarioCsv(dataset.filename, dataset.columns, dataset.rows);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              <span>Download Sample CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                {dataset.columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-3.5 py-2.5 whitespace-nowrap"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {dataset.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="align-top">
                  {dataset.columns.map((column) => (
                    <td key={column} className="px-3.5 py-2.5 text-slate-700">
                      {row[column] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-600">
          Excel note: Downloaded CSV files use UTF-8 BOM encoding and formula-injection
          protection to open safely in Microsoft Excel. Direct binary <code>.xlsx</code>{' '}
          workbook upload parsing is intentionally deferred in this client-only prototype
          to avoid heavy third-party parser dependencies.
        </p>
      </Card>
    </section>
  );
}
