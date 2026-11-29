import { useEffect, useRef } from 'react';
import { CATALOGUE_DATA_DISCLAIMER } from '../../data/catalogue';
import {
  getCategoryName,
  getDeliveryModeLabel,
  getFamilyApplicabilityLabel,
  getLocationApplicabilityLabel,
  getServiceTypeLabel,
} from '../../domain/catalogue/catalogueEngine';
import type { CatalogueService } from '../../types/catalogue';
import { CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface ServiceDetailModalProps {
  readonly service: CatalogueService | null;
  readonly onClose: () => void;
  readonly closeLabel?: string;
}

export function ServiceDetailModal({
  service,
  onClose,
  closeLabel = 'Back to Catalogue',
}: ServiceDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!service) {
      return;
    }

    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) {
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [service, onClose]);

  if (!service) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-[1px] sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-detail-title"
        aria-describedby="service-detail-summary"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Sticky modal header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label={getCategoryName(service.categoryId)}
                tone="emerald"
                className="px-2.5 py-0.5 text-[11px]"
              />
              <StatusBadge
                label="Illustrative Sample Service"
                tone="amber"
                className="px-2.5 py-0.5 text-[11px]"
              />
            </div>
            <h2
              id="service-detail-title"
              className="text-lg font-bold text-slate-950 sm:text-xl"
            >
              {service.name}
            </h2>
            <p className="text-xs font-medium text-emerald-800">{service.subcategory}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close service details"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <CloseIcon className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Overview description */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
              Service Overview
            </h3>
            <p
              id="service-detail-summary"
              className="text-sm leading-relaxed text-slate-800"
            >
              {service.detailedDescription}
            </p>
          </section>

          {/* Key attributes grid */}
          <section aria-label="Service specifications">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Delivery Model
                </dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {service.deliveryModes.map((mode) => (
                    <span
                      key={mode}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-950"
                    >
                      {getDeliveryModeLabel(mode)}
                    </span>
                  ))}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Service Type
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">
                  {getServiceTypeLabel(service.serviceType)}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Target Audience
                </dt>
                <dd className="mt-1 text-sm text-slate-800">{service.targetAudience}</dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Eligibility
                </dt>
                <dd className="mt-1 text-sm text-slate-800">{service.eligibility}</dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Coverage Details
                </dt>
                <dd className="mt-1 text-sm text-slate-800">{service.coverageDetails}</dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Usage Frequency &amp; Limits
                </dt>
                <dd className="mt-1 text-sm text-slate-800">{service.usageFrequency}</dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Family Applicability
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">
                  {getFamilyApplicabilityLabel(service.familyApplicability)}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Location Applicability
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">
                  {getLocationApplicabilityLabel(service.locationApplicability)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Indicative price if present */}
          {service.indicativePrice && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xs font-bold tracking-wider text-amber-950 uppercase">
                  Indicative Price Range (Illustrative Only)
                </h3>
                <span className="text-base font-bold text-slate-950">
                  {service.indicativePrice.rangeLabel}{' '}
                  <span className="text-xs font-medium text-slate-700">
                    {service.indicativePrice.billingBasis}
                  </span>
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-950">
                {service.indicativePrice.note}
              </p>
            </section>
          )}

          {/* Included & Optional Components */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="space-y-2 rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-bold tracking-wider text-emerald-900 uppercase">
                Included Components
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-slate-800">
                {service.includedComponents.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-2 rounded-xl border border-slate-200 p-4">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Exclusions &amp; Limitations
              </h3>
              <ul className="list-disc space-y-1.5 pl-4 text-sm text-slate-800">
                {service.exclusionsOrLimitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          {service.optionalComponents && service.optionalComponents.length > 0 && (
            <section className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Optional Add-On Components
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-sm text-slate-800">
                {service.optionalComponents.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Tags */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
              Search Tags
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {service.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </section>

          {/* Data disclaimer */}
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
            <strong className="font-semibold text-slate-800">Data Disclaimer: </strong>
            {service.dataDisclaimer ?? CATALOGUE_DATA_DISCLAIMER}
          </section>
        </div>

        {/* Modal footer */}
        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
