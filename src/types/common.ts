export type ValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface FoundationPillar {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly statusLabel: string;
}

export interface PlannedStage {
  readonly step: number;
  readonly id: string;
  readonly title: string;
  readonly summary: string;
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
