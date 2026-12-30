import crypto from 'node:crypto';
import {
  DEFAULT_FEATURE_FLAGS,
  SEED_ACADEMY,
  SEED_BOOKINGS,
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_COMBOS,
  SEED_COMMUNITY_EVENTS,
  SEED_FAQS,
  SEED_FUND_LEDGER,
  SEED_FUND_REQUESTS,
  SEED_GROWTH_CAMPAIGNS,
  SEED_GROWTH_METRICS,
  SEED_MOVEMENTS,
  SEED_NOTIFICATION_LOGS,
  SEED_ORDERS,
  SEED_OWNER_MATRIX,
  SEED_PARTNER_APPS,
  SEED_PRODUCTS,
  SEED_REWARD_LEDGER,
  SEED_REWARD_POLICIES,
  SEED_SERVICE_CATEGORIES,
  SEED_SERVICE_PROVIDERS,
  SEED_SHOPS,
  SEED_SUPPLIERS,
  SEED_TICKETS,
  SEED_TOKEN_LAB,
  SEED_USERS,
  SEED_VOUCHERS,
  SEED_WAREHOUSES,
} from '../src/shared/seed.ts';
import { formatUnitPrice } from '../src/shared/i18n.ts';
import { createDefaultCommunicationPrefs, generateNexaId, isZaloOaConfigured } from './authProviders.ts';
import type {
  AcademyCourse,
  AppMode,
  AuditEvent,
  Brand,
  CartItemInput,
  CartQuote,
  Category,
  ComboCampaign,
  CommunicationPreferences,
  CommunityEvent,
  CommunityFundLedgerEntry,
  CommunityFundRequest,
  ConnectChannel,
  ConnectTopic,
  FaqItem,
  FeatureFlags,
  GrowthCampaign,
  GrowthMetricDef,
  InventoryMovement,
  NexaShop,
  NotificationLogEntry,
  Order,
  PartnerApplication,
  Product,
  RewardLedgerEntry,
  RewardPolicyDraft,
  ServiceBooking,
  ServiceCategory,
  ServiceProvider,
  SupplierRecord,
  SupportTicket,
  TokenLabState,
  UserProfile,
  UserRole,
  VoucherDef,
  WarehouseHub,
  ZaloTemplateTag,
} from '../src/shared/types.ts';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actual = crypto.scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export interface SessionRecord {
  token: string;
  userId: string;
  isDemoSession: boolean;
  createdAt: number;
  expiresAt: number;
}

export interface NexaState {
  appMode: AppMode;
  flags: FeatureFlags;
  categories: Category[];
  brands: Brand[];
  suppliers: SupplierRecord[];
  warehouses: WarehouseHub[];
  products: Product[];
  combos: ComboCampaign[];
  vouchers: VoucherDef[];
  users: UserProfile[];
  passwordHashes: Record<string, string>;
  shops: NexaShop[];
  partnerApplications: PartnerApplication[];
  serviceCategories: ServiceCategory[];
  serviceProviders: ServiceProvider[];
  bookings: ServiceBooking[];
  orders: Order[];
  rewardLedger: RewardLedgerEntry[];
  rewardPolicies: RewardPolicyDraft[];
  movements: InventoryMovement[];
  academy: AcademyCourse[];
  communityEvents: CommunityEvent[];
  eventRegistrations: { eventId: string; userId: string; createdAt: string }[];
  fundLedger: CommunityFundLedgerEntry[];
  fundRequests: CommunityFundRequest[];
  tickets: SupportTicket[];
  growthMetrics: GrowthMetricDef[];
  growthCampaigns: GrowthCampaign[];
  notificationLogs: NotificationLogEntry[];
  tokenLab: TokenLabState;
  faqs: FaqItem[];
  auditEvents: AuditEvent[];
  analyticsDedup: Set<string>;
  analyticsEvents: { key: string; name: string; userId?: string; at: string; meta?: Record<string, string | number | boolean> }[];
  referralEdges: { childUserId: string; parentUserId: string; createdAt: string }[];
  sessions: Map<string, SessionRecord>;
}

const OWNER_EMAIL = (process.env.NEXA_OWNER_EMAIL || 'taminhnghia.com@gmail.com').toLowerCase();

function createInitialState(): NexaState {
  const modeEnv = process.env.APP_MODE;
  const appMode: AppMode =
    modeEnv === 'LIVE_PILOT' || modeEnv === 'COMMERCIAL_LIVE' ? modeEnv : 'PREVIEW_DEMO';

  return {
    appMode,
    flags: clone(DEFAULT_FEATURE_FLAGS),
    categories: clone(SEED_CATEGORIES),
    brands: clone(SEED_BRANDS),
    suppliers: clone(SEED_SUPPLIERS),
    warehouses: clone(SEED_WAREHOUSES),
    products: clone(SEED_PRODUCTS),
    combos: clone(SEED_COMBOS),
    vouchers: clone(SEED_VOUCHERS),
    users: clone(SEED_USERS),
    passwordHashes: {},
    shops: clone(SEED_SHOPS),
    partnerApplications: clone(SEED_PARTNER_APPS),
    serviceCategories: clone(SEED_SERVICE_CATEGORIES),
    serviceProviders: clone(SEED_SERVICE_PROVIDERS),
    bookings: clone(SEED_BOOKINGS),
    orders: clone(SEED_ORDERS),
    rewardLedger: clone(SEED_REWARD_LEDGER),
    rewardPolicies: clone(SEED_REWARD_POLICIES),
    movements: clone(SEED_MOVEMENTS),
    academy: clone(SEED_ACADEMY),
    communityEvents: clone(SEED_COMMUNITY_EVENTS),
    eventRegistrations: [],
    fundLedger: clone(SEED_FUND_LEDGER),
    fundRequests: clone(SEED_FUND_REQUESTS),
    tickets: clone(SEED_TICKETS),
    growthMetrics: clone(SEED_GROWTH_METRICS),
    growthCampaigns: clone(SEED_GROWTH_CAMPAIGNS),
    notificationLogs: clone(SEED_NOTIFICATION_LOGS),
    tokenLab: clone(SEED_TOKEN_LAB),
    faqs: clone(SEED_FAQS),
    auditEvents: [
      {
        id: 'aud-init',
        actorId: 'system',
        actorName: 'NEXA Bootstrap',
        actorRole: 'system',
        action: 'SYSTEM_BOOT',
        resource: 'preview_sandbox',
        outcome: 'SUCCESS',
        detail: `Khởi tạo chế độ ${appMode}. Toàn bộ cổng thương mại/tài chính mặc định OFF.`,
        at: new Date().toISOString(),
      },
    ],
    analyticsDedup: new Set<string>(),
    analyticsEvents: [],
    referralEdges: [
      { childUserId: 'usr-customer-b', parentUserId: 'usr-customer-a', createdAt: '2026-11-18T08:00:00Z' },
    ],
    sessions: new Map<string, SessionRecord>(),
  };
}

class NexaStore {
  public state: NexaState = createInitialState();

  resetDemo(): void {
    const existingSessions = new Map(this.state.sessions);
    this.state = createInitialState();
    // Isolate demo sessions: NEVER preserve demo tokens across a demo reset
    for (const [tok, sess] of existingSessions.entries()) {
      if (!sess.isDemoSession && sess.expiresAt > Date.now() && this.state.users.some((u) => u.id === sess.userId)) {
        this.state.sessions.set(tok, sess);
      }
    }
    this.recordAudit('system', 'Reset Demo', 'system', 'DEMO_RESET', 'preview_sandbox', 'SUCCESS', 'Đã khôi phục toàn bộ dữ liệu DEMO và cô lập/hủy các phiên demo cũ.');
  }

  getOwnerEmail(): string {
    return OWNER_EMAIL;
  }

  isRealSupabaseConfigured(): boolean {
    return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
  }

  isPayOSConfigured(): boolean {
    return Boolean(process.env.PAYOS_CLIENT_ID && process.env.PAYOS_API_KEY && process.env.PAYOS_CHECKSUM_KEY);
  }

  recordAudit(
    actorId: string,
    actorName: string,
    actorRole: string,
    action: string,
    resource: string,
    outcome: AuditEvent['outcome'],
    detail: string,
  ): void {
    this.state.auditEvents.unshift({
      id: `aud-${crypto.randomUUID().slice(0, 8)}`,
      actorId,
      actorName,
      actorRole,
      action,
      resource,
      outcome,
      detail,
      at: new Date().toISOString(),
    });
    if (this.state.auditEvents.length > 250) {
      this.state.auditEvents.length = 250;
    }
  }

  createSession(userId: string): string {
    const user = this.state.users.find((u) => u.id === userId);
    const now = Date.now();
    const token = crypto.randomBytes(24).toString('base64url');
    this.state.sessions.set(token, {
      token,
      userId,
      isDemoSession: Boolean(user?.isDemo),
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
    });
    return token;
  }

  getUserByToken(token?: string): UserProfile | undefined {
    if (!token) return undefined;
    const rec = this.state.sessions.get(token);
    if (!rec) return undefined;
    if (rec.expiresAt <= Date.now()) {
      this.state.sessions.delete(token);
      return undefined;
    }
    if (rec.isDemoSession && this.state.appMode !== 'PREVIEW_DEMO') {
      this.state.sessions.delete(token);
      return undefined;
    }
    return this.state.users.find((u) => u.id === rec.userId);
  }

  deleteSession(token: string): void {
    this.state.sessions.delete(token);
  }

  hasRole(user: UserProfile | undefined, allowed: UserRole[]): boolean {
    if (!user) return false;
    return user.roles.some((r) => allowed.includes(r));
  }

  findSku(skuId: string): { product: Product; sku: Product['skus'][number] } | undefined {
    for (const p of this.state.products) {
      const s = p.skus.find((k) => k.id === skuId);
      if (s) return { product: p, sku: s };
    }
    return undefined;
  }

  quoteCart(items: CartItemInput[], voucherCode?: string): CartQuote {
    const warnings: string[] = [];
    const lines: CartQuote['lines'] = [];
    let subtotalVnd = 0;

    for (const item of items) {
      const qty = Math.max(1, Math.min(99, Math.floor(item.quantity)));
      const found = this.findSku(item.skuId);
      if (!found) {
        warnings.push(`Không tìm thấy SKU ${item.skuId}.`);
        continue;
      }
      const { product, sku } = found;
      const isComingSoon = sku.availability === 'COMING_SOON' || product.lifecycleStatus === 'COMING_SOON';
      const isUnverified = isComingSoon || sku.orderable === false || sku.availability === 'UNVERIFIED';
      const availableStock = isUnverified ? 0 : Math.max(0, sku.stockQty - sku.reservedQty);
      const inStock = !isUnverified && availableStock >= qty;
      if (isComingSoon) {
        warnings.push(`${product.nameVi} (${sku.label}): sản phẩm Coming Soon — chưa mở đặt hàng.`);
      } else if (isUnverified) {
        warnings.push(`${product.nameVi} (${sku.label}): chưa xác nhận tồn kho thật — chưa mở đặt hàng.`);
      } else if (!inStock) {
        warnings.push(`${product.nameVi} (${sku.label}) chỉ còn ${availableStock} sản phẩm khả dụng.`);
      }
      const lineTotalVnd = sku.priceVnd * qty;
      subtotalVnd += lineTotalVnd;
      lines.push({
        skuId: sku.id,
        skuCode: sku.skuCode,
        variantId: sku.variantId,
        productId: product.id,
        productNameVi: product.nameVi,
        skuLabel: sku.label,
        unitPriceVnd: sku.priceVnd,
        unitPricePerStdLabel: formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity),
        quantity: qty,
        lineTotalVnd,
        availableStock,
        inStock,
        orderable: !isUnverified,
        unverifiedStock: isUnverified,
      });
    }

    let voucherDiscountVnd = 0;
    let appliedCode: string | undefined;
    const normalized = (voucherCode || '').trim().toUpperCase();
    if (normalized) {
      const voucher = this.state.vouchers.find((v) => v.code === normalized && v.activeInDemo);
      if (!voucher) {
        warnings.push(`Mã ưu đãi "${normalized}" không hợp lệ trong bản DEMO.`);
      } else if (subtotalVnd < voucher.minSubtotalVnd) {
        warnings.push(`Mã "${normalized}" yêu cầu đơn tối thiểu ${voucher.minSubtotalVnd.toLocaleString('vi-VN')} ₫.`);
      } else {
        voucherDiscountVnd = voucher.discountVnd;
        appliedCode = voucher.code;
      }
    }

    const shippingFeeVnd = subtotalVnd === 0 ? 0 : subtotalVnd >= 350000 ? 0 : 25000;
    const totalVnd = Math.max(0, subtotalVnd - voucherDiscountVnd + shippingFeeVnd);

    return {
      lines,
      subtotalVnd,
      voucherCode: appliedCode,
      voucherDiscountVnd,
      shippingFeeVnd,
      totalVnd,
      warnings,
      demoNote: 'Giá, tồn kho và voucher được tính và xác minh phía máy chủ (integer VND).',
    };
  }

  getRewardSummary(userId: string) {
    const entries = this.state.rewardLedger.filter((e) => e.userId === userId);
    const sum = (status: RewardLedgerEntry['status'], unit: RewardLedgerEntry['unit'] = 'POINT') =>
      entries
        .filter((e) => e.unit === unit && e.status === status)
        .reduce((acc, e) => acc + (e.direction === 'CREDIT' ? e.amount : -e.amount), 0);

    return {
      pending: sum('PENDING'),
      available: sum('AVAILABLE'),
      redeemed: sum('REDEEMED'),
      expired: sum('EXPIRED'),
      reversed: entries
        .filter((e) => e.status === 'REVERSED')
        .reduce((acc, e) => acc + e.amount, 0),
      coinSandbox: 0,
      entries: entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      disclaimer:
        'Số dư được tính từ sổ cái append-only (mô phỏng). Point chưa có giá trị tiền tệ hoặc quyền rút tiền.',
    };
  }

  computeFundBalance() {
    let allocated = 0;
    let committed = 0;
    let disbursed = 0;
    let released = 0;
    for (const e of this.state.fundLedger) {
      if (e.type === 'ALLOCATION_SIM') allocated += e.amountVnd;
      if (e.type === 'COMMITMENT_SIM') committed += e.amountVnd;
      if (e.type === 'DISBURSEMENT_SIM') disbursed += e.amountVnd;
      if (e.type === 'RELEASE_SIM') released += e.amountVnd;
    }
    const available = Math.max(0, allocated - committed - disbursed + released);
    return { allocated, committed, disbursed, released, available };
  }

  attributeReferral(childUserId: string, referralCode: string): { ok: boolean; error?: string; depth?: number } {
    const code = referralCode.trim().toUpperCase();
    const child = this.state.users.find((u) => u.id === childUserId);
    if (!child) return { ok: false, error: 'Không tìm thấy người dùng.' };
    if (!child.consents.referralAttribution) {
      return { ok: false, error: 'Cần sự đồng ý (opt-in consent) trước khi gắn nguồn giới thiệu.' };
    }
    const parent = this.state.users.find((u) => u.referralCode.toUpperCase() === code);
    if (!parent) return { ok: false, error: 'Mã giới thiệu không tồn tại.' };
    if (parent.id === child.id) return { ok: false, error: 'Chặn tự giới thiệu bản thân (self-referral).' };

    // Prevent cycles by walking upward from parent
    let cursor: string | undefined = parent.id;
    const visited = new Set<string>([child.id]);
    let steps = 0;
    while (cursor && steps < 10) {
      if (visited.has(cursor)) {
        return { ok: false, error: 'Chặn vòng lặp giới thiệu (cycle detected).' };
      }
      visited.add(cursor);
      const edge = this.state.referralEdges.find((e) => e.childUserId === cursor);
      cursor = edge?.parentUserId;
      steps += 1;
    }

    // Check existing attribution
    const existing = this.state.referralEdges.find((e) => e.childUserId === child.id);
    if (existing) {
      return { ok: false, error: 'Tài khoản đã có nguồn giới thiệu; vui lòng gửi yêu cầu hỗ trợ để thay đổi theo chính sách.' };
    }

    this.state.referralEdges.push({ childUserId: child.id, parentUserId: parent.id, createdAt: new Date().toISOString() });
    child.referredByUserId = parent.id;
    this.recordAudit(child.id, child.name, child.activeRole, 'REFERRAL_ATTRIBUTED', parent.referralCode, 'SUCCESS', 'Ghi nhận liên kết tự nguyện (giới hạn tối đa F1–F2, không thưởng đăng ký).');
    return { ok: true, depth: Math.min(2, steps + 1) };
  }

  simulateTokenAction(
    type: 'ALLOCATE_POOL' | 'SIM_MINT' | 'SIM_REDEEM' | 'SIM_BURN',
    poolName: string,
    amount: number,
    idempotencyKey: string,
    note: string,
    actor: UserProfile,
  ): { ok: boolean; error?: string; state: TokenLabState } {
    const cleanAmt = Math.floor(amount);
    if (!Number.isFinite(cleanAmt) || cleanAmt <= 0) {
      return { ok: false, error: 'Số lượng phải là số nguyên dương.', state: this.state.tokenLab };
    }
    if (this.state.tokenLab.ledger.some((e) => e.idempotencyKey === idempotencyKey)) {
      return { ok: false, error: 'Sự kiện bị trùng idempotency key (đã chặn double-spend).', state: this.state.tokenLab };
    }

    const lab = this.state.tokenLab;
    const pool = lab.pools.find((p) => p.name === poolName);
    if (!pool) return { ok: false, error: 'Không tìm thấy pool mô phỏng.', state: lab };

    if (type === 'ALLOCATE_POOL') {
      if (lab.allocatedTotal + cleanAmt > lab.maxSupply) {
        return { ok: false, error: `Từ chối: vượt trần tổng cung định hướng ${lab.maxSupply.toLocaleString('vi-VN')}.`, state: lab };
      }
      pool.allocated += cleanAmt;
      lab.allocatedTotal += cleanAmt;
    } else if (type === 'SIM_MINT') {
      if (lab.cumulativeMinted + cleanAmt > lab.maxSupply) {
        return { ok: false, error: 'Từ chối: cumulative minted vượt hard cap 100.000.000 (burn không hồi sinh quyền mint).', state: lab };
      }
      if (pool.minted + cleanAmt > pool.allocated) {
        return { ok: false, error: 'Từ chối: vượt hạn mức pool đã phân bổ trong sandbox.', state: lab };
      }
      pool.minted += cleanAmt;
      lab.cumulativeMinted += cleanAmt;
      lab.circulatingSupply += cleanAmt;
    } else if (type === 'SIM_REDEEM') {
      if (lab.circulatingSupply < cleanAmt) {
        return { ok: false, error: 'Từ chối: số dư lưu hành mô phỏng không đủ (không cho âm).', state: lab };
      }
      lab.circulatingSupply -= cleanAmt;
    } else if (type === 'SIM_BURN') {
      if (lab.circulatingSupply < cleanAmt) {
        return { ok: false, error: 'Từ chối: không thể burn vượt circulating supply mô phỏng.', state: lab };
      }
      lab.circulatingSupply -= cleanAmt;
      lab.burnedTotal += cleanAmt;
    }

    lab.ledger.unshift({
      id: `tl-${crypto.randomUUID().slice(0, 8)}`,
      idempotencyKey,
      type,
      poolName,
      amount: cleanAmt,
      note: note || 'Mô phỏng nội bộ — không có giá trị tiền tệ',
      actor: actor.name,
      createdAt: new Date().toISOString(),
    });
    this.recordAudit(actor.id, actor.name, actor.activeRole, `TOKEN_LAB_${type}`, poolName, 'SUCCESS', `DEMO ${cleanAmt} units (${idempotencyKey})`);
    return { ok: true, state: lab };
  }

  getReadiness() {
    const isProd = this.state.appMode === 'COMMERCIAL_LIVE';
    const supabaseEnvPresent = this.isRealSupabaseConfigured();
    const payosEnvPresent = this.isPayOSConfigured();
    const zaloOaEnvPresent = isZaloOaConfigured();

    // Runtime currently uses the in-memory preview adapter until live DB read/write verification is wired.
    const verifiedRead = false;
    const verifiedWrite = false;
    const storageMode = 'MEMORY_PREVIEW_ONLY' as const;

    const gates = {
      database: {
        status: supabaseEnvPresent ? 'ENV_ONLY_UNVERIFIED' : 'NOT_CONFIGURED',
        verifiedRead,
        verifiedWrite,
        storageMode,
        note: 'Adapter hiện chạy trên bộ nhớ tạm PREVIEW_DEMO; có biến môi trường chưa đồng nghĩa đã xác minh đọc/ghi Postgres.',
      },
      auth: {
        status: supabaseEnvPresent ? 'ENV_ONLY_UNVERIFIED' : 'DEMO_ONLY',
        note: 'Demo personas chỉ dùng trong PREVIEW_DEMO. Owner/Admin bị khóa khỏi demo login.',
      },
      ownerVerification: {
        status: 'PENDING_VERIFICATION',
        ownerEmailConfigured: Boolean(process.env.NEXA_OWNER_EMAIL),
        ownerUidConfigured: Boolean(process.env.NEXA_OWNER_AUTH_UID),
        note: 'Cần xác minh Auth UUID server-side và quyền Owner tại GitHub/Vercel/Supabase. Email Owner được ẩn khỏi endpoint công khai.',
      },
      payment: {
        status: payosEnvPresent ? 'ENV_ONLY_UNVERIFIED' : 'SIMULATOR_ONLY',
        note: 'realPaymentsEnabled = false.',
      },
      zaloOa: {
        status: zaloOaEnvPresent ? 'ENV_ONLY_UNVERIFIED' : 'NOT_CONFIGURED',
        note: 'lifecycleOutboundEnabled = false; không gửi tin thật trước khi TIM duyệt.',
      },
      storage: {
        status: supabaseEnvPresent ? 'ENV_ONLY_UNVERIFIED' : 'NOT_CONFIGURED',
        note: 'Private bucket chưa kết nối và chưa xác minh quyền truy cập.',
      },
      logistics3pl: { status: 'MANUAL_DEMO', note: 'Adapter thủ công/mô phỏng đang dùng.' },
      aiProvider: { status: 'DISABLED_FREE_LOCAL', note: 'Deterministic local Vietnamese FAQ/intent engine đang chạy miễn phí.' },
      policyApproval: { status: 'PENDING_APPROVAL', note: 'Chính sách F1/F2, Coin, Token, Quỹ cộng đồng đều chưa chốt.' },
      commercial: { status: this.state.flags.commercialActivated ? 'ACTIVE' : 'LOCKED', note: 'Chưa được TIM kích hoạt thương mại.' },
    };

    const readyForProduction = Boolean(
      supabaseEnvPresent &&
      verifiedRead &&
      verifiedWrite &&
      payosEnvPresent &&
      this.state.flags.commercialActivated &&
      isProd
    );

    return {
      appMode: this.state.appMode,
      storageMode,
      verifiedRead,
      verifiedWrite,
      readyForProduction,
      statusSummary: {
        configured: {
          supabase: supabaseEnvPresent,
          payos: payosEnvPresent,
          zaloOa: zaloOaEnvPresent,
          ownerEmailEnv: Boolean(process.env.NEXA_OWNER_EMAIL),
          ownerUidEnv: Boolean(process.env.NEXA_OWNER_AUTH_UID),
        },
        verifiedRead,
        verifiedWrite,
        approved: false,
      },
      checkedAt: new Date().toISOString(),
      gates,
      flags: this.state.flags,
    };
  }

  getAdminSetupReport() {
    const publicReadiness = this.getReadiness();
    return {
      ...publicReadiness,
      gates: {
        ...publicReadiness.gates,
        ownerVerification: {
          ...publicReadiness.gates.ownerVerification,
          ownerEmail: OWNER_EMAIL,
        },
      },
      ownerMatrix: SEED_OWNER_MATRIX,
    };
  }

  ensureNexaId(user: UserProfile): string {
    if (!user.nexaId) {
      let candidate = generateNexaId();
      while (this.state.users.some((u) => u.nexaId === candidate)) {
        candidate = generateNexaId();
      }
      user.nexaId = candidate;
    }
    return user.nexaId;
  }

  ensureCommunicationPrefs(user: UserProfile): CommunicationPreferences {
    if (!user.communicationPrefs) {
      user.communicationPrefs = createDefaultCommunicationPrefs();
    }
    return user.communicationPrefs;
  }

  sendConnectNotificationPreview(input: {
    userId: string;
    channel: ConnectChannel;
    topic: ConnectTopic;
    title: string;
    previewBody: string;
    zaloTemplateTag?: ZaloTemplateTag;
    idempotencyKey?: string;
  }): NotificationLogEntry {
    const user = this.state.users.find((u) => u.id === input.userId);
    const now = new Date().toISOString();
    const idempotencyKey = input.idempotencyKey || `ntf:${input.userId}:${input.channel}:${input.topic}:${Date.now()}`;

    const existing = this.state.notificationLogs.find((e) => e.idempotencyKey === idempotencyKey);
    if (existing) return existing;

    if (!user) {
      const entry: NotificationLogEntry = {
        id: `ntf-${crypto.randomUUID().slice(0, 8)}`,
        idempotencyKey,
        userId: input.userId,
        channel: input.channel,
        topic: input.topic,
        zaloTemplateTag: input.zaloTemplateTag,
        title: input.title,
        previewBody: input.previewBody,
        deliveryStatus: 'BLOCKED_NO_CONSENT',
        reason: 'Không tìm thấy tài khoản người nhận.',
        createdAt: now,
      };
      this.state.notificationLogs.unshift(entry);
      return entry;
    }

    const prefs = this.ensureCommunicationPrefs(user);
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const sentThisWeek = this.state.notificationLogs.filter(
      (n) =>
        n.userId === user.id &&
        (n.deliveryStatus === 'SIMULATED_IN_APP' || n.deliveryStatus === 'OPENED' || n.deliveryStatus === 'REPLIED') &&
        Date.parse(n.createdAt) >= weekAgo,
    ).length;

    let deliveryStatus: NotificationLogEntry['deliveryStatus'] = 'SIMULATED_IN_APP';
    let reason = 'Thông báo trong ứng dụng mô phỏng hợp lệ (không gửi ra ngoài).';

    if (prefs.unsubscribedAll) {
      deliveryStatus = 'BLOCKED_UNSUBSCRIBED';
      reason = 'Khách hàng đã hủy đăng ký toàn bộ thông báo không thiết yếu.';
    } else if (input.channel === 'zalo_oa' && !prefs.channels.zaloOa) {
      deliveryStatus = 'BLOCKED_NO_CONSENT';
      reason = 'Chưa có sự đồng ý nhận tin qua Zalo OA (cung cấp SĐT/email không suy diễn thành đồng ý Zalo).';
    } else if (input.channel === 'email' && !prefs.channels.email) {
      deliveryStatus = 'BLOCKED_NO_CONSENT';
      reason = 'Khách hàng chưa bật kênh nhận Email.';
    } else if (input.channel === 'in_app' && !prefs.channels.inApp) {
      deliveryStatus = 'BLOCKED_NO_CONSENT';
      reason = 'Khách hàng đã tắt thông báo trong ứng dụng.';
    } else if (!prefs.topics[input.topic]) {
      deliveryStatus = 'BLOCKED_NO_CONSENT';
      reason = `Khách hàng chưa đăng ký chủ đề "${input.topic}".`;
    } else if (sentThisWeek >= prefs.maxMessagesPerWeek) {
      deliveryStatus = 'BLOCKED_FREQ_CAP';
      reason = `Đạt giới hạn tần suất tối đa ${prefs.maxMessagesPerWeek} tin/tuần.`;
    } else if (input.channel !== 'in_app' && !this.state.flags.lifecycleOutboundEnabled) {
      deliveryStatus = 'BLOCKED_GATE_LOCKED';
      reason = 'Cổng gửi tin thật (lifecycleOutboundEnabled) đang tắt chờ phê duyệt của TIM.';
    }

    const entry: NotificationLogEntry = {
      id: `ntf-${crypto.randomUUID().slice(0, 8)}`,
      idempotencyKey,
      userId: user.id,
      channel: input.channel,
      topic: input.topic,
      zaloTemplateTag: input.channel === 'zalo_oa' ? input.zaloTemplateTag || 'CUSTOMER_CARE' : undefined,
      title: input.title,
      previewBody: input.previewBody,
      deliveryStatus,
      reason,
      createdAt: now,
    };

    this.state.notificationLogs.unshift(entry);
    if (this.state.notificationLogs.length > 300) {
      this.state.notificationLogs.length = 300;
    }
    this.recordAudit(user.id, user.name, user.activeRole, `CONNECT_${deliveryStatus}`, `${input.channel}:${input.topic}`, deliveryStatus === 'SIMULATED_IN_APP' ? 'SUCCESS' : 'LOCKED', reason);
    return entry;
  }

  getConnectAnalytics() {
    const users = this.state.users;
    const logs = this.state.notificationLogs;
    const inAppOptIn = users.filter((u) => this.ensureCommunicationPrefs(u).channels.inApp && !this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    const emailOptIn = users.filter((u) => this.ensureCommunicationPrefs(u).channels.email && !this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    const zaloOaOptIn = users.filter((u) => this.ensureCommunicationPrefs(u).channels.zaloOa && !this.ensureCommunicationPrefs(u).unsubscribedAll).length;
    const unsubscribedCount = users.filter((u) => this.ensureCommunicationPrefs(u).unsubscribedAll).length;

    return {
      totalUsersDemo: users.length,
      inAppOptIn,
      emailOptIn,
      zaloOaOptIn,
      unsubscribedCount,
      totalMessagesLogged: logs.length,
      simulatedSent: logs.filter((l) => l.deliveryStatus === 'SIMULATED_IN_APP' || l.deliveryStatus === 'OPENED' || l.deliveryStatus === 'REPLIED').length,
      blockedNoConsent: logs.filter((l) => l.deliveryStatus === 'BLOCKED_NO_CONSENT').length,
      blockedFreqCap: logs.filter((l) => l.deliveryStatus === 'BLOCKED_FREQ_CAP').length,
      blockedGateLocked: logs.filter((l) => l.deliveryStatus === 'BLOCKED_GATE_LOCKED').length,
      blockedUnsubscribed: logs.filter((l) => l.deliveryStatus === 'BLOCKED_UNSUBSCRIBED').length,
      zaloOaConfigured: isZaloOaConfigured(),
      lifecycleOutboundEnabled: this.state.flags.lifecycleOutboundEnabled,
    };
  }

  queryAssistant(rawQuery: string) {
    const q = rawQuery.trim().toLowerCase();
    const suggestions: {
      kind: 'product' | 'service' | 'shop' | 'faq' | 'action';
      id: string;
      title: string;
      subtitle: string;
      reason: string;
      ctaLabel: string;
      href: string;
      priceLabel?: string;
    }[] = [];

    if (!q) {
      return {
        mode: 'DETERMINISTIC_LOCAL_ENGINE',
        disclaimer: 'Trợ lý nội bộ chạy bằng bộ lọc cục bộ miễn phí (không gọi API AI trả phí).',
        reply: 'Bạn có thể nói hoặc nhập: "mua gạo ST25", "cà phê phin", "giỏ đồ gia đình", "cắt tóc gần tôi", "gọi gas", "sửa máy lạnh", "xem điểm của tôi".',
        suggestions: [],
      };
    }

    // Intent shortcuts
    if (/(giỏ|gia đình|văn phòng|khu trọ|combo|basket)/i.test(q)) {
      suggestions.push({
        kind: 'action',
        id: 'act-smart-basket',
        title: 'Mở Smart Basket — Lập giỏ theo nhu cầu',
        subtitle: 'Gia đình / Văn phòng / Khu trọ / Cá nhân',
        reason: 'Gợi ý theo số người, quy cách và ngân sách bạn tự nhập.',
        ctaLabel: 'Mở ngay',
        href: '/smart-basket',
      });
    }
    if (/(điểm|reward|quyền lợi|coin|token)/i.test(q)) {
      suggestions.push({
        kind: 'action',
        id: 'act-rewards',
        title: 'Xem Sổ cái Quyền lợi (DEMO)',
        subtitle: 'Phân biệt pending / available / reversed',
        reason: 'Minh bạch nguồn phát sinh từng điểm, chưa quy đổi tiền mặt.',
        ctaLabel: 'Xem điểm',
        href: '/rewards',
      });
    }
    if (/(mua lại|đơn trước|reorder|lịch sử đơn)/i.test(q)) {
      suggestions.push({
        kind: 'action',
        id: 'act-orders',
        title: 'Xem đơn hàng & Mua lại nhanh',
        subtitle: 'Kiểm tra lại giá và tồn kho trước khi chốt',
        reason: 'Luôn hiển thị chênh lệch giá/phí để bạn duyệt trước.',
        ctaLabel: 'Xem đơn hàng',
        href: '/orders',
      });
    }

    // Match products
    const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
    for (const p of this.state.products) {
      const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary} ${p.categorySlug}`.toLowerCase();
      if (tokens.some((t) => hay.includes(t))) {
        const sku = p.skus[0];
        suggestions.push({
          kind: 'product',
          id: p.id,
          title: p.nameVi,
          subtitle: `${sku.label} · ${formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}`,
          reason: `Khớp từ khóa "${rawQuery.trim()}" · Tồn kho DEMO: ${sku.stockQty}`,
          ctaLabel: 'Xem sản phẩm',
          href: `/products/${p.id}`,
          priceLabel: `${sku.priceVnd.toLocaleString('vi-VN')} ₫`,
        });
      }
      if (suggestions.length >= 5) break;
    }

    // Match services
    if (suggestions.length < 5) {
      for (const sp of this.state.serviceProviders) {
        const hay = `${sp.name} ${sp.categorySlug} ${sp.descriptionVi} ${sp.offerings.map((o) => o.titleVi).join(' ')}`.toLowerCase();
        if (tokens.some((t) => hay.includes(t)) || (q.includes('cắt tóc') && sp.categorySlug === 'cat-toc') || (q.includes('gas') && sp.categorySlug === 'goi-gas') || (q.includes('máy lạnh') && sp.categorySlug === 'sua-chua')) {
          const off = sp.offerings[0];
          suggestions.push({
            kind: 'service',
            id: sp.id,
            title: sp.name,
            subtitle: `${sp.district} · ${off.titleVi}`,
            reason: 'Dịch vụ địa phương DEMO · Cần bạn xác nhận trước khi đặt',
            ctaLabel: off.pricingMode === 'QUOTE_REQUIRED' ? 'Yêu cầu báo giá' : 'Xem & đặt lịch',
            href: `/services/provider/${sp.slug}`,
            priceLabel: off.priceVnd ? `Từ ${off.priceVnd.toLocaleString('vi-VN')} ₫` : 'Cần báo giá',
          });
        }
        if (suggestions.length >= 5) break;
      }
    }

    // Match FAQ
    if (suggestions.length < 5) {
      for (const f of this.state.faqs) {
        if (tokens.some((t) => `${f.questionVi} ${f.answerVi}`.toLowerCase().includes(t))) {
          suggestions.push({
            kind: 'faq',
            id: f.id,
            title: f.questionVi,
            subtitle: f.answerVi,
            reason: 'Từ Trung tâm trợ giúp NEXA',
            ctaLabel: 'Mở trợ giúp',
            href: '/help',
          });
        }
        if (suggestions.length >= 5) break;
      }
    }

    return {
      mode: 'DETERMINISTIC_LOCAL_ENGINE',
      disclaimer: 'Kết quả tra cứu nội bộ từ dữ liệu DEMO (không gọi AI trả phí, không tự thực hiện đặt hàng).',
      reply:
        suggestions.length > 0
          ? `Tìm thấy ${suggestions.length} gợi ý phù hợp cho "${rawQuery.trim()}". Vui lòng kiểm tra thông tin trước khi thao tác.`
          : `Chưa tìm thấy mục khớp chính xác cho "${rawQuery.trim()}". Bạn thử tìm "gạo", "cà phê", "sữa", "cắt tóc", "gas" hoặc "máy lạnh".`,
      suggestions,
    };
  }
}

export const store = new NexaStore();
