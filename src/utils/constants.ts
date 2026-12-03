export const APP_NAME = 'DocuBrief';
export const APP_TAGLINE = 'Turning documents into meaningful insights.';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API !== 'false';

export const MAX_FILE_SIZE_MB = 25;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const POLL_INTERVAL_MS = 1600;

export const STORAGE_KEYS = {
  token: 'docubrief_access_token',
  user: 'docubrief_user',
  settings: 'docubrief_settings',
  mockDocs: 'docubrief_mock_documents',
  mockSummaries: 'docubrief_mock_summaries',
  theme: 'docubrief_theme',
} as const;

export const SUMMARY_STYLE_OPTIONS = [
  {
    value: 'executive',
    label: 'Executive Brief',
    description: 'High-level strategic summary with key takeaways and action items.',
  },
  {
    value: 'detailed',
    label: 'Detailed Analysis',
    description: 'Comprehensive section-by-section breakdown across document chunks.',
  },
  {
    value: 'bullet_points',
    label: 'Bullet Digest',
    description: 'Concise, scannable bullet points for rapid review.',
  },
] as const;
