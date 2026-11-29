export type AppEnvironment = 'development' | 'test' | 'production';

export type LogLevel = 'silent' | 'error' | 'warn' | 'info';

export interface AppConfig {
  readonly appEnv: AppEnvironment;
  readonly appName: string;
  readonly logLevel: LogLevel;
}
