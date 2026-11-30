import dotenv from 'dotenv';
import type {
  GrievanceCategory,
  GrievanceConfigStatus,
  GrievanceSubmitPayload,
  GrievanceSubmitResult,
} from '../src/types/grievance.ts';

dotenv.config({ override: true });

const ALLOWED_CATEGORIES = new Set<GrievanceCategory>([
  'weather_data',
  'news_live_tv',
  'currency_countries',
  'movies_media',
  'bug_performance',
  'accessibility_ui',
  'privacy_rights',
  'other',
]);

const CATEGORY_LABELS: Record<GrievanceCategory, string> = {
  weather_data: 'Weather & Forecast Data',
  news_live_tv: 'News & Live TV Streams',
  currency_countries: 'Currency & Explore Countries',
  movies_media: 'Movies & Trailers',
  bug_performance: 'Bug or Performance Issue',
  accessibility_ui: 'Accessibility & UI Feedback',
  privacy_rights: 'Privacy / Content Rights Notice',
  other: 'Other Inquiry',
};

const STRICT_EMAIL_REGEX =
  /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/;

const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 10;

const idempotencyStore = new Map<
  string,
  { result: GrievanceSubmitResult; expiresAt: number }
>();
const ipRateStore = new Map<string, number[]>();

export class GrievanceValidationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function hasControlOrCrlf(value: string): boolean {
  return /[\r\n\0]/.test(value);
}

function sanitizeDetails(value: string): string {
  return value.replace(/\0/g, '').trim();
}

function cleanupMemoryStores(now: number): void {
  for (const [key, entry] of idempotencyStore.entries()) {
    if (entry.expiresAt <= now) {
      idempotencyStore.delete(key);
    }
  }
  for (const [ip, timestamps] of ipRateStore.entries()) {
    const recent = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
    if (recent.length === 0) {
      ipRateStore.delete(ip);
    } else {
      ipRateStore.set(ip, recent);
    }
  }
}

function getEnvConfig(): {
  adminEmail: string;
  webhookUrl: string;
  sharedSecret: string;
  adminConfigured: boolean;
  transportConfigured: boolean;
  secretConfigured: boolean;
} {
  dotenv.config({ override: true });
  const adminEmail = (process.env.GRIEVANCE_ADMIN_EMAIL || '').trim();
  const webhookUrl = (process.env.GRIEVANCE_GAS_WEBHOOK_URL || '').trim();
  const sharedSecret = (process.env.GRIEVANCE_SHARED_SECRET || '').trim();

  const adminConfigured =
    adminEmail.length > 0 &&
    !hasControlOrCrlf(adminEmail) &&
    STRICT_EMAIL_REGEX.test(adminEmail);

  let transportConfigured = false;
  if (webhookUrl.length > 0) {
    try {
      const parsed = new URL(webhookUrl);
      transportConfigured = parsed.protocol === 'https:';
    } catch {
      transportConfigured = false;
    }
  }

  const secretConfigured = sharedSecret.length > 0 && !hasControlOrCrlf(sharedSecret);

  return {
    adminEmail,
    webhookUrl,
    sharedSecret,
    adminConfigured,
    transportConfigured,
    secretConfigured,
  };
}

export function getGrievanceStatus(): GrievanceConfigStatus {
  const { adminConfigured, transportConfigured, secretConfigured } = getEnvConfig();
  return {
    configured: adminConfigured && transportConfigured && secretConfigured,
    adminConfigured,
    transportConfigured,
    privacyNote:
      'Email-only complaint workflow. Complaints are never stored in any database or browser storage.',
  };
}

export async function submitGrievanceEmail(
  rawBody: unknown,
  clientIp: string
): Promise<GrievanceSubmitResult> {
  const now = Date.now();
  cleanupMemoryStores(now);

  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Partial<GrievanceSubmitPayload>;

  const fullName = typeof body.fullName === 'string' ? body.fullName.replace(/\0/g, '').trim() : '';
  const userEmail = typeof body.userEmail === 'string' ? body.userEmail.trim() : '';
  const category =
    typeof body.category === 'string' && ALLOWED_CATEGORIES.has(body.category as GrievanceCategory)
      ? (body.category as GrievanceCategory)
      : 'bug_performance';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const details = typeof body.details === 'string' ? sanitizeDetails(body.details) : '';
  const idempotencyKey =
    typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim().slice(0, 80) : '';

  if (!fullName || fullName.length < 2 || fullName.length > 100 || hasControlOrCrlf(fullName)) {
    throw new GrievanceValidationError(
      'Please enter your full name (2 to 100 characters).',
      400
    );
  }

  if (!userEmail || userEmail.length > 160 || hasControlOrCrlf(userEmail) || !STRICT_EMAIL_REGEX.test(userEmail)) {
    throw new GrievanceValidationError(
      'Please enter a valid email address so we can send your confirmation.',
      400
    );
  }

  if (!subject || subject.length < 3 || subject.length > 140 || hasControlOrCrlf(subject)) {
    throw new GrievanceValidationError(
      'Subject must be a single line between 3 and 140 characters.',
      400
    );
  }

  if (!details || details.length < 10 || details.length > 4000) {
    throw new GrievanceValidationError(
      'Complaint details must be at least 10 characters.',
      400
    );
  }

  if (idempotencyKey.length >= 6) {
    const existing = idempotencyStore.get(idempotencyKey);
    if (existing && existing.expiresAt > now) {
      return {
        ...existing.result,
        duplicatePrevented: true,
      };
    }
  }

  const recentTimestamps = (ipRateStore.get(clientIp) || []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );
  if (recentTimestamps.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    throw new GrievanceValidationError(
      'Too many grievance requests from this IP. Please wait before retrying.',
      429
    );
  }

  const {
    adminEmail,
    webhookUrl,
    sharedSecret,
    adminConfigured,
    transportConfigured,
    secretConfigured,
  } = getEnvConfig();
  if (!adminConfigured || !transportConfigured || !secretConfigured) {
    throw new GrievanceValidationError(
      'Grievance email service is not configured on the server.',
      503
    );
  }

  const referenceId = `LH-${now.toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const processedAt = new Date().toISOString();

  ipRateStore.set(clientIp, [...recentTimestamps, now]);

  // Dispatch to server-configured GAS webhook
  if (webhookUrl.length > 0) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const webhookResponse = await fetch(webhookUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          secret: sharedSecret,
          fullName,
          email: userEmail,
          userEmail,
          category,
          complaintCategory: category,
          categoryLabel: CATEGORY_LABELS[category],
          subject,
          details,
          complaintDetails: details,
          referenceId,
          submittedAt: processedAt,
          adminRecipient: adminEmail,
        }),
      });
      clearTimeout(timer);

      const relayJson = (await webhookResponse.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        referenceId?: string;
        userConfirmationSent?: boolean;
        adminNotificationSent?: boolean;
        adminSent?: boolean;
        sheetSaved?: boolean;
        userError?: string;
        adminError?: string;
      };

      if (relayJson.success || relayJson.adminNotificationSent || relayJson.userConfirmationSent) {
        const adminSent = Boolean(relayJson.adminNotificationSent ?? relayJson.adminSent ?? false);
        const userConfirmationSent = Boolean(relayJson.userConfirmationSent ?? false);
        const sheetSaved = Boolean(relayJson.sheetSaved ?? false);
        const partialFailure = !adminSent || !userConfirmationSent;
        const refId = relayJson.referenceId || referenceId;

        let statusMessage = `Your complaint has been submitted and a confirmation email has been sent to ${userEmail}.`;
        if (partialFailure) {
          statusMessage = adminSent && !userConfirmationSent
            ? `Your complaint has been received by our support team, though the confirmation email to ${userEmail} could not be delivered.`
            : !adminSent && userConfirmationSent
              ? `Confirmation email sent to ${userEmail}, though delivery to support encountered a temporary delay.`
              : `Your complaint was recorded (${refId}), though email delivery is currently delayed.`;
        }

        const result: GrievanceSubmitResult = {
          submitted: true,
          partialFailure,
          adminSent,
          userConfirmationSent,
          sheetSaved,
          userEmail,
          referenceId: refId,
          processedAt,
          message: statusMessage,
        };
        if (idempotencyKey.length >= 6) {
          idempotencyStore.set(idempotencyKey, { result, expiresAt: now + IDEMPOTENCY_TTL_MS });
        }
        return result;
      }

      const failReason = relayJson.message || `Webhook returned HTTP ${webhookResponse.status}`;
      console.warn(`[Grievance Webhook Notice] ${failReason}`);

      const result: GrievanceSubmitResult = {
        submitted: true,
        partialFailure: true,
        adminSent: false,
        userConfirmationSent: false,
        userEmail,
        referenceId,
        processedAt,
        message: `Your complaint was recorded with Reference ID ${referenceId}. Email delivery is temporarily delayed.`,
      };
      if (idempotencyKey.length >= 6) {
        idempotencyStore.set(idempotencyKey, { result, expiresAt: now + IDEMPOTENCY_TTL_MS });
      }
      return result;
    } catch (err) {
      clearTimeout(timer);
      console.warn('[Grievance Webhook Transport]', err instanceof Error ? err.message : 'Network error');
      const result: GrievanceSubmitResult = {
        submitted: true,
        partialFailure: true,
        adminSent: false,
        userConfirmationSent: false,
        userEmail,
        referenceId,
        processedAt,
        message: `Your complaint was recorded with Reference ID ${referenceId}. Email delivery is temporarily pending.`,
      };
      if (idempotencyKey.length >= 6) {
        idempotencyStore.set(idempotencyKey, { result, expiresAt: now + IDEMPOTENCY_TTL_MS });
      }
      return result;
    }
  }

  throw new GrievanceValidationError('Email service is temporarily unavailable.', 503);
}
