import type {
  FileMetadataLike,
  FileValidationRules,
  ValidatedFileMetadata,
  ValidationResult,
} from '../types/common';

// eslint-disable-next-line no-control-regex
const UNSAFE_FILENAME_CHARS = /[\u0000-\u001F\u007F<>:"/\\|?*]/g;
const MAX_FILENAME_LENGTH = 150;

/**
 * Reusable upload constraints established in Phase 0 for future phases
 * (such as existing benefits workbook analysis).
 */
export const DEFAULT_SPREADSHEET_UPLOAD_RULES: FileValidationRules = {
  maxSizeBytes: 5 * 1024 * 1024, // 5 MiB
  allowedExtensions: ['.xlsx', '.xls', '.csv'],
  allowedMimeTypes: [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv',
  ],
};

/**
 * Extracts a safe basename stripped of directory traversal segments,
 * control characters, and leading dots.
 */
export function sanitizeFilename(rawName: string): string {
  const segments = rawName.split(/[/\\]/);
  const baseName = segments[segments.length - 1] ?? '';

  return baseName
    .replace(UNSAFE_FILENAME_CHARS, '_')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, MAX_FILENAME_LENGTH);
}

function getLowercaseExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === filename.length - 1) {
    return '';
  }
  return filename.slice(lastDot).toLowerCase();
}

/**
 * Validates file metadata against explicit size, extension, and MIME allowlists.
 * Does not read or parse file contents.
 */
export function validateFileUpload(
  file: FileMetadataLike,
  rules: FileValidationRules = DEFAULT_SPREADSHEET_UPLOAD_RULES,
): ValidationResult<ValidatedFileMetadata> {
  if (file.name.includes('\u0000') || file.name.includes('..')) {
    return { ok: false, error: 'File name contains invalid path characters.' };
  }

  const sanitizedName = sanitizeFilename(file.name);
  if (sanitizedName.length === 0) {
    return { ok: false, error: 'File name is required.' };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, error: 'File must not be empty.' };
  }

  if (file.size > rules.maxSizeBytes) {
    const maxMb = (rules.maxSizeBytes / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `File exceeds the maximum allowed size of ${maxMb} MB.`,
    };
  }

  const extension = getLowercaseExtension(sanitizedName);
  const normalizedExtensions = rules.allowedExtensions.map((ext) => ext.toLowerCase());
  if (!normalizedExtensions.includes(extension)) {
    return {
      ok: false,
      error: `Unsupported file type. Allowed extensions: ${normalizedExtensions.join(', ')}.`,
    };
  }

  const normalizedMime = file.type.trim().toLowerCase();
  if (normalizedMime.length > 0) {
    const normalizedAllowedMimes = rules.allowedMimeTypes.map((mime) =>
      mime.toLowerCase(),
    );
    if (!normalizedAllowedMimes.includes(normalizedMime)) {
      return {
        ok: false,
        error: 'File MIME type is not permitted for this upload.',
      };
    }
  }

  return {
    ok: true,
    value: {
      sanitizedName,
      extension,
      sizeBytes: file.size,
    },
  };
}
