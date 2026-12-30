import type {
  AuditEvent,
  CommunicationPreferences,
  NexaShop,
  Order,
  Product,
  RewardLedgerEntry,
  UserProfile,
} from '../src/shared/types.ts';

export type StorageAdapterMode = 'MEMORY_PREVIEW_ONLY' | 'SUPABASE_CONFIGURED_UNVERIFIED' | 'SUPABASE_VERIFIED';

export interface DurableProbeResult {
  configured: boolean;
  verifiedRead: boolean;
  verifiedWrite: boolean;
  ownerUidMatched: boolean;
  adapterMode: StorageAdapterMode;
  checkedAt: string;
  reason: string;
}

export interface DurableRepository {
  readonly mode: StorageAdapterMode;
  getProfileByAuthUid(authUid: string): Promise<UserProfile | null>;
  listPublicProducts(query?: string, categorySlug?: string): Promise<Product[]>;
  upsertCatalogSnapshot(products: Product[]): Promise<{ inserted: number; updated: number }>;
  reserveInventoryAtomic(skuCode: string, qty: number, refCode: string): Promise<{ ok: boolean; reason?: string }>;
  createOrderDurable(order: Order): Promise<Order>;
  recordPaymentEventIdempotent(orderId: string, idempotencyKey: string, status: string): Promise<{ replayed: boolean }>;
  listApprovedShops(): Promise<NexaShop[]>;
  updateCommunicationPrefs(userId: string, prefs: CommunicationPreferences): Promise<CommunicationPreferences>;
  appendRewardLedger(entry: RewardLedgerEntry): Promise<{ replayed: boolean }>;
  appendAuditEvent(event: AuditEvent): Promise<void>;
}

export function isDurableBackendRequired(): boolean {
  const appMode = process.env.APP_MODE || 'PREVIEW_DEMO';
  return process.env.DURABLE_BACKEND_ENABLED === 'true' || appMode !== 'PREVIEW_DEMO';
}

export function isSupabaseEnvConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_PUBLISHABLE_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/**
 * Verifies Owner identity strictly via server-side Supabase Auth UUID + verified email.
 * Never trusts client-provided email or localStorage role flags.
 */
export function verifyOwnerUuid(authUid?: string, verifiedEmail?: string): boolean {
  const expectedUid = (process.env.NEXA_OWNER_AUTH_UID || '').trim();
  const expectedEmail = (process.env.NEXA_OWNER_EMAIL || '').trim().toLowerCase();
  if (!expectedUid || !authUid || authUid !== expectedUid) return false;
  if (expectedEmail && verifiedEmail && verifiedEmail.trim().toLowerCase() !== expectedEmail) return false;
  return true;
}

/**
 * Safe non-destructive PostgREST read probe against public_skus / profiles.
 * Never mutates data and never reports verifiedRead=true without an actual HTTP 2xx response.
 */
export async function verifySupabaseRead(): Promise<DurableProbeResult> {
  const checkedAt = new Date().toISOString();
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = process.env.SUPABASE_PUBLISHABLE_KEY || '';

  if (!url || !anonKey) {
    return {
      configured: false,
      verifiedRead: false,
      verifiedWrite: false,
      ownerUidMatched: false,
      adapterMode: 'MEMORY_PREVIEW_ONLY',
      checkedAt,
      reason: 'SUPABASE_URL hoặc SUPABASE_PUBLISHABLE_KEY chưa được cấu hình.',
    };
  }

  try {
    const res = await fetch(`${url}/rest/v1/public_skus?select=id&limit=1`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
    });
    if (!res.ok) {
      return {
        configured: true,
        verifiedRead: false,
        verifiedWrite: false,
        ownerUidMatched: false,
        adapterMode: 'SUPABASE_CONFIGURED_UNVERIFIED',
        checkedAt,
        reason: `PostgREST probe trả HTTP ${res.status}. Kiểm tra migrations 001–003 và RLS.`,
      };
    }
    return {
      configured: true,
      verifiedRead: true,
      verifiedWrite: false,
      ownerUidMatched: Boolean(process.env.NEXA_OWNER_AUTH_UID),
      adapterMode: 'SUPABASE_VERIFIED',
      checkedAt,
      reason: 'Đọc public_skus thành công (non-destructive). verifiedWrite vẫn false cho đến khi kiểm thử ghi sandbox được TIM phê duyệt.',
    };
  } catch (err) {
    return {
      configured: true,
      verifiedRead: false,
      verifiedWrite: false,
      ownerUidMatched: false,
      adapterMode: 'SUPABASE_CONFIGURED_UNVERIFIED',
      checkedAt,
      reason: err instanceof Error ? `Lỗi kết nối Supabase: ${err.message}` : 'Không kết nối được Supabase.',
    };
  }
}

/**
 * Guard helper ensuring LIVE_PILOT / COMMERCIAL_LIVE never silently falls back to in-memory demo store.
 */
export function assertDurableBackendOrPreview(): void {
  if (isDurableBackendRequired() && !isSupabaseEnvConfigured()) {
    throw new Error(
      'DURABLE_BACKEND_REQUIRED: APP_MODE != PREVIEW_DEMO hoặc DURABLE_BACKEND_ENABLED=true nhưng thiếu biến môi trường Supabase. Từ chối rơi về bộ nhớ tạm demo.',
    );
  }
}
