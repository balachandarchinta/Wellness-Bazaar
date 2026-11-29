import type {
  PackageComparisonModel,
  ServiceInclusionState,
} from '../../types/comparison';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

function renderInclusionBadge(state: ServiceInclusionState | undefined) {
  if (state === 'core') {
    return (
      <StatusBadge label="Core" tone="emerald" className="px-2 py-0.5 text-[11px]" />
    );
  }
  if (state === 'optional') {
    return (
      <StatusBadge label="Optional" tone="amber" className="px-2 py-0.5 text-[11px]" />
    );
  }
  return <span className="text-xs text-slate-400">Not included</span>;
}

interface ComparisonServiceMatrixProps {
  readonly comparison: PackageComparisonModel;
  readonly onInspectCatalogueService: (serviceId: string) => void;
}

export function ComparisonServiceMatrix({
  comparison,
  onInspectCatalogueService,
}: ComparisonServiceMatrixProps) {
  return (
    <section aria-labelledby="service-matrix-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2
            id="service-matrix-heading"
            className="text-sm font-bold tracking-wide text-slate-700 uppercase"
          >
            Core vs. Optional Service Coverage Matrix ({comparison.serviceMatrix.length})
          </h2>
          <p className="text-xs text-slate-600">
            Resolved directly from Phase 6 Catalogue and Phase 7 Templates. Select any
            service to inspect full coverage details.
          </p>
        </div>
      </div>

      {/* Desktop Matrix Table */}
      <Card className="hidden overflow-hidden p-0 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-bold tracking-wide text-slate-700 uppercase"
                >
                  Catalogue Service
                </th>
                {comparison.columns.map((col) => (
                  <th
                    key={col.templateId}
                    scope="col"
                    className="border-l border-slate-200 px-4 py-3 text-center text-xs font-bold text-slate-900"
                  >
                    #{col.rank} {col.templateName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {comparison.serviceMatrix.map((row) => (
                <tr key={row.serviceId} className="hover:bg-slate-50/70">
                  <th scope="row" className="px-4 py-3 text-left font-normal">
                    <button
                      type="button"
                      onClick={() => {
                        onInspectCatalogueService(row.serviceId);
                      }}
                      className="text-left text-xs font-bold text-emerald-900 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-950"
                    >
                      {row.serviceName}
                    </button>
                    <p className="text-[11px] text-slate-600">{row.categoryName}</p>
                  </th>
                  {comparison.columns.map((col) => (
                    <td
                      key={col.templateId}
                      className="border-l border-slate-200 px-4 py-3 text-center"
                    >
                      {renderInclusionBadge(row.inclusionByTemplateId[col.templateId])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Stacked Service Cards */}
      <div className="space-y-2.5 md:hidden">
        {comparison.serviceMatrix.map((row) => (
          <Card key={row.serviceId} className="space-y-2.5 p-4">
            <div>
              <button
                type="button"
                onClick={() => {
                  onInspectCatalogueService(row.serviceId);
                }}
                className="text-left text-sm font-bold text-emerald-900 underline decoration-emerald-700/40 underline-offset-2"
              >
                {row.serviceName}
              </button>
              <p className="text-xs text-slate-600">{row.categoryName}</p>
            </div>
            <dl className="space-y-1.5 border-t border-slate-100 pt-2 text-xs">
              {comparison.columns.map((col) => (
                <div
                  key={col.templateId}
                  className="flex items-center justify-between gap-2"
                >
                  <dt className="font-medium text-slate-700">
                    #{col.rank} {col.templateName}
                  </dt>
                  <dd>
                    {renderInclusionBadge(row.inclusionByTemplateId[col.templateId])}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        ))}
      </div>
    </section>
  );
}
