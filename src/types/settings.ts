import { SummaryStyle } from './document';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserSettings {
  defaultSummaryStyle: SummaryStyle;
  ocrFallbackEnabled: boolean;
  emailNotifications: boolean;
  autoRetryTransientErrors: boolean;
  theme: ThemeMode;
}
