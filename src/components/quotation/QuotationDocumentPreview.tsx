import type { QuotationPresentation, QuotationSnapshot } from '../../types/quotation';
import { QuotationPageOne } from './QuotationPageOne';
import { QuotationPageThree } from './QuotationPageThree';
import { QuotationPageTwo } from './QuotationPageTwo';

interface QuotationDocumentPreviewProps {
  readonly appName: string;
  readonly snapshot: QuotationSnapshot;
  readonly presentation: QuotationPresentation;
}

/**
 * Clean 3-page corporate quotation document container.
 * Contains zero application navigation or editing controls so browser print-to-PDF
 * renders exclusively the 3 structured pages.
 */
export function QuotationDocumentPreview({
  appName,
  snapshot,
  presentation,
}: QuotationDocumentPreviewProps) {
  return (
    <div
      data-quotation-printable="true"
      className="quotation-document space-y-6 print:space-y-0"
    >
      <QuotationPageOne
        appName={appName}
        snapshot={snapshot}
        presentation={presentation}
      />
      <QuotationPageTwo
        appName={appName}
        snapshot={snapshot}
        presentation={presentation}
      />
      <QuotationPageThree
        appName={appName}
        snapshot={snapshot}
        presentation={presentation}
      />
    </div>
  );
}
