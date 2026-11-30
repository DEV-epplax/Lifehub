export type GrievanceCategory =
  | 'weather_data'
  | 'news_live_tv'
  | 'currency_countries'
  | 'movies_media'
  | 'bug_performance'
  | 'accessibility_ui'
  | 'privacy_rights'
  | 'other';

export interface GrievanceConfigStatus {
  configured: boolean;
  adminConfigured: boolean;
  transportConfigured: boolean;
  privacyNote: string;
}

export interface GrievanceSubmitPayload {
  fullName: string;
  userEmail: string;
  category: GrievanceCategory;
  subject: string;
  details: string;
  idempotencyKey: string;
  language?: 'en' | 'hi';
}

export interface GrievanceSubmitResult {
  submitted: boolean;
  partialFailure?: boolean;
  adminSent: boolean;
  userConfirmationSent: boolean;
  sheetSaved?: boolean;
  userEmail: string;
  referenceId: string;
  processedAt: string;
  message: string;
  duplicatePrevented?: boolean;
}
