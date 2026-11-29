import { describe, expect, it } from 'vitest';
import { parseAppConfig } from '../config/env';

describe('parseAppConfig', () => {
  it('provides safe keyless defaults when no environment variables are set', () => {
    const config = parseAppConfig({});

    expect(config).toEqual({
      appEnv: 'development',
      appName: 'Wellness Bazaar',
      logLevel: 'warn',
    });
  });

  it('parses valid environment overrides', () => {
    const config = parseAppConfig({
      VITE_APP_ENV: 'production',
      VITE_APP_NAME: 'Wellness Bazaar Pilot',
      VITE_LOG_LEVEL: 'error',
    });

    expect(config).toEqual({
      appEnv: 'production',
      appName: 'Wellness Bazaar Pilot',
      logLevel: 'error',
    });
  });

  it('falls back safely when environment values are invalid or contain control characters', () => {
    const config = parseAppConfig({
      VITE_APP_ENV: 'staging-unknown',
      VITE_APP_NAME: '   \u0000  ',
      VITE_LOG_LEVEL: 'verbose',
    });

    expect(config).toEqual({
      appEnv: 'development',
      appName: 'Wellness Bazaar',
      logLevel: 'warn',
    });
  });
});
