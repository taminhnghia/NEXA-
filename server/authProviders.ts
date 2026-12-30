import crypto from 'node:crypto';
import type {
  AuthProviderId,
  AuthProviderStatus,
  CommunicationPreferences,
} from '../src/shared/types.ts';

interface PkceStateRecord {
  state: string;
  provider: Exclude<AuthProviderId, 'guest'>;
  codeVerifier: string;
  linkUserId?: string;
  expiresAt: number;
}

const PKCE_TTL_MS = 10 * 60 * 1000; // 10 minutes per Zalo OAuth v4 spec
const pkceStates = new Map<string, PkceStateRecord>();

export function generateNexaId(): string {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NX-${random}`;
}

export function createDefaultCommunicationPrefs(now = new Date().toISOString()): CommunicationPreferences {
  return {
    channels: {
      inApp: true,
      email: false,
      zaloOa: false, // NEVER implied from email or phone; explicit opt-in required
    },
    topics: {
      welcome: true,
      orderUpdates: true,
      personalizedOffers: false,
      reorderReminders: false,
      rewardsUpdates: false,
      communityUpdates: false,
    },
    maxMessagesPerWeek: 3,
    unsubscribedAll: false,
    policyVersion: 'CONNECT-CONSENT-1.0',
    updatedAt: now,
  };
}

export function isProviderConfigured(provider: AuthProviderId): boolean {
  switch (provider) {
    case 'guest':
      return true;
    case 'google':
      return Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET);
    case 'zalo':
      return Boolean(
        process.env.ZALO_APP_ID &&
          process.env.ZALO_APP_SECRET &&
          process.env.ZALO_CALLBACK_URL,
      );
    case 'phone_otp':
      return Boolean(process.env.SMS_OTP_PROVIDER && process.env.SMS_OTP_API_KEY);
    case 'email_otp':
      return Boolean(process.env.EMAIL_PROVIDER && process.env.EMAIL_API_KEY && process.env.EMAIL_FROM);
    default:
      return false;
  }
}

export function getRequiredEnvKeys(provider: AuthProviderId): string[] {
  switch (provider) {
    case 'google':
      return ['GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET'];
    case 'zalo':
      return ['ZALO_APP_ID', 'ZALO_APP_SECRET', 'ZALO_CALLBACK_URL'];
    case 'phone_otp':
      return ['SMS_OTP_PROVIDER', 'SMS_OTP_API_KEY'];
    case 'email_otp':
      return ['EMAIL_PROVIDER', 'EMAIL_API_KEY', 'EMAIL_FROM'];
    default:
      return [];
  }
}

/**
 * Returns honest live configuration status for each One-Touch Auth provider.
 * Strictly NEVER returns secret environment variable values.
 */
export function getAuthProviderStatuses(): AuthProviderStatus[] {
  const googleCfg = isProviderConfigured('google');
  const zaloCfg = isProviderConfigured('zalo');
  const phoneCfg = isProviderConfigured('phone_otp');
  const emailCfg = isProviderConfigured('email_otp');

  return [
    {
      id: 'google',
      labelVi: 'Google One Tap / OAuth',
      labelEn: 'Google One Tap / OAuth',
      status: googleCfg ? 'CONFIGURED' : 'NOT_CONFIGURED',
      verificationLevel: googleCfg ? 'ENV_CONFIGURED_UNVERIFIED' : 'NOT_CONFIGURED',
      officialFlowNote: 'Google Identity Services / OAuth 2.0 Authorization Code qua Supabase Auth.',
      requiredEnvKeys: getRequiredEnvKeys('google'),
    },
    {
      id: 'zalo',
      labelVi: 'Zalo Login (OAuth v4 + PKCE)',
      labelEn: 'Zalo Login (OAuth v4 + PKCE)',
      status: zaloCfg ? 'CONFIGURED' : 'NOT_CONFIGURED',
      verificationLevel: zaloCfg ? 'ENV_CONFIGURED_UNVERIFIED' : 'NOT_CONFIGURED',
      officialFlowNote: 'Chính thức oauth.zaloapp.com/v4/permission với code_challenge S256 & state đơn dùng.',
      requiredEnvKeys: getRequiredEnvKeys('zalo'),
      pkceStorageNote: 'MEMORY_PREVIEW_ONLY (cần chuyển sang bảng oauth_pkce_states trên Supabase khi chạy serverless production).',
    },
    {
      id: 'phone_otp',
      labelVi: 'Số điện thoại OTP',
      labelEn: 'Phone OTP',
      status: phoneCfg ? 'CONFIGURED' : 'NOT_CONFIGURED',
      verificationLevel: phoneCfg ? 'ENV_CONFIGURED_UNVERIFIED' : 'NOT_CONFIGURED',
      officialFlowNote: 'Xác thực OTP một lần không cần mật khẩu (chờ kết nối SMS/ZBS OTP provider).',
      requiredEnvKeys: getRequiredEnvKeys('phone_otp'),
    },
    {
      id: 'email_otp',
      labelVi: 'Email Magic Link / OTP',
      labelEn: 'Email Magic Link / OTP',
      status: emailCfg ? 'CONFIGURED' : 'NOT_CONFIGURED',
      verificationLevel: emailCfg ? 'ENV_CONFIGURED_UNVERIFIED' : 'NOT_CONFIGURED',
      officialFlowNote: 'Đăng nhập qua liên kết xác minh hoặc mã OTP gửi tới email (không bắt buộc mật khẩu).',
      requiredEnvKeys: getRequiredEnvKeys('email_otp'),
    },
    {
      id: 'guest',
      labelVi: 'Tiếp tục với Guest Mode',
      labelEn: 'Continue as Guest',
      status: 'READY_GUEST',
      verificationLevel: 'GUEST_LOCAL',
      officialFlowNote: 'Khám phá sản phẩm, so sánh giá và lập giỏ hàng ngay không cần tài khoản.',
      requiredEnvKeys: [],
    },
  ];
}

export function generateCodeVerifier(): string {
  // 32 random bytes base64url encoded produces a 43-character URL-safe verifier (RFC 7636 / Zalo v4 spec).
  return crypto.randomBytes(32).toString('base64url');
}

export function generateCodeChallenge(codeVerifier: string): string {
  return crypto.createHash('sha256').update(codeVerifier).digest('base64url');
}

function purgeExpiredPkceStates(now = Date.now()): void {
  for (const [k, rec] of pkceStates.entries()) {
    if (rec.expiresAt <= now) {
      pkceStates.delete(k);
    }
  }
}

export function createPkceState(
  provider: Exclude<AuthProviderId, 'guest'>,
  linkUserId?: string,
): { state: string; codeVerifier: string; codeChallenge: string } {
  purgeExpiredPkceStates();
  const state = crypto.randomBytes(24).toString('base64url');
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);
  pkceStates.set(state, {
    state,
    provider,
    codeVerifier,
    linkUserId,
    expiresAt: Date.now() + PKCE_TTL_MS,
  });
  return { state, codeVerifier, codeChallenge };
}

export function consumePkceState(
  state: string,
  provider: Exclude<AuthProviderId, 'guest'>,
): PkceStateRecord | null {
  purgeExpiredPkceStates();
  if (!state) return null;
  for (const [storedKey, rec] of pkceStates.entries()) {
    const a = Buffer.from(storedKey);
    const b = Buffer.from(state);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      pkceStates.delete(storedKey);
      if (rec.provider !== provider || rec.expiresAt <= Date.now()) {
        return null;
      }
      return rec;
    }
  }
  return null;
}

export function buildZaloAuthorizeUrl(state: string, codeChallenge: string): string {
  const appId = process.env.ZALO_APP_ID || '';
  const redirectUri = process.env.ZALO_CALLBACK_URL || '';
  const url = new URL('https://oauth.zaloapp.com/v4/permission');
  url.searchParams.set('app_id', appId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('state', state);
  return url.toString();
}

export function isZaloOaConfigured(): boolean {
  return Boolean(process.env.ZALO_OA_ID && process.env.ZALO_OA_ACCESS_TOKEN);
}

/**
 * Verifies Zalo OA webhook signature using HMAC-SHA256 / timingSafeEqual.
 * Strictly fails closed when ZALO_OA_WEBHOOK_SECRET is missing.
 */
export function verifyZaloWebhookSignature(
  rawBody: string,
  providedSignature: string | undefined,
): { ok: boolean; reason: 'VERIFIED' | 'SECRET_NOT_CONFIGURED' | 'SIGNATURE_MISSING' | 'SIGNATURE_MISMATCH' } {
  const secret = process.env.ZALO_OA_WEBHOOK_SECRET;
  if (!secret) {
    return { ok: false, reason: 'SECRET_NOT_CONFIGURED' };
  }
  if (!providedSignature) {
    return { ok: false, reason: 'SIGNATURE_MISSING' };
  }
  const cleanProvided = providedSignature.replace(/^mac=/i, '').trim();
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(cleanProvided, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: 'SIGNATURE_MISMATCH' };
  }
  return { ok: true, reason: 'VERIFIED' };
}
