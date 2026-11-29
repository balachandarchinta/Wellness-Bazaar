import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SPREADSHEET_UPLOAD_RULES,
  sanitizeFilename,
  validateFileUpload,
} from '../domain/fileUpload';

describe('fileUpload validation conventions', () => {
  it('sanitizes directory segments and unsafe characters from filenames', () => {
    expect(sanitizeFilename('C:\\fakepath\\benefits:2026?.xlsx')).toBe(
      'benefits_2026_.xlsx',
    );
    expect(sanitizeFilename('.hidden.csv')).toBe('hidden.csv');
  });

  it('accepts valid spreadsheet uploads within size and type constraints', () => {
    const result = validateFileUpload({
      name: 'corporate-benefits-2026.xlsx',
      size: 120_000,
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    expect(result).toEqual({
      ok: true,
      value: {
        sanitizedName: 'corporate-benefits-2026.xlsx',
        extension: '.xlsx',
        sizeBytes: 120_000,
      },
    });
  });

  it('rejects path traversal, empty files, oversized files, and disallowed types', () => {
    expect(
      validateFileUpload({ name: '../secrets.csv', size: 100, type: 'text/csv' }).ok,
    ).toBe(false);

    expect(validateFileUpload({ name: 'empty.csv', size: 0, type: 'text/csv' }).ok).toBe(
      false,
    );

    expect(
      validateFileUpload({
        name: 'huge.xlsx',
        size: DEFAULT_SPREADSHEET_UPLOAD_RULES.maxSizeBytes + 1,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }).ok,
    ).toBe(false);

    expect(
      validateFileUpload({
        name: 'script.exe',
        size: 1024,
        type: 'application/octet-stream',
      }).ok,
    ).toBe(false);

    expect(
      validateFileUpload({
        name: 'spoofed.csv',
        size: 1024,
        type: 'text/html',
      }).ok,
    ).toBe(false);
  });
});
