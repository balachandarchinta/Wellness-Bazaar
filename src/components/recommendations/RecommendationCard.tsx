import {
  formatDurationLabel,
  getTemplateCategoryName,
} from '../../domain/templates/templateEngine';
import type {
  ProgrammeRecommendation,
  RecommendationClassification,
} from '../../types/recommendation';
import { Card } from '../Card';
import { ArrowRightIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

function getClassificationTone(
  classification: RecommendationClassification,
): 'emerald' | 'amber' | 'slate' {
  if (classification === 'strong_alignment' || classification === 'good_alignment') {
    return 'emerald';
  }
  if (classification === 'partial_alignment') {
    return 'amber';
  }
  return 'slate';
}

interface RecommendationCardProps {
  readonly recommendation: ProgrammeRecommendation;
  readonly onExplore: (templateId: string) => void;
}

export function RecommendationCard({
  recommendation,
  onExplore,
}: RecommendationCardProps) {
  const { template, coreComponents, optionalComponents } =
    recommendation.resolvedTemplate;
  const supportedDurationsLabel = template.supportedDurations
    .map((m) => formatDurationLabel(m))
    .join(', ');

  return (
    <Card
      as="article"
      className="flex h-full flex-col justify-between gap-4 p-5 transition-colors hover:border-emerald-300 sm:p-6"
    >
      <div className="space-y-3.5">
        {/* Top row: Rank + Classification + Transparent Score */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
              Rank #{recommendation.rank}
            </span>
            <StatusBadge
              label={recommendation.classificationLabel}
              tone={getClassificationTone(recommendation.classification)}
              className="px-2.5 py-0.5 text-[11px]"
            />
          </div>

          <div className="text-right">
            <p className="text-sm font-bold text-slate-950">
              {recommendation.overallScore !== null
                ? `${String(recommendation.overallScore)} / 100`
                : 'Clarification needed'}
            </p>
            <p className="text-[11px] text-slate-600">
              {recommendation.assessedDimensionCount} of{' '}
              {recommendation.totalDimensionCount} dimensions assessed
            </p>
          </div>
        </div>

        {/* Name & Category */}
        <div className="space-y-1">
          <h3 className="text-lg font-bold leading-snug text-slate-950">
            {recommendation.templateName}
          </h3>
          <p className="text-xs font-medium text-emerald-800">
            {getTemplateCategoryName(recommendation.categoryId)} · Default{' '}
            {formatDurationLabel(template.defaultDurationMonths)}
          </p>
        </div>

        {/* Concise explanation */}
        <p className="text-sm leading-relaxed text-slate-700">
          {recommendation.shortExplanation}
        </p>

        {/* Primary Matched Objectives */}
        {recommendation.matchedObjectiveLabels.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
              Matched Objectives
            </p>
            <div className="flex flex-wrap gap-1.5">
              {recommendation.matchedObjectiveLabels.slice(0, 4).map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-950"
                >
                  {label}
                </span>
              ))}
              {recommendation.matchedObjectiveLabels.length > 4 && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                  +{recommendation.matchedObjectiveLabels.length - 4} more
                </span>
              )}
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            No direct objective match mapped yet—review details for clarifications.
          </p>
        )}

        {/* Composition & Duration summary */}
        <dl className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center">
          <div>
            <dt className="text-[11px] font-semibold text-slate-600 uppercase">Core</dt>
            <dd className="mt-0.5 text-base font-bold text-emerald-900">
              {coreComponents.length}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold text-slate-600 uppercase">
              Optional
            </dt>
            <dd className="mt-0.5 text-base font-bold text-slate-800">
              {optionalComponents.length}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold text-slate-600 uppercase">
              Duration
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-slate-900">
              {supportedDurationsLabel}
            </dd>
          </div>
        </dl>

        {/* Compact compatibility flags */}
        <div className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-700">
          <p>
            <strong className="font-semibold text-slate-900">Duration fit: </strong>
            {recommendation.durationCompatibility.label}
          </p>
          <p>
            <strong className="font-semibold text-slate-900">Delivery fit: </strong>
            {recommendation.deliveryCompatibility.label}
          </p>
          <p>
            <strong className="font-semibold text-slate-900">Budget: </strong>
            Not assessed (pricing in Phase 10+)
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => {
            onExplore(recommendation.templateId);
          }}
          aria-label={`Explore recommendation for ${recommendation.templateName}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
        >
          <span>Explore recommendation</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
