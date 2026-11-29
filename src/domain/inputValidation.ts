import type { ValidationResult } from '../types/common';

// Matches ASCII control characters (0x00–0x1F and 0x7F).
// Keep separate non-global regex for .test() to avoid stateful lastIndex bugs.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_REPLACE_REGEX = /[\u0000-\u001F\u007F]/g;
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_TEST_REGEX = /[\u0000-\u001F\u007F]/;
const COLLAPSE_WHITESPACE_REGEX = /\s+/g;

/**
 * Normalizes untrusted user text by removing control characters,
 * collapsing internal whitespace, and trimming outer spaces.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(CONTROL_CHARS_REPLACE_REGEX, ' ')
    .replace(COLLAPSE_WHITESPACE_REGEX, ' ')
    .trim();
}

export interface TextValidationOptions {
  readonly label: string;
  readonly minLength?: number;
  readonly maxLength?: number;
}

export function validateRequiredText(
  value: string,
  options: TextValidationOptions,
): ValidationResult<string> {
  const { label, minLength = 1, maxLength = 500 } = options;
  const cleaned = sanitizeText(value);

  if (cleaned.length < minLength) {
    if (minLength <= 1) {
      return { ok: false, error: `${label} is required.` };
    }
    return {
      ok: false,
      error: `${label} must be at least ${String(minLength)} characters.`,
    };
  }

  if (cleaned.length > maxLength) {
    return {
      ok: false,
      error: `${label} must be at most ${String(maxLength)} characters.`,
    };
  }

  return { ok: true, value: cleaned };
}

export interface IntegerValidationOptions {
  readonly label: string;
  readonly min?: number;
  readonly max?: number;
}

export function validatePositiveInteger(
  value: unknown,
  options: IntegerValidationOptions,
): ValidationResult<number> {
  const { label, min = 1, max = Number.MAX_SAFE_INTEGER } = options;
  const parsed =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value.trim())
        : Number.NaN;

  if (!Number.isInteger(parsed)) {
    return { ok: false, error: `${label} must be a whole number.` };
  }

  if (parsed < min) {
    return { ok: false, error: `${label} must be at least ${String(min)}.` };
  }

  if (parsed > max) {
    return { ok: false, error: `${label} must be at most ${String(max)}.` };
  }

  return { ok: true, value: parsed };
}

/**
 * Validates navigation href targets to prevent javascript:, data:, or vbscript: injection.
 * Allows in-page anchors (#section), relative paths (/path), and explicit https:// URLs.
 */
export function isSafeNavigationHref(href: string): boolean {
  const cleaned = href.trim();
  if (cleaned.length === 0 || CONTROL_CHARS_TEST_REGEX.test(cleaned)) {
    return false;
  }

  if (cleaned.startsWith('#')) {
    return cleaned.length > 1 && !/\s/.test(cleaned);
  }

  if (cleaned.startsWith('/')) {
    return !cleaned.startsWith('//');
  }

  try {
    const parsedUrl = new URL(cleaned);
    return parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
}
