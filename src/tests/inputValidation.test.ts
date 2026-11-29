import { describe, expect, it } from 'vitest';
import {
  isSafeNavigationHref,
  sanitizeText,
  validatePositiveInteger,
  validateRequiredText,
} from '../domain/inputValidation';

describe('inputValidation', () => {
  it('sanitizes control characters and excessive whitespace', () => {
    expect(sanitizeText('  Acme\u0000\tCorp \n Wellness  ')).toBe('Acme Corp Wellness');
  });

  it('validates required text bounds cleanly', () => {
    expect(validateRequiredText('   ', { label: 'Company name' })).toEqual({
      ok: false,
      error: 'Company name is required.',
    });

    expect(
      validateRequiredText('A', { label: 'Company name', minLength: 2, maxLength: 50 }),
    ).toEqual({
      ok: false,
      error: 'Company name must be at least 2 characters.',
    });

    expect(
      validateRequiredText('  Acme Health  ', {
        label: 'Company name',
        minLength: 2,
        maxLength: 50,
      }),
    ).toEqual({
      ok: true,
      value: 'Acme Health',
    });
  });

  it('validates positive integer values and rejects floats or out-of-range numbers', () => {
    expect(
      validatePositiveInteger('250', { label: 'Headcount', min: 1, max: 100000 }),
    ).toEqual({ ok: true, value: 250 });

    expect(validatePositiveInteger(12.5, { label: 'Headcount' }).ok).toBe(false);
    expect(validatePositiveInteger(0, { label: 'Headcount', min: 1 }).ok).toBe(false);
  });

  it('allows only safe navigation hrefs and blocks unsafe schemes', () => {
    expect(isSafeNavigationHref('#foundation')).toBe(true);
    expect(isSafeNavigationHref('/overview')).toBe(true);
    expect(isSafeNavigationHref('https://example.com/wellness')).toBe(true);

    expect(isSafeNavigationHref('javascript:alert(1)')).toBe(false);
    expect(isSafeNavigationHref('data:text/html,<h1>x</h1>')).toBe(false);
    expect(isSafeNavigationHref('//evil.example.com')).toBe(false);
    expect(isSafeNavigationHref('http://insecure.example.com')).toBe(false);
    // Repeated control-character checks must remain stateless and consistently reject
    expect(isSafeNavigationHref('#bad\u0000link')).toBe(false);
    expect(isSafeNavigationHref('#bad\u0000link')).toBe(false);
  });
});
