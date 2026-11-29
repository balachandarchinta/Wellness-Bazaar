import { sanitizeText } from '../domain/inputValidation';
import type { AppConfig, AppEnvironment, LogLevel } from '../types/config';

const ALLOWED_ENVIRONMENTS: readonly AppEnvironment[] = [
  'development',
  'test',
  'production',
];

const ALLOWED_LOG_LEVELS: readonly LogLevel[] = ['silent', 'error', 'warn', 'info'];

const DEFAULT_APP_NAME = 'Wellness Bazaar';
const MAX_APP_NAME_LENGTH = 80;

function isAppEnvironment(value: string): value is AppEnvironment {
  return (ALLOWED_ENVIRONMENTS as readonly string[]).includes(value);
}

function isLogLevel(value: string): value is LogLevel {
  return (ALLOWED_LOG_LEVELS as readonly string[]).includes(value);
}

/**
 * Parses optional client configuration with safe keyless defaults.
 * Missing or invalid values always fall back cleanly rather than blocking startup.
 */
export function parseAppConfig(
  rawEnv: Record<string, string | undefined> = {},
): AppConfig {
  const rawAppEnv = sanitizeText(rawEnv.VITE_APP_ENV ?? '').toLowerCase();
  const appEnv: AppEnvironment = isAppEnvironment(rawAppEnv) ? rawAppEnv : 'development';

  const sanitizedName = sanitizeText(rawEnv.VITE_APP_NAME ?? '');
  const appName =
    sanitizedName.length > 0 && sanitizedName.length <= MAX_APP_NAME_LENGTH
      ? sanitizedName
      : DEFAULT_APP_NAME;

  const rawLogLevel = sanitizeText(rawEnv.VITE_LOG_LEVEL ?? '').toLowerCase();
  const logLevel: LogLevel = isLogLevel(rawLogLevel) ? rawLogLevel : 'warn';

  return {
    appEnv,
    appName,
    logLevel,
  };
}

export function getAppConfig(): AppConfig {
  return parseAppConfig({
    VITE_APP_ENV: import.meta.env.VITE_APP_ENV,
    VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
    VITE_LOG_LEVEL: import.meta.env.VITE_LOG_LEVEL,
  });
}
