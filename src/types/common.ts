export type ValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export type JourneyIconKey =
  'converse' | 'assess' | 'analyse' | 'curate' | 'compare' | 'customise' | 'quote';

export interface JourneyStep {
  readonly step: number;
  readonly id: JourneyIconKey;
  readonly title: string;
  readonly description: string;
}

export type ValueIconKey =
  'workforce' | 'flexibility' | 'budget' | 'comparison' | 'insights' | 'accessible';

export interface ValuePropositionItem {
  readonly id: ValueIconKey;
  readonly title: string;
  readonly description: string;
}

export interface FileMetadataLike {
  readonly name: string;
  readonly size: number;
  readonly type: string;
}

export interface FileValidationRules {
  readonly maxSizeBytes: number;
  readonly allowedExtensions: readonly string[];
  readonly allowedMimeTypes: readonly string[];
}

export interface ValidatedFileMetadata {
  readonly sanitizedName: string;
  readonly extension: string;
  readonly sizeBytes: number;
}
