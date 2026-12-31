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
  SEED_LEGAL_ENTITIES,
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
import { STORE_TEMPLATES, getStoreTemplateById, recommendEcosystemProductsForTemplate } from '../src/shared/storefrontTemplates.ts';
import type {
  AcademyCourse,
  AppMode,
  AttributionChannel,
  AuditEvent,
  Brand,
  BusinessModeResponsibility,
  CartItemInput,
  CartQuote,
  Category,
  ComboCampaign,
  CommissionLedgerEntry,
  CommissionRuleDraft,
  CommunicationPreferences,
  CommunityEvent,
  CommunityFundLedgerEntry,
  CommunityFundRequest,
  ConnectChannel,
  ConnectTopic,
  CreatorCollection,
  FaqItem,
  FeatureFlags,
  GrowthCampaign,
  GrowthMetricDef,
  InventoryMovement,
  LegacyRightsProfile,
  LegacyTransferClaim,
  LegacyWorkflowStatus,
  LegalEntity,
  MarginCalcInput,
  MarginCalcResult,
  MembershipTierDraft,
  NexaShop,
  NotificationLogEntry,
  OneIdCapabilityRole,
  Order,
  PartnerApplication,
  Product,
  PurchaseOrder,
  PurchaseOrderLine,
  PurchaseOrderStatus,
  ReferralAttributionEdge,
  ReferralDisputeRecord,
  ResolvedStorefrontItem,
  RewardBudgetCalcInput,
  RewardBudgetCalcResult,
  RewardLedgerEntry,
  RewardPolicyDraft,
  ServiceBooking,
  ServiceCategory,
  ServiceProvider,
  SkuRewardBudgetInput,
  SkuRewardBudgetResult,
  StoreBusinessMode,
  StoreCustomProduct,
  StoreInventoryBucket,
  StoreMarketingDraft,
  StoreMember,
  StorePolicySnapshot,
  StorePriceOverride,
  StoreProduct,
  StoreProductVariant,
  StoreTemplate,
  StoreTemplateId,
  SupplierRecord,
  SupportTicket,
  TokenLabState,
  UserProfile,
  UserRole,
  VoucherDef,
  WalletAuditSummary,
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
  referralEdges: ReferralAttributionEdge[];
  sessions: Map<string, SessionRecord>;
  // V3.3 Zero-Cost Storefront & Ecosystem Product Hub
  storeTemplates: StoreTemplate[];
  storeMembers: StoreMember[];
  storeProducts: StoreProduct[];
  storeProductVariants: StoreProductVariant[];
  storeCustomProducts: StoreCustomProduct[];
  storePriceOverrides: StorePriceOverride[];
  storePolicies: StorePolicySnapshot[];
  // V3.4 Distribution Network, Supplier Hub, PO & Multi-Owner Inventory
  purchaseOrders: PurchaseOrder[];
  storeInventoryBuckets: StoreInventoryBucket[];
  businessModeResponsibilities: BusinessModeResponsibility[];
  // V3.6 Lifetime Affiliate, Commission Ledger & Membership Draft
  commissionRulesDraft: CommissionRuleDraft[];
  commissionLedger: CommissionLedgerEntry[];
  membershipTiersDraft: MembershipTierDraft[];
  referralDisputes: ReferralDisputeRecord[];
  // V3.7 Legacy Rights Engine (DRAFT_DISABLED)
  legacyProfiles: LegacyRightsProfile[];
  legacyClaims: LegacyTransferClaim[];
  // V3.9 Legal Entities (distinct from brands/suppliers/stores/warehouses)
  legalEntities: LegalEntity[];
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
      {
        childUserId: 'usr-customer-b',
        parentUserId: 'usr-customer-a',
        channel: 'affiliate_link',
        consentAccepted: true,
        lockedAtAccountLevel: true,
        createdAt: '2026-11-18T08:00:00Z',
      },
    ],
    sessions: new Map<string, SessionRecord>(),
    storeTemplates: clone(STORE_TEMPLATES),
    storeMembers: clone(SEED_SHOPS).map((s) => ({
      id: `sm-${s.id}-owner`,
      storeId: s.id,
      userId: s.ownerUserId,
      role: 'owner' as const,
      createdAt: s.createdAt,
    })),
    storeProducts: clone(SEED_SHOPS).flatMap((s) =>
      s.featuredProductIds.map((pid, idx) => {
        const hubProd = SEED_PRODUCTS.find((p) => p.id === pid);
        return {
          id: `sp-${s.id}-${pid}`,
          storeId: s.id,
          sourceType: 'ECOSYSTEM' as const,
          productId: pid,
          visible: true,
          sellingStatus: hubProd?.lifecycleStatus === 'COMING_SOON' ? ('PENDING_VERIFICATION' as const) : ('ACTIVE_DRAFT' as const),
          sortOrder: idx,
          isFeatured: idx < 4,
          businessMode: 'DROPSHIP_FULFILLMENT' as StoreBusinessMode,
          fulfillmentSource: 'NEXA_HUB' as const,
          pricePolicyStatus: 'REFERENCE_ONLY' as const,
          lastSyncedHubRevision: hubProd?.passport.revision ?? 1,
          sourcePriceChangedAlert: false,
          createdAt: s.createdAt,
          updatedAt: s.createdAt,
        };
      }),
    ),
    storeProductVariants: clone(SEED_SHOPS).flatMap((s) =>
      s.featuredProductIds.flatMap((pid) => {
        const hubProd = SEED_PRODUCTS.find((p) => p.id === pid);
        if (!hubProd) return [];
        return hubProd.skus.map((sku) => ({
          id: `spv-${s.id}-${sku.id}`,
          storeProductId: `sp-${s.id}-${pid}`,
          storeId: s.id,
          variantId: sku.id,
          skuCode: sku.skuCode,
          enabled: true,
          storePriceVnd: null,
          customStockQty: null,
          pricePolicyStatus: 'INHERIT_HUB_REFERENCE' as const,
        }));
      }),
    ),
    storeCustomProducts: [],
    storePriceOverrides: [],
    storePolicies: [
      {
        policyType: 'SUPPLIER',
        code: 'POL-SUP-DRAFT-01',
        titleVi: 'Chính sách giá nhập & phân phối nhà cung cấp',
        status: 'LOCKED_PENDING_APPROVAL',
        noteVi: 'Không tự tạo giá nhập hay chiết khấu nhà cung cấp. Chờ bảng giá chính thức và phê duyệt từ Owner.',
        activeRatePct: null,
      },
      {
        policyType: 'FULFILLMENT',
        code: 'POL-FUL-DRAFT-01',
        titleVi: 'Chính sách giao vận & thực hiện đơn hàng',
        status: 'LOCKED_PENDING_APPROVAL',
        noteVi: 'Tạp hóa 0đ miễn phí khởi tạo gian hàng; KHÔNG mặc định miễn phí hàng hóa, vận chuyển hoặc dịch vụ thực hiện đơn.',
        activeRatePct: null,
      },
      {
        policyType: 'COMMISSION',
        code: 'POL-COM-DRAFT-01',
        titleVi: 'Chính sách hoa hồng CTV / gian hàng / F1 / F2',
        status: 'LOCKED_PENDING_APPROVAL',
        noteVi: 'Đang khóa toàn bộ tỷ lệ hoa hồng cho đến khi Owner phê duyệt. Không tự tính hay chi trả hoa hồng thật.',
        activeRatePct: null,
      },
    ],
    purchaseOrders: [],
    storeInventoryBuckets: [],
    businessModeResponsibilities: [
      {
        mode: 'RESALE_STOCK',
        labelVi: 'Tự nhập hàng & bán lại',
        seller: 'Chủ gian hàng Tạp hóa 0đ',
        supplier: 'NCC / Thương hiệu hệ sinh thái (qua PO)',
        inventoryHolder: 'Chủ gian hàng (STORE_OWNED)',
        deliveryOwner: 'Chủ gian hàng hoặc đối tác giao vận đã duyệt',
        paymentCollector: 'Khóa — chờ kích hoạt cổng thanh toán chính thức',
        returnOwner: 'Chủ gian hàng tiếp nhận đầu mối, đối soát NCC theo PO',
        approvalStatus: 'LOCKED_PENDING_OWNER_APPROVAL',
      },
      {
        mode: 'DROPSHIP_FULFILLMENT',
        labelVi: 'Bán qua kho NEXA / Dropship',
        seller: 'Chủ gian hàng Tạp hóa 0đ',
        supplier: 'NCC / Thương hiệu hệ sinh thái',
        inventoryHolder: 'NEXA Hub hoặc NCC (không cộng vào tồn riêng gian hàng)',
        deliveryOwner: 'NEXA Hub / NCC (chờ ký SLA vận chuyển)',
        paymentCollector: 'Khóa — chờ cấu hình luồng thu hộ chính thức',
        returnOwner: 'NEXA phối hợp NCC theo chính sách đổi trả được duyệt',
        approvalStatus: 'LOCKED_PENDING_OWNER_APPROVAL',
      },
      {
        mode: 'COLLABORATOR_COMMISSION',
        labelVi: 'Cộng tác viên / Giới thiệu đơn',
        seller: 'NEXA LIFE (gian hàng chính)',
        supplier: 'NCC / Thương hiệu hệ sinh thái',
        inventoryHolder: 'NEXA Hub / NCC',
        deliveryOwner: 'NEXA Hub / đối tác 3PL đã duyệt',
        paymentCollector: 'Khóa — chờ kích hoạt cổng thanh toán chính thức',
        returnOwner: 'NEXA LIFE CSKH & NCC',
        approvalStatus: 'LOCKED_PENDING_OWNER_APPROVAL',
      },
      {
        mode: 'CUSTOM_SELF_SOLD',
        labelVi: 'Sản phẩm riêng của gian hàng',
        seller: 'Chủ gian hàng (tự chịu trách nhiệm pháp lý)',
        supplier: 'Nguồn riêng do chủ gian hàng tự khai báo',
        inventoryHolder: 'Chủ gian hàng (cô lập riêng gian hàng)',
        deliveryOwner: 'Chủ gian hàng tự giao',
        paymentCollector: 'Khóa — chưa mở thanh toán qua nền tảng',
        returnOwner: 'Chủ gian hàng chịu trách nhiệm trực tiếp với khách',
        approvalStatus: 'LOCKED_PENDING_OWNER_APPROVAL',
      },
    ],
    commissionRulesDraft: [
      { id: 'cr-f1-5', policyVersion: 'DRAFT-F1-REF-01', scopeType: 'GLOBAL_DRAFT', ratePct: 5, effectiveFrom: '2026-12-30', status: 'DRAFT_PENDING_APPROVAL', noteVi: 'Mức tham chiếu F1 gốc 5% (KHÔNG phải chính sách thương mại đã duyệt).' },
      { id: 'cr-f1-6', policyVersion: 'DRAFT-F1-REF-02', scopeType: 'BRAND', scopeId: 'br-roar', ratePct: 6, effectiveFrom: '2026-12-30', status: 'DRAFT_PENDING_APPROVAL', noteVi: 'Mức tham chiếu F1 gốc 6% chờ kiểm tra biên lợi nhuận & duyệt.' },
      { id: 'cr-f1-8', policyVersion: 'DRAFT-F1-REF-03', scopeType: 'BRAND', scopeId: 'br-pure', ratePct: 8, effectiveFrom: '2026-12-30', status: 'DRAFT_PENDING_APPROVAL', noteVi: 'Mức tham chiếu F1 gốc 8% chờ duyệt bảng giá NCC.' },
      { id: 'cr-f1-12', policyVersion: 'DRAFT-F1-REF-04', scopeType: 'PARTNER_TYPE', scopeId: 'campaign_approved', ratePct: 12, effectiveFrom: '2026-12-30', status: 'DRAFT_PENDING_APPROVAL', noteVi: 'Mức tham chiếu F1 gốc 12% chỉ áp dụng nếu có ngân sách chiến dịch được duyệt.' },
    ],
    commissionLedger: [],
    membershipTiersDraft: [
      { tier: 'MEMBER', labelVi: 'Member', thresholdVnd: 0, benefitPct: 0, status: 'DRAFT_PENDING_APPROVAL' },
      { tier: 'SILVER', labelVi: 'Silver', thresholdVnd: 2000000, benefitPct: 2, status: 'DRAFT_PENDING_APPROVAL' },
      { tier: 'GOLD', labelVi: 'Gold', thresholdVnd: 5000000, benefitPct: 3, status: 'DRAFT_PENDING_APPROVAL' },
      { tier: 'PLATINUM', labelVi: 'Platinum', thresholdVnd: 15000000, benefitPct: 5, status: 'DRAFT_PENDING_APPROVAL' },
      { tier: 'DIAMOND', labelVi: 'Diamond', thresholdVnd: 30000000, benefitPct: 8, status: 'DRAFT_PENDING_APPROVAL' },
      { tier: 'SUPER_VIP', labelVi: 'Super VIP', thresholdVnd: 60000000, benefitPct: 12, status: 'DRAFT_PENDING_APPROVAL' },
    ],
    referralDisputes: [],
    legacyProfiles: [],
    legacyClaims: [],
    legalEntities: clone(SEED_LEGAL_ENTITIES),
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

  attributeReferral(
    childUserId: string,
    referralCode: string,
    options?: { channel?: AttributionChannel; sourceStoreId?: string },
  ): { ok: boolean; error?: string; depth?: number; lockedAtAccountLevel?: boolean } {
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

    // Never auto-overwrite existing lifetime account referrer!
    const existing = this.state.referralEdges.find((e) => e.childUserId === child.id);
    if (existing) {
      return { ok: false, error: 'Tài khoản đã gắn người giới thiệu dài hạn; không tự ghi đè. Vui lòng gửi khiếu nại để xác minh.' };
    }

    this.state.referralEdges.push({
      childUserId: child.id,
      parentUserId: parent.id,
      channel: options?.channel || 'affiliate_link',
      sourceStoreId: options?.sourceStoreId,
      consentAccepted: true,
      lockedAtAccountLevel: true,
      createdAt: new Date().toISOString(),
    });
    child.referredByUserId = parent.id;
    this.recordAudit(
      child.id,
      child.name,
      child.activeRole,
      'REFERRAL_ATTRIBUTED',
      parent.referralCode,
      'SUCCESS',
      `Gắn liên kết Lifetime F1 trực tiếp (channel=${options?.channel || 'affiliate_link'}, F2/multi-level=DISABLED).`,
    );
    return { ok: true, depth: 1, lockedAtAccountLevel: true };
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
        reply: 'Bạn có thể hỏi: "xịt muỗi kittdy", "chuối sấy dalat dưới 60k", "dầu tràm pure", "cà phê phin roar", "nước giặt onlin 5kg", "giỏ đồ gia đình", "cắt tóc gần tôi".',
        suggestions: [],
      };
    }

    // Budget parser (e.g. "dưới 100k", "dưới 60000", "under 50k")
    let maxBudgetVnd: number | null = null;
    const budgetMatch = q.match(/(?:dưới|duoi|<|<=|under|tầm|tam)\s*(\d+(?:[.,]\d+)?)\s*(k|ngàn|nghin|nghìn|đ|d|vnd)?/i);
    if (budgetMatch) {
      const rawNum = Number(budgetMatch[1].replace(',', '.'));
      const unit = (budgetMatch[2] || '').toLowerCase();
      if (Number.isFinite(rawNum) && rawNum > 0) {
        maxBudgetVnd = unit === 'k' || unit.startsWith('ng') || rawNum < 1000 ? Math.round(rawNum * 1000) : Math.round(rawNum);
      }
    }
    const wantsCompare = /(so sánh|so sanh|loại nào rẻ|loai nao re|rẻ hơn|đơn giá|quy cách nào lợi)/i.test(q);
    const wantsUsage = /(cách dùng|cach dung|hướng dẫn|huong dan|bảo quản|bao quan|an toàn|an toan)/i.test(q);

    // Intent shortcuts
    if (/(giỏ|văn phòng|khu trọ|combo|basket|ăn nhẹ|an nhe)/i.test(q)) {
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

    // Storefront shortcuts for brand lines
    if (q.includes('kittdy')) {
      suggestions.push({
        kind: 'shop',
        id: 'shop-kittdy',
        title: 'ONLIN — Dòng sản phẩm KITTDY',
        subtitle: 'KITTDY thuộc thương hiệu ONLIN (2 sản phẩm PDF tham chiếu)',
        reason: 'Xem đúng cấu trúc thương hiệu chính thức từ Owner.',
        ctaLabel: 'Mở dòng KITTDY',
        href: '/shop/kittdy',
      });
    } else if (q.includes('yuri')) {
      suggestions.push({
        kind: 'shop',
        id: 'shop-yuri',
        title: 'ONLIN — Dòng sản phẩm YURI',
        subtitle: 'YURI thuộc thương hiệu ONLIN (1 sản phẩm PDF tham chiếu)',
        reason: 'Xem đúng cấu trúc thương hiệu chính thức từ Owner.',
        ctaLabel: 'Mở dòng YURI',
        href: '/shop/yuri',
      });
    } else if (/(dalat|đà lạt|dnf|sấy giòn|sấy dẻo)/i.test(q)) {
      suggestions.push({
        kind: 'shop',
        id: 'shop-dnf',
        title: 'Gian hàng Dalat Natural Food (Đà Lạt Tự Nhiên)',
        subtitle: '16 sản phẩm nội địa · 32 quy cách từ dalatnaturalfood.vn',
        reason: 'Trái cây & rau củ sấy Đà Lạt (giá tham khảo website, chờ xác nhận kho).',
        ctaLabel: 'Xem gian hàng',
        href: '/shop/dalat-natural-food',
      });
    }

    // Stopwords removed so multi-word queries rank accurately
    const stop = new Set(['mua', 'cho', 'tìm', 'tim', 'tôi', 'toi', 'có', 'co', 'không', 'khong', 'dưới', 'duoi', 'trên', 'tren', 'của', 'cua', 'và', 'va', 'với', 'voi', 'giá', 'gia', 'cách', 'cach', 'dùng', 'dung', 'nào', 'nao', 'loại', 'loai', 'gợi', 'goi', 'sản', 'san', 'phẩm', 'pham', 'dòng', 'dong']);
    const rawTokens = q.split(/[\s,?.!]+/).filter((t) => t.length >= 2 && !stop.has(t) && !/^\d+k?$/.test(t));
    const tokens = rawTokens.length > 0 ? rawTokens : q.split(/\s+/).filter((t) => t.length >= 2);

    const scored = this.state.products
      .map((p) => {
        const skuText = p.skus
          .map((s) => `${s.skuCode} ${s.sourcePdfCode || ''} ${s.label}`)
          .join(' ');
        const hay = `${p.nameVi} ${p.nameEn} ${p.productLineName || ''} ${p.subCategory || ''} ${p.specSummary} ${p.categorySlug} ${p.fragrance || ''} ${p.intendedUse || ''} ${p.flavorProfile || ''} ${p.texture || ''} ${p.sourceProductCode || ''} ${p.usageInstructions || ''} ${skuText}`.toLowerCase();
        let score = 0;
        for (const t of tokens) {
          if (hay.includes(t)) score += p.nameVi.toLowerCase().includes(t) || (p.productLineName || '').toLowerCase().includes(t) ? 3 : 1;
        }
        // Alias hints
        if (/(dalat|đà lạt|dnf)/i.test(q) && p.brandId === 'br-dnf') score += 3;
        if (/(pure|tinh dầu|dầu tràm)/i.test(q) && p.brandId === 'br-pure') score += 2;
        if (/(roar|cà phê|ca phe|phin)/i.test(q) && p.brandId === 'br-roar') score += 2;
        if (/(onlin|nước giặt|nước rửa chén|lau sàn)/i.test(q) && p.brandId === 'br-onlin') score += 2;

        // Pick best matching SKU within budget if specified
        const eligibleSkus = maxBudgetVnd ? p.skus.filter((s) => s.priceVnd > 0 && s.priceVnd <= maxBudgetVnd!) : p.skus;
        if (maxBudgetVnd && eligibleSkus.length === 0) return { p, score: 0, sku: p.skus[0] };
        const bestSku = eligibleSkus.sort((a, b) => a.priceVnd - b.priceVnd)[0] || p.skus[0];
        return { p, score, sku: bestSku };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const { p, sku } of scored) {
      if (suggestions.length >= 6) break;
      const isUnverified = sku.orderable === false || p.lifecycleStatus === 'COMING_SOON' || sku.availability === 'UNVERIFIED';
      const stockNote = p.lifecycleStatus === 'COMING_SOON'
        ? 'Sắp ra mắt (Coming Soon)'
        : isUnverified
          ? 'Chờ xác nhận kho thật (giá tham khảo nguồn)'
          : `Tồn kho DEMO: ${sku.stockQty}`;

      let extraReason = '';
      if (wantsCompare && p.skus.length > 1) {
        const sorted = [...p.skus].sort((a, b) => a.priceVnd - b.priceVnd);
        extraReason = ` · ${p.skus.length} quy cách (${sorted[0].priceVnd.toLocaleString('vi-VN')}–${sorted[sorted.length - 1].priceVnd.toLocaleString('vi-VN')} ₫)`;
      } else if (wantsUsage && (p.usageInstructions || p.passport.usageGuide)) {
        extraReason = ` · Hướng dẫn: ${(p.usageInstructions || p.passport.usageGuide).slice(0, 80)}`;
      }
      if (maxBudgetVnd) {
        extraReason += ` · Trong ngân sách ≤ ${maxBudgetVnd.toLocaleString('vi-VN')} ₫`;
      }

      suggestions.push({
        kind: 'product',
        id: p.id,
        title: p.nameVi,
        subtitle: `${p.productLineName ? `${p.productLineName} · ` : ''}${sku.label} · ${formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}`,
        reason: `${stockNote}${extraReason}`,
        ctaLabel: 'Xem sản phẩm',
        href: `/products/${p.id}`,
        priceLabel: `${sku.priceVnd.toLocaleString('vi-VN')} ₫`,
      });
    }

    // Match services
    if (suggestions.length < 6) {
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
        if (suggestions.length >= 6) break;
      }
    }

    // Match FAQ
    if (suggestions.length < 6) {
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
        if (suggestions.length >= 6) break;
      }
    }

    return {
      mode: 'DETERMINISTIC_LOCAL_ENGINE',
      disclaimer:
        'Trả lời dựa trên dữ liệu danh mục nội bộ đã nạp (không gọi AI trả phí, không bịa thông tin dinh dưỡng/y tế/tồn kho, không tự động đặt hàng).',
      reply:
        suggestions.length > 0
          ? `Tìm thấy ${suggestions.length} gợi ý bám sát dữ liệu thật cho "${rawQuery.trim()}"${maxBudgetVnd ? ` (lọc ≤ ${maxBudgetVnd.toLocaleString('vi-VN')} ₫)` : ''}. Vui lòng mở từng sản phẩm để xem trạng thái xác minh.`
          : `Chưa tìm thấy thông tin khớp trong danh mục hiện có cho "${rawQuery.trim()}". Các chỉ số chưa có trên hồ sơ nhà cung cấp (như dinh dưỡng/tồn kho thật) sẽ được để trạng thái chờ xác nhận. Thử hỏi "kittdy", "yuri", "chuối sấy dalat dưới 60k", "dầu tràm pure" hoặc "cà phê roar".`,
      suggestions,
    };
  }

  // ==========================================================================
  // V3.3 Zero-Cost Storefront & Ecosystem Product Hub (Idempotent Links)
  // ==========================================================================
  isStoreOwnerOrMember(shop: NexaShop, user?: UserProfile): boolean {
    if (!user) return false;
    if (this.hasRole(user, ['superadmin', 'admin'])) return true;
    if (shop.ownerUserId === user.id) return true;
    return this.state.storeMembers.some((m) => m.storeId === shop.id && m.userId === user.id);
  }

  linkEcosystemProduct(
    storeId: string,
    productId: string,
    options?: {
      isFeatured?: boolean;
      businessMode?: StoreBusinessMode;
      selectedVariantIds?: string[];
      sortOrder?: number;
    },
  ): StoreProduct | null {
    const hubProduct = this.state.products.find((p) => p.id === productId);
    if (!hubProduct) return null;

    // Unique constraint (storeId, productId) -> idempotent!
    const existing = this.state.storeProducts.find(
      (sp) => sp.storeId === storeId && sp.sourceType === 'ECOSYSTEM' && sp.productId === productId,
    );
    const now = new Date().toISOString();
    if (existing) {
      if (options?.isFeatured !== undefined) existing.isFeatured = options.isFeatured;
      if (options?.businessMode) existing.businessMode = options.businessMode;
      if (options?.sortOrder !== undefined) existing.sortOrder = options.sortOrder;
      existing.visible = true;
      existing.updatedAt = now;
      if (options?.selectedVariantIds) {
        this.syncStoreProductVariants(existing, hubProduct, options.selectedVariantIds);
      }
      return existing;
    }

    const nextOrder =
      options?.sortOrder ??
      this.state.storeProducts.filter((sp) => sp.storeId === storeId).length;
    const isBlocked = hubProduct.lifecycleStatus === 'COMING_SOON';
    const created: StoreProduct = {
      id: `sp-${storeId}-${productId}`,
      storeId,
      sourceType: 'ECOSYSTEM',
      productId,
      visible: true,
      sellingStatus: isBlocked ? 'PENDING_VERIFICATION' : 'ACTIVE_DRAFT',
      sortOrder: nextOrder,
      isFeatured: options?.isFeatured ?? false,
      businessMode: options?.businessMode ?? 'DROPSHIP_FULFILLMENT',
      fulfillmentSource: 'NEXA_HUB',
      pricePolicyStatus: 'REFERENCE_ONLY',
      lastSyncedHubRevision: hubProduct.passport.revision ?? 1,
      sourcePriceChangedAlert: false,
      createdAt: now,
      updatedAt: now,
    };
    this.state.storeProducts.push(created);
    this.syncStoreProductVariants(created, hubProduct, options?.selectedVariantIds);

    const shop = this.state.shops.find((s) => s.id === storeId);
    if (shop && !shop.featuredProductIds.includes(productId)) {
      shop.featuredProductIds.push(productId);
    }
    return created;
  }

  private syncStoreProductVariants(
    storeProduct: StoreProduct,
    hubProduct: Product,
    selectedVariantIds?: string[],
  ): void {
    const selectedSet = selectedVariantIds && selectedVariantIds.length > 0 ? new Set(selectedVariantIds) : null;
    for (const sku of hubProduct.skus) {
      const existingVar = this.state.storeProductVariants.find(
        (v) => v.storeProductId === storeProduct.id && v.variantId === sku.id,
      );
      const enabled = selectedSet ? selectedSet.has(sku.id) : true;
      if (existingVar) {
        existingVar.enabled = enabled;
        existingVar.skuCode = sku.skuCode;
      } else {
        this.state.storeProductVariants.push({
          id: `spv-${storeProduct.storeId}-${sku.id}`,
          storeProductId: storeProduct.id,
          storeId: storeProduct.storeId,
          variantId: sku.id,
          skuCode: sku.skuCode,
          enabled,
          storePriceVnd: null,
          customStockQty: null,
          pricePolicyStatus: 'INHERIT_HUB_REFERENCE',
        });
      }
    }
  }

  applyStoreTemplate(
    shop: NexaShop,
    templateId: StoreTemplateId,
    options?: { addRecommended?: boolean },
  ): { addedCount: number; template: StoreTemplate } {
    const tpl = getStoreTemplateById(templateId);
    shop.templateId = tpl.id;
    shop.shopType = tpl.mappedShopType;
    shop.categories = tpl.defaultCategories.length > 0 ? [...tpl.defaultCategories] : shop.categories;
    shop.ecosystemMixTargetPct = tpl.recommendedEcosystemPct;
    shop.customMixTargetPct = tpl.recommendedCustomPct;

    // Never wipe custom products or saved store configs!
    let addedCount = 0;
    if (options?.addRecommended) {
      const recs = recommendEcosystemProductsForTemplate(tpl.id, this.state.products, 12);
      for (const p of recs) {
        const already = this.state.storeProducts.some(
          (sp) => sp.storeId === shop.id && sp.productId === p.id,
        );
        if (!already) {
          this.linkEcosystemProduct(shop.id, p.id, { isFeatured: addedCount < 4 });
          addedCount += 1;
        }
      }
    }
    return { addedCount, template: tpl };
  }

  resolveStorefrontCatalog(shop: NexaShop, includeHidden = false): ResolvedStorefrontItem[] {
    const links = this.state.storeProducts
      .filter((sp) => sp.storeId === shop.id && (includeHidden || sp.visible))
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const resolved: ResolvedStorefrontItem[] = [];
    for (const link of links) {
      if (link.sourceType === 'ECOSYSTEM' && link.productId) {
        const hub = this.state.products.find((p) => p.id === link.productId);
        if (!hub) continue;
        const brand = this.state.brands.find((b) => b.id === hub.brandId);
        const isComingSoon = hub.lifecycleStatus === 'COMING_SOON';
        const isRecalled = hub.lifecycleStatus === 'ARCHIVED' || link.sellingStatus === 'BLOCKED_DISCONTINUED';
        const varLinks = this.state.storeProductVariants.filter((v) => v.storeProductId === link.id);
        const varMap = new Map(varLinks.map((v) => [v.variantId, v]));

        const variants = hub.skus.map((sku) => {
          const vl = varMap.get(sku.id);
          const skuBlocked = isRecalled || isComingSoon || sku.orderable === false || sku.availability === 'UNVERIFIED';
          return {
            variantId: sku.id,
            skuCode: sku.skuCode,
            label: sku.label,
            referencePriceVnd: sku.priceVnd,
            storeDisplayPriceVnd: vl?.storePriceVnd ?? sku.priceVnd,
            weightGrams: sku.weightGrams,
            volumeMl: sku.volumeMl ?? undefined,
            enabled: vl ? vl.enabled : true,
            orderable: !skuBlocked,
            availability: sku.availability,
          };
        });
        const anyOrderable = !isRecalled && variants.some((v) => v.enabled && v.orderable);
        const blockedReason = isRecalled
          ? 'Sản phẩm đã ngừng cung cấp hoặc thu hồi tại Product Hub.'
          : isComingSoon
            ? 'Sản phẩm Coming Soon — chưa mở đặt hàng.'
            : !anyOrderable
              ? 'Sản phẩm nguồn chưa xác nhận tồn kho thật — tạm khóa giao dịch mới.'
              : undefined;

        resolved.push({
          storeProductId: link.id,
          sourceType: 'ECOSYSTEM',
          productId: hub.id,
          nameVi: hub.nameVi, // Always live-inherited from Hub!
          brandName: brand?.name || 'NEXA',
          productLineName: hub.productLineName,
          categorySlug: hub.categorySlug,
          subCategory: hub.subCategory ?? undefined,
          imageUrl: hub.imageUrl,
          shortDescription: hub.shortDescription || hub.specSummary,
          visible: link.visible,
          isFeatured: link.isFeatured,
          sortOrder: link.sortOrder,
          sellingStatus: isRecalled ? 'BLOCKED_DISCONTINUED' : link.sellingStatus,
          businessMode: link.businessMode,
          fulfillmentSource: link.fulfillmentSource,
          orderable: anyOrderable,
          blockedReason,
          sourcePriceChangedAlert: link.sourcePriceChangedAlert || hub.passport.revision > link.lastSyncedHubRevision,
          hubLifecycleStatus: hub.lifecycleStatus ?? undefined,
          variants,
        });
      } else if (link.sourceType === 'CUSTOM' && link.customProductId) {
        const cp = this.state.storeCustomProducts.find(
          (c) => c.id === link.customProductId && c.storeId === shop.id,
        );
        if (!cp) continue;
        resolved.push({
          storeProductId: link.id,
          sourceType: 'CUSTOM',
          productId: cp.id,
          nameVi: cp.nameVi,
          brandName: cp.brandName,
          categorySlug: cp.categorySlug,
          imageUrl: cp.imageUrl,
          shortDescription: cp.descriptionVi,
          visible: link.visible,
          isFeatured: link.isFeatured,
          sortOrder: link.sortOrder,
          sellingStatus: link.sellingStatus,
          businessMode: 'CUSTOM_SELF_SOLD',
          fulfillmentSource: 'STORE_SELF',
          orderable: false, // Commercial gate OFF in PREVIEW_DEMO
          blockedReason: 'Sản phẩm riêng của gian hàng — chưa mở thanh toán/thương mại thật trong PREVIEW_DEMO.',
          sourcePriceChangedAlert: false,
          variants: (cp.variants && cp.variants.length > 0
            ? cp.variants
            : [{ label: cp.unitLabel, priceVnd: cp.priceVnd, stockQty: cp.stockQty, skuCode: cp.internalSku }]
          ).map((v, idx) => ({
            variantId: `${cp.id}-v${idx}`,
            skuCode: v.skuCode || `${cp.internalSku}-${idx + 1}`,
            label: v.label,
            referencePriceVnd: v.priceVnd,
            storeDisplayPriceVnd: v.priceVnd,
            weightGrams: 0,
            enabled: true,
            orderable: false,
          })),
          customProductMeta: {
            supplierSource: cp.supplierSource,
            deliveryMethod: cp.deliveryMethod,
            legalNote: cp.legalNote,
            hubSubmissionStatus: cp.hubSubmissionStatus,
          },
        });
      }
    }
    return resolved;
  }

  getStoreMixSummary(shop: NexaShop) {
    const all = this.state.storeProducts.filter((sp) => sp.storeId === shop.id && sp.visible);
    const ecosystemCount = all.filter((sp) => sp.sourceType === 'ECOSYSTEM').length;
    const customCount = all.filter((sp) => sp.sourceType === 'CUSTOM').length;
    const total = ecosystemCount + customCount;
    return {
      total,
      ecosystemCount,
      customCount,
      ecosystemPct: total > 0 ? Math.round((ecosystemCount / total) * 100) : 0,
      customPct: total > 0 ? Math.round((customCount / total) * 100) : 0,
      targetEcosystemPct: shop.ecosystemMixTargetPct ?? 80,
      targetCustomPct: shop.customMixTargetPct ?? 20,
      guidanceNote: 'Cơ cấu 80/20 chỉ là gợi ý tham khảo, không bắt buộc và không tự tạo sản phẩm riêng giả.',
    };
  }

  // ==========================================================================
  // V3.4 Distribution Network, PO Management, Multi-Owner Inventory & Margin
  // ==========================================================================
  getPackPerCarton(sku: Product['skus'][number]): number {
    if (typeof sku.packPerCarton === 'number' && Number.isFinite(sku.packPerCarton) && sku.packPerCarton > 0) {
      return Math.floor(sku.packPerCarton);
    }
    return 1;
  }

  calculateStoreMargin(input: MarginCalcInput): MarginCalcResult {
    const sellingPriceVnd = Math.max(0, Math.round(input.sellingPriceVnd));
    const unitCostVnd = Math.max(0, Math.round(input.unitCostVnd));
    const quantity = Math.max(1, Math.min(100000, Math.floor(input.quantity)));
    const shippingCostVnd = Math.max(0, Math.round(input.shippingCostVnd));
    const handlingFeeVnd = Math.max(0, Math.round(input.handlingFeeVnd));
    const commissionPct = Math.max(0, Math.min(100, Number(input.commissionPct) || 0));
    const fixedCostVnd = Math.max(0, Math.round(input.fixedCostVnd ?? 0));

    const revenueVnd = sellingPriceVnd * quantity;
    const cogsVnd = unitCostVnd * quantity;
    const commissionVnd = Math.round((revenueVnd * commissionPct) / 100);
    const grossProfitVnd = revenueVnd - cogsVnd;
    const netAfterCostsVnd = revenueVnd - cogsVnd - shippingCostVnd - handlingFeeVnd - commissionVnd - fixedCostVnd;

    const grossMarginPct = revenueVnd > 0 ? Math.round((grossProfitVnd / revenueVnd) * 1000) / 10 : 0;
    const netMarginPct = revenueVnd > 0 ? Math.round((netAfterCostsVnd / revenueVnd) * 1000) / 10 : 0;

    const commissionPerUnitVnd = Math.round((sellingPriceVnd * commissionPct) / 100);
    const variablePerUnitVnd =
      unitCostVnd + commissionPerUnitVnd + Math.round((shippingCostVnd + handlingFeeVnd) / quantity);
    const contributionPerUnitVnd = sellingPriceVnd - variablePerUnitVnd;
    const breakEvenUnits =
      fixedCostVnd > 0 && contributionPerUnitVnd > 0
        ? Math.ceil(fixedCostVnd / contributionPerUnitVnd)
        : null;

    return {
      mode: 'PROJECTED_ESTIMATE_ONLY',
      revenueVnd,
      cogsVnd,
      commissionVnd,
      grossProfitVnd,
      netAfterCostsVnd,
      grossMarginPct,
      netMarginPct,
      contributionPerUnitVnd,
      breakEvenUnits,
      disclaimerVi:
        'Số liệu ước tính do chủ gian hàng tự nhập (integer VND). Không phải doanh thu thật, không phải bảng giá sỉ hay hoa hồng chính thức.',
    };
  }

  createPurchaseOrderDraft(
    shop: NexaShop,
    user: UserProfile,
    input: {
      supplierId: string;
      status?: 'DRAFT_PO' | 'QUOTE_REQUESTED';
      note?: string;
      items: Array<{ skuId: string; orderUnit: 'unit' | 'carton'; orderedQty: number }>;
    },
  ): { ok: boolean; error?: string; purchaseOrder?: PurchaseOrder } {
    const supplier = this.state.suppliers.find((s) => s.id === input.supplierId);
    if (!supplier) {
      return { ok: false, error: 'Không tìm thấy nhà cung cấp trong Supplier Hub.' };
    }
    const lines: PurchaseOrderLine[] = [];
    for (const item of input.items) {
      const qty = Math.max(1, Math.min(5000, Math.floor(item.orderedQty)));
      const found = this.findSku(item.skuId);
      if (!found) {
        return { ok: false, error: `Không tìm thấy SKU ${item.skuId} trong Product Hub.` };
      }
      const { product, sku } = found;
      const packPerCarton = this.getPackPerCarton(sku);
      const effectiveUnit: 'unit' | 'carton' = item.orderUnit === 'carton' && packPerCarton > 1 ? 'carton' : 'unit';
      const totalUnits = qty * (effectiveUnit === 'carton' ? packPerCarton : 1);
      const refPrice = sku.referencePriceVnd ?? sku.priceVnd;
      lines.push({
        id: `pol-${crypto.randomUUID().slice(0, 8)}`,
        productId: product.id,
        variantId: sku.id,
        skuCode: sku.skuCode,
        productNameVi: product.nameVi,
        variantLabel: sku.label,
        imageUrl: product.imageUrl,
        orderUnit: effectiveUnit,
        packPerCarton,
        orderedQty: qty,
        totalUnits,
        referenceUnitPriceVnd: refPrice,
        wholesaleUnitPriceVnd: null, // NEVER invent wholesale price before supplier approval!
        lineSubtotalReferenceVnd: refPrice * totalUnits,
        receivedQty: 0,
        defectiveQty: 0,
        shortageQty: totalUnits,
      });
    }
    if (lines.length === 0) {
      return { ok: false, error: 'Đơn nhập PO cần ít nhất 1 dòng sản phẩm.' };
    }

    const now = new Date().toISOString();
    const status: PurchaseOrderStatus = input.status === 'QUOTE_REQUESTED' ? 'QUOTE_REQUESTED' : 'DRAFT_PO';
    const po: PurchaseOrder = {
      id: `po-${crypto.randomUUID().slice(0, 8)}`,
      poCode: `PO-${shop.id.toUpperCase().replace(/[^A-Z0-9]/g, '')}-${Date.now().toString().slice(-5)}`,
      storeId: shop.id,
      supplierId: supplier.id,
      supplierName: supplier.name,
      orderType: 'PURCHASE_ORDER_WHOLESALE',
      status,
      lines,
      totalReferenceValueVnd: lines.reduce((sum, l) => sum + l.lineSubtotalReferenceVnd, 0),
      totalConfirmedWholesaleVnd: null,
      moqCheckStatus: 'PENDING_SUPPLIER_MOQ',
      sentToRealSupplier: false, // Hard-locked false!
      createdByUserId: user.id,
      createdByName: user.name,
      note: input.note?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
      events: [
        {
          at: now,
          status,
          note:
            status === 'QUOTE_REQUESTED'
              ? 'Tạo yêu cầu báo giá nhập hàng (BẢN NHÁP — chưa gửi tới nhà cung cấp thật).'
              : 'Tạo đơn nhập hàng nháp PO (tách biệt hoàn toàn khỏi đơn bán lẻ).',
          actor: user.name,
        },
      ],
    };

    this.state.purchaseOrders.unshift(po);
    this.recordAudit(
      user.id,
      user.name,
      user.activeRole,
      'PO_DRAFT_CREATED',
      `${shop.slug}:${po.poCode}`,
      'SUCCESS',
      `${lines.length} dòng, supplier=${supplier.id}, sentToRealSupplier=false`,
    );
    return { ok: true, purchaseOrder: po };
  }

  transitionPurchaseOrder(
    shop: NexaShop,
    poId: string,
    targetStatus: 'QUOTE_REQUESTED' | 'CONFIRMED_DRAFT' | 'CANCELLED',
    user: UserProfile,
    note?: string,
  ): { ok: boolean; error?: string; purchaseOrder?: PurchaseOrder } {
    const po = this.state.purchaseOrders.find((p) => p.id === poId && p.storeId === shop.id);
    if (!po) return { ok: false, error: 'Không tìm thấy đơn nhập PO trong gian hàng này.' };
    if (po.status === 'RECEIVED_RECONCILED' || po.status === 'CANCELLED') {
      return { ok: false, error: 'Không thể đổi trạng thái đơn nhập đã hoàn tất hoặc đã hủy.' };
    }
    const now = new Date().toISOString();
    po.status = targetStatus;
    po.sentToRealSupplier = false;
    po.updatedAt = now;
    po.events.push({
      at: now,
      status: targetStatus,
      note: note?.trim() || `Chuyển trạng thái sang ${targetStatus} (nội bộ bản nháp, chưa gửi NCC thật).`,
      actor: user.name,
    });
    this.recordAudit(user.id, user.name, user.activeRole, 'PO_STATUS_CHANGED', `${shop.slug}:${po.poCode}`, 'SUCCESS', targetStatus);
    return { ok: true, purchaseOrder: po };
  }

  receivePurchaseOrder(
    shop: NexaShop,
    poId: string,
    user: UserProfile,
    receipts: Array<{ lineId: string; receivedQty: number; defectiveQty: number; lotCode?: string; expiryDate?: string; note?: string }>,
  ): { ok: boolean; error?: string; purchaseOrder?: PurchaseOrder; updatedBuckets?: StoreInventoryBucket[] } {
    const po = this.state.purchaseOrders.find((p) => p.id === poId && p.storeId === shop.id);
    if (!po) return { ok: false, error: 'Không tìm thấy đơn nhập PO trong gian hàng này.' };
    if (po.status === 'CANCELLED') {
      return { ok: false, error: 'Đơn nhập PO đã bị hủy, không thể nhận hàng.' };
    }

    const now = new Date().toISOString();
    const updatedBuckets: StoreInventoryBucket[] = [];

    for (const r of receipts) {
      const line = po.lines.find((l) => l.id === r.lineId);
      if (!line) continue;
      const rec = Math.max(0, Math.min(line.totalUnits, Math.floor(r.receivedQty)));
      const def = Math.max(0, Math.min(rec, Math.floor(r.defectiveQty)));
      const goodQty = Math.max(0, rec - def);

      line.receivedQty = rec;
      line.defectiveQty = def;
      line.shortageQty = Math.max(0, line.totalUnits - rec);
      if (r.note) line.note = r.note.trim();

      // Update ONLY THIS store's STORE_OWNED inventory bucket (never touch global Hub stock or other stores!)
      let bucket = this.state.storeInventoryBuckets.find(
        (b) => b.storeId === shop.id && b.variantId === line.variantId && b.ownerType === 'STORE_OWNED',
      );
      if (!bucket) {
        bucket = {
          id: `sib-${crypto.randomUUID().slice(0, 8)}`,
          storeId: shop.id,
          productId: line.productId,
          variantId: line.variantId,
          skuCode: line.skuCode,
          productNameVi: line.productNameVi,
          imageUrl: line.imageUrl,
          ownerType: 'STORE_OWNED',
          storeOnHandQty: 0,
          inboundQty: 0,
          reservedQty: 0,
          defectiveQty: 0,
          expiredQty: 0,
          lotCode: r.lotCode?.trim() || undefined,
          expiryDate: r.expiryDate?.trim() || undefined,
          updatedAt: now,
        };
        this.state.storeInventoryBuckets.push(bucket);
      }
      bucket.storeOnHandQty += goodQty;
      bucket.defectiveQty += def;
      if (r.lotCode?.trim()) bucket.lotCode = r.lotCode.trim();
      if (r.expiryDate?.trim()) bucket.expiryDate = r.expiryDate.trim();
      bucket.updatedAt = now;
      updatedBuckets.push(bucket);
    }

    const allFullyReceived = po.lines.every((l) => l.receivedQty >= l.totalUnits && l.defectiveQty === 0 && l.shortageQty === 0);
    po.status = allFullyReceived ? 'RECEIVED_RECONCILED' : 'PARTIALLY_RECEIVED';
    po.updatedAt = now;
    po.events.push({
      at: now,
      status: po.status,
      note: allFullyReceived
        ? 'Đã đối soát đủ hàng & cập nhật tồn kho riêng gian hàng (STORE_OWNED).'
        : 'Đã ghi nhận đối soát một phần (có thiếu hụt hoặc hàng lỗi tách riêng).',
      actor: user.name,
    });

    this.recordAudit(
      user.id,
      user.name,
      user.activeRole,
      'PO_RECEIVED_RECONCILED',
      `${shop.slug}:${po.poCode}`,
      'SUCCESS',
      `status=${po.status}, bucketsUpdated=${updatedBuckets.length}`,
    );
    return { ok: true, purchaseOrder: po, updatedBuckets };
  }

  adjustStoreInventory(
    shop: NexaShop,
    user: UserProfile,
    input: {
      variantId: string;
      qtyDelta: number;
      defectiveDelta?: number;
      expiredDelta?: number;
      lotCode?: string;
      expiryDate?: string;
      reason: string;
    },
  ): { ok: boolean; error?: string; bucket?: StoreInventoryBucket } {
    const found = this.findSku(input.variantId);
    if (!found) return { ok: false, error: 'Không tìm thấy SKU trong hệ sinh thái.' };
    const { product, sku } = found;
    const now = new Date().toISOString();

    let bucket = this.state.storeInventoryBuckets.find(
      (b) => b.storeId === shop.id && b.variantId === sku.id && b.ownerType === 'STORE_OWNED',
    );
    if (!bucket) {
      bucket = {
        id: `sib-${crypto.randomUUID().slice(0, 8)}`,
        storeId: shop.id,
        productId: product.id,
        variantId: sku.id,
        skuCode: sku.skuCode,
        productNameVi: product.nameVi,
        imageUrl: product.imageUrl,
        ownerType: 'STORE_OWNED',
        storeOnHandQty: 0,
        inboundQty: 0,
        reservedQty: 0,
        defectiveQty: 0,
        expiredQty: 0,
        updatedAt: now,
      };
      this.state.storeInventoryBuckets.push(bucket);
    }
    const nextOnHand = bucket.storeOnHandQty + Math.floor(input.qtyDelta);
    if (nextOnHand < 0) {
      return { ok: false, error: 'Tồn kho riêng gian hàng không được âm.' };
    }
    bucket.storeOnHandQty = nextOnHand;
    if (input.defectiveDelta) bucket.defectiveQty = Math.max(0, bucket.defectiveQty + Math.floor(input.defectiveDelta));
    if (input.expiredDelta) bucket.expiredQty = Math.max(0, bucket.expiredQty + Math.floor(input.expiredDelta));
    if (input.lotCode !== undefined) bucket.lotCode = input.lotCode.trim() || undefined;
    if (input.expiryDate !== undefined) bucket.expiryDate = input.expiryDate.trim() || undefined;
    bucket.updatedAt = now;

    this.recordAudit(
      user.id,
      user.name,
      user.activeRole,
      'STORE_INVENTORY_ADJUSTED',
      `${shop.slug}:${sku.skuCode}`,
      'SUCCESS',
      `delta=${input.qtyDelta}, reason=${input.reason.slice(0, 80)}`,
    );
    return { ok: true, bucket };
  }

  getStoreInventoryView(shop: NexaShop) {
    // Strictly separate ownership buckets — NEVER sum supplier/hub reference stock into storeOwned!
    const storeOwned = this.state.storeInventoryBuckets.filter(
      (b) => b.storeId === shop.id && b.ownerType === 'STORE_OWNED',
    );
    const linkedEcosystem = this.state.storeProducts.filter(
      (sp) => sp.storeId === shop.id && sp.sourceType === 'ECOSYSTEM' && sp.productId,
    );
    const nexaHubRef = linkedEcosystem.flatMap((sp) => {
      const p = this.state.products.find((prod) => prod.id === sp.productId);
      if (!p) return [];
      return p.skus.map((sku) => ({
        productId: p.id,
        variantId: sku.id,
        skuCode: sku.skuCode,
        productNameVi: p.nameVi,
        imageUrl: p.imageUrl,
        ownerType: 'NEXA_HUB_REF' as const,
        availability: sku.availability || 'UNVERIFIED',
        isDemo: p.isDemo !== false,
        hubStockDisplay:
          p.isDemo !== false ? Math.max(0, sku.stockQty - sku.reservedQty) : null, // Never fake real brand stock!
        noteVi:
          p.isDemo !== false
            ? 'Tồn kho mô phỏng NEXA Hub (chỉ tham chiếu, không thuộc sở hữu gian hàng).'
            : 'Chờ xác nhận tồn kho thật từ kho NEXA.',
      }));
    });
    const supplierRef = this.state.suppliers.map((sup) => ({
      supplierId: sup.id,
      supplierName: sup.name,
      ownerType: 'SUPPLIER_REF' as const,
      verificationStatus: sup.status,
      priceListStatus: sup.priceListStatus || 'PENDING_SUPPLIER_MASTER',
      noteVi: 'Chưa kết nối API tồn kho nhà cung cấp thật (fail-closed).',
    }));

    return {
      storeOwned,
      nexaHubRef,
      supplierRef,
      separationNote:
        'Ba nhóm tồn kho (Gian hàng sở hữu · Tham chiếu NEXA Hub · Tham chiếu NCC) luôn tách bạch và KHÔNG cộng dồn.',
    };
  }

  getStoreDashboardSummary(shop: NexaShop) {
    const mix = this.getStoreMixSummary(shop);
    const poList = this.state.purchaseOrders.filter((p) => p.storeId === shop.id);
    const retailOrders = this.state.orders.filter((o) => o.shopSlug === shop.slug);
    const storeOwnedBuckets = this.state.storeInventoryBuckets.filter(
      (b) => b.storeId === shop.id && b.ownerType === 'STORE_OWNED',
    );
    const customProducts = this.state.storeCustomProducts.filter((c) => c.storeId === shop.id);

    return {
      storeId: shop.id,
      storeSlug: shop.slug,
      storeName: shop.name,
      storeStatus: shop.status,
      counts: {
        visibleProducts: mix.total,
        ecosystemLinked: mix.ecosystemCount,
        customPrivate: customProducts.length,
        poDraftsTotal: poList.length,
        poOpenCount: poList.filter((p) => !['RECEIVED_RECONCILED', 'CANCELLED'].includes(p.status)).length,
        storeOwnedSkus: storeOwnedBuckets.length,
        storeOwnedOnHandUnits: storeOwnedBuckets.reduce((s, b) => s + b.storeOnHandQty, 0),
        storeOwnedDefectiveUnits: storeOwnedBuckets.reduce((s, b) => s + b.defectiveQty, 0),
        retailOrdersDemoCount: retailOrders.length,
      },
      metricsHonesty: {
        actualRevenueVnd: null,
        actualOrdersCount: null,
        actualCommissionVnd: null,
        noteVi: 'Chưa có doanh thu hoặc đơn hàng thật trong PREVIEW_DEMO. Không hiển thị số liệu doanh thu/hoa hồng giả.',
      },
      rewardsStatus: {
        status: 'LOCKED_PENDING_APPROVAL' as const,
        noteVi: 'NEXA Rewards / Điểm tích lũy / CTV F1-F2 / Coin / Token đang khóa chờ Owner phê duyệt chính sách.',
      },
      businessModeResponsibilities: this.state.businessModeResponsibilities,
      policies: this.state.storePolicies,
    };
  }

  generateMarketingDraft(
    shop: NexaShop,
    input: { channel: 'facebook' | 'zalo' | 'product_intro'; productId?: string; tone?: 'friendly' | 'concise' },
  ): StoreMarketingDraft {
    const storeUrl = `https://nexalife-nine.vercel.app/s/${shop.slug}`;
    const prod = input.productId ? this.state.products.find((p) => p.id === input.productId) : undefined;
    const priceLabel = prod?.skus[0]?.priceVnd
      ? `${prod.skus[0].priceVnd.toLocaleString('vi-VN')} ₫ (giá tham khảo)`
      : 'đang cập nhật giá xác thực';

    if (input.channel === 'zalo') {
      return {
        channel: 'zalo',
        title: prod ? `Tin nhắn Zalo: ${prod.nameVi}` : `Giới thiệu ${shop.name}`,
        body: prod
          ? `Chào anh/chị! ${shop.name} hiện có giới thiệu sản phẩm ${prod.nameVi} (${priceLabel}). Mọi thông tin nguồn gốc & quy cách xem tại ${storeUrl} nhé ạ. Lưu ý: bản xem trước đang mở tra cứu, chưa thu tiền online.`
          : `Chào anh/chị! Em gửi link gian hàng ${shop.name} tại ${storeUrl} để anh/chị tiện xem danh mục hàng thiết yếu, cà phê và chăm sóc gia đình nhé ạ.`,
        hashtags: ['#NEXALife', '#TapHoa0d'],
        autoPublished: false,
        mode: 'RULE_BASED_DRAFT_ONLY',
      };
    }

    if (input.channel === 'product_intro' && prod) {
      const variants = prod.skus.map((s) => s.label).join(' · ');
      return {
        channel: 'product_intro',
        title: `Mô tả ngắn: ${prod.nameVi}`,
        body: `${prod.nameVi}\nQuy cách hiện có: ${variants}.\nGiá tham khảo: ${priceLabel}.\nNguồn hồ sơ: ${prod.brandId === 'br-roar' ? 'ROAR Coffee' : prod.brandId === 'br-onlin' ? 'ONLIN' : prod.brandId === 'br-pure' ? 'PURE Oils' : prod.brandId === 'br-dnf' ? 'Dalat Natural Food' : 'NEXA DEMO'}.\nXem chi tiết tại: ${storeUrl}`,
        hashtags: ['#NEXALife', `#${prod.brandId.replace('br-', '').toUpperCase()}`],
        autoPublished: false,
        mode: 'RULE_BASED_DRAFT_ONLY',
      };
    }

    return {
      channel: 'facebook',
      title: prod ? `Bài đăng Facebook: ${prod.nameVi}` : `Ra mắt bản xem trước ${shop.name}`,
      body: prod
        ? `🌟 ${prod.nameVi} đã có mặt trên danh mục ${shop.name}!\n\n📌 Điểm nổi bật theo hồ sơ nguồn: ${prod.shortDescription || prod.specSummary}\n💵 Giá tham khảo: ${priceLabel}\n🔗 Xem ngay: ${storeUrl}\n\n(Bản nháp tạo bằng mẫu tự động cục bộ — vui lòng kiểm tra lại giá/tồn kho thật trước khi đăng.)`
        : `🏡 Chào đón ghé thăm ${shop.name} — mô hình gian hàng Tạp hóa 0đ kết nối kho hàng hệ sinh thái NEXA LIFE.\n\nKhám phá cà phê ROAR, chăm sóc nhà cửa ONLIN, tinh dầu PURE và nông sản sấy Đà Lạt Tự Nhiên.\n🔗 Link gian hàng: ${storeUrl}\n\n(Lưu ý: đây là bản nháp nội dung để chủ gian hàng tự duyệt và đăng.)`,
      hashtags: ['#NEXALife', '#TapHoa0d', '#HangThietYeu'],
      autoPublished: false,
      mode: 'RULE_BASED_DRAFT_ONLY',
    };
  }

  queryBusinessAssistant(shop: NexaShop, rawQuery: string) {
    const q = rawQuery.trim().toLowerCase();
    const mix = this.getStoreMixSummary(shop);
    const owned = this.state.storeInventoryBuckets.filter((b) => b.storeId === shop.id && b.ownerType === 'STORE_OWNED');
    const lowStock = owned.filter((b) => b.storeOnHandQty <= 5);
    const openPos = this.state.purchaseOrders.filter(
      (p) => p.storeId === shop.id && !['RECEIVED_RECONCILED', 'CANCELLED'].includes(p.status),
    );

    const insights: Array<{ topic: string; summary: string; actionHint: string }> = [];

    if (!q || /(danh mục|bày|gợi ý|mở bán|chọn hàng)/.test(q)) {
      insights.push({
        topic: 'Cơ cấu danh mục hiện tại',
        summary: `Gian hàng đang bày ${mix.ecosystemCount} sản phẩm Hệ sinh thái (${mix.ecosystemPct}%) và ${mix.customCount} sản phẩm riêng (${mix.customPct}%).`,
        actionHint: 'Nên tách nhóm thực phẩm (ROAR, Dalat Natural Food) khỏi nhóm hóa phẩm gia dụng (ONLIN) khi sắp xếp combo.',
      });
    }
    if (!q || /(nhập|tồn|hết hàng|po|bổ sung)/.test(q)) {
      insights.push({
        topic: 'Gợi ý bổ sung tồn kho (STORE_OWNED)',
        summary:
          owned.length === 0
            ? 'Chưa ghi nhận tồn kho riêng STORE_OWNED nào trong gian hàng này.'
            : lowStock.length > 0
              ? `Có ${lowStock.length} SKU tồn kho riêng ≤ 5 đơn vị (${lowStock.slice(0, 3).map((b) => b.skuCode).join(', ')}).`
              : `Tất cả ${owned.length} SKU tồn kho riêng hiện đều > 5 đơn vị.`,
        actionHint:
          openPos.length > 0
            ? `Đang có ${openPos.length} đơn nhập PO nháp chưa hoàn tất đối soát.`
            : 'Bạn có thể mở tab "Kho nguồn & Đơn nhập (PO)" để tạo bản nháp yêu cầu báo giá.',
      });
    }
    if (!q || /(lãi|lợi nhuận|giá|chiết khấu|hòa vốn|margin)/.test(q)) {
      insights.push({
        topic: 'Kiểm soát biên lợi nhuận',
        summary: 'Hệ thống không tự áp giá sỉ hoặc tỷ lệ hoa hồng trước khi Owner duyệt bảng giá chính thức.',
        actionHint: 'Dùng tab "Lợi nhuận & Tiếp thị" → tự nhập giá vốn/phí ship thực tế để máy chủ tính integer VND và điểm hòa vốn.',
      });
    }
    if (!q || /(combo|quà|tết|văn phòng)/.test(q)) {
      insights.push({
        topic: 'Gợi ý phối combo an toàn',
        summary: 'Có thể ghép ROAR Coffee + Dalat Natural Food (nhóm thực phẩm/uống) hoặc nhóm vệ sinh nhà cửa ONLIN riêng.',
        actionHint: 'Tuyệt đối không ghép hóa phẩm tẩy rửa chung với thực phẩm hoặc tinh dầu ăn uống.',
      });
    }

    return {
      mode: 'DETERMINISTIC_BUSINESS_ASSISTANT',
      autoExecuted: false,
      disclaimerVi:
        'Trợ lý vận hành cục bộ miễn phí (không gọi AI trả phí, không tự tạo đơn PO, không tự đổi giá và không bịa doanh thu).',
      reply: `Tóm tắt nhanh cho "${shop.name}" dựa trên dữ liệu hiện tại của gian hàng (câu hỏi: "${rawQuery.trim() || 'tổng quan vận hành'}").`,
      insights,
    };
  }

  // ==========================================================================
  // V3.6 Lifetime Affiliate (Direct F1 Only), Commission Ledger & Budget Engine
  // ==========================================================================
  calculateRewardBudget(input: RewardBudgetCalcInput): RewardBudgetCalcResult {
    const netEligibleSalesVnd = Math.max(0, Math.round(input.netEligibleSalesVnd));
    const cogsVnd = Math.max(0, Math.round(input.cogsVnd));
    const operatingCostVnd = Math.max(0, Math.round(input.operatingCostVnd));
    const storeBenefitVnd = Math.max(0, Math.round(input.storeBenefitVnd));
    const promotionVnd = Math.max(0, Math.round(input.promotionVnd));
    const subsidy = Math.max(0, Math.round(input.approvedSubsidyBudgetVnd ?? 0));

    const membershipRewardVnd = Math.round((netEligibleSalesVnd * Math.max(0, input.membershipRatePct)) / 100);
    const directAffiliateVnd = Math.round((netEligibleSalesVnd * Math.max(0, input.directAffiliateRatePct)) / 100);
    const totalProgramCostVnd = storeBenefitVnd + membershipRewardVnd + directAffiliateVnd + promotionVnd;
    const remainingContributionMarginVnd =
      netEligibleSalesVnd - cogsVnd - operatingCostVnd - totalProgramCostVnd;

    const conflicts: string[] = [];
    if (promotionVnd > 0 && directAffiliateVnd > 0) {
      conflicts.push('Phát hiện kết hợp Promotion + Affiliate trực tiếp — cần xác nhận điều kiện cộng dồn trước khi duyệt.');
    }
    if (input.membershipRatePct > 12) {
      conflicts.push('Tỷ lệ Membership vượt trần tham chiếu Reward Final (12%).');
    }
    if (input.directAffiliateRatePct > 12) {
      conflicts.push('Tỷ lệ Affiliate trực tiếp F1 vượt mức tham chiếu tối đa (12%).');
    }
    const negativeBudgetBlocked = remainingContributionMarginVnd + subsidy < 0;
    if (negativeBudgetBlocked) {
      conflicts.push('CHẶN: Biên đóng góp sau thưởng âm khi chưa có ngân sách trợ giá được phê duyệt.');
    }

    return {
      mode: 'DRAFT_BUDGET_CHECK_ONLY',
      netEligibleSalesVnd,
      cogsVnd,
      operatingCostVnd,
      storeBenefitVnd,
      membershipRewardVnd,
      directAffiliateVnd,
      promotionVnd,
      totalProgramCostVnd,
      remainingContributionMarginVnd,
      negativeBudgetBlocked,
      conflicts,
      disclaimerVi:
        'Kiểm tra ngân sách theo SKU/đơn (integer VND). Không tự kích hoạt chính sách, F2 disabled, NEXA Coin disabled, chưa chi trả thật.',
    };
  }

  recordDirectF1CommissionDraft(input: {
    orderId: string;
    orderCode: string;
    buyerUserId: string;
    sellingStoreId?: string;
    supplierId?: string;
    eligibleNetSalesVnd: number;
    ruleId?: string;
    attributionChannel?: AttributionChannel;
    idempotencyKey?: string;
  }): { ok: boolean; replayed?: boolean; error?: string; entry?: CommissionLedgerEntry } {
    // Only record if buyer has a lifetime account-level referrer (NO cookie dependency!)
    const edge = this.state.referralEdges.find((e) => e.childUserId === input.buyerUserId);
    if (!edge) {
      return { ok: false, error: 'Người mua chưa có liên kết giới thiệu Lifetime F1 ở cấp tài khoản.' };
    }
    if (edge.parentUserId === input.buyerUserId) {
      return { ok: false, error: 'Chặn tự giới thiệu (self-referral).' };
    }
    const rule =
      this.state.commissionRulesDraft.find((r) => r.id === input.ruleId) ||
      this.state.commissionRulesDraft[0];
    const key = input.idempotencyKey || `comm:${input.orderId}:${edge.parentUserId}:${rule.policyVersion}`;
    const existing = this.state.commissionLedger.find((c) => c.idempotencyKey === key);
    if (existing) {
      return { ok: true, replayed: true, entry: existing };
    }

    const net = Math.max(0, Math.round(input.eligibleNetSalesVnd));
    const commVnd = Math.round((net * rule.ratePct) / 100);
    const entry: CommissionLedgerEntry = {
      id: `cl-${crypto.randomUUID().slice(0, 8)}`,
      idempotencyKey: key,
      orderId: input.orderId,
      orderCode: input.orderCode,
      buyerUserId: input.buyerUserId,
      referrerUserId: edge.parentUserId,
      sellingStoreId: input.sellingStoreId,
      supplierId: input.supplierId,
      fulfillmentOwner: input.sellingStoreId ? 'STORE_OR_NEXA_HUB_PENDING_SLA' : 'NEXA_HUB',
      attributionChannel: input.attributionChannel || edge.channel,
      tier: 'F1_DIRECT', // Strictly single-tier direct F1!
      policyVersion: rule.policyVersion,
      ratePct: rule.ratePct,
      eligibleNetSalesVnd: net,
      commissionVnd: commVnd,
      direction: 'CREDIT',
      status: 'PENDING', // Payout disabled; must confirm delivery/return window first
      reasonVi: `Hoa hồng trực tiếp F1 mô phỏng (${rule.ratePct}% theo ${rule.policyVersion} — DRAFT chờ duyệt).`,
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    this.state.commissionLedger.unshift(entry);
    this.recordAudit(
      edge.parentUserId,
      'CommissionEngine',
      'system',
      'COMMISSION_PENDING_RECORDED',
      input.orderCode,
      'SUCCESS',
      `idempotency=${key}, amount=${commVnd}, policy=${rule.policyVersion}, payout=DISABLED`,
    );
    return { ok: true, replayed: false, entry };
  }

  reverseCommissionEntry(
    orderId: string,
    refundNetSalesVnd: number,
    reason: string,
    actor: UserProfile,
  ): { ok: boolean; error?: string; reversal?: CommissionLedgerEntry } {
    const orig = this.state.commissionLedger.find(
      (c) => c.orderId === orderId && c.direction === 'CREDIT',
    );
    if (!orig) return { ok: false, error: 'Không tìm thấy bút toán hoa hồng gốc cho đơn hàng.' };

    const ratio =
      orig.eligibleNetSalesVnd > 0
        ? Math.min(1, Math.max(0, refundNetSalesVnd / orig.eligibleNetSalesVnd))
        : 1;
    const revAmount = Math.round(orig.commissionVnd * ratio);
    const revKey = `comm-rev:${orig.id}:${Math.round(refundNetSalesVnd)}`;
    const existing = this.state.commissionLedger.find((c) => c.idempotencyKey === revKey);
    if (existing) return { ok: true, reversal: existing };

    const reversal: CommissionLedgerEntry = {
      ...orig,
      id: `cl-${crypto.randomUUID().slice(0, 8)}`,
      idempotencyKey: revKey,
      eligibleNetSalesVnd: Math.round(refundNetSalesVnd),
      commissionVnd: revAmount,
      direction: 'DEBIT_REVERSAL',
      status: 'REVERSED',
      reasonVi: `Điều chỉnh hoàn/hủy hàng (${Math.round(ratio * 100)}%): ${reason}`,
      createdAt: new Date().toISOString(),
    };
    // Append-only: never delete/mutate confirmed original entry amounts!
    this.state.commissionLedger.unshift(reversal);
    this.recordAudit(actor.id, actor.name, actor.activeRole, 'COMMISSION_REVERSED', orig.orderCode, 'SUCCESS', `reversal=${revAmount}`);
    return { ok: true, reversal };
  }

  getAffiliateDashboard(userId: string) {
    const myReferrals = this.state.referralEdges.filter((e) => e.parentUserId === userId);
    const myEntries = this.state.commissionLedger.filter((c) => c.referrerUserId === userId);
    const sumBy = (fn: (c: CommissionLedgerEntry) => boolean) =>
      myEntries
        .filter(fn)
        .reduce((s, c) => s + (c.direction === 'CREDIT' ? c.commissionVnd : -c.commissionVnd), 0);

    const uniqueBuyers = new Set(myEntries.filter((c) => c.direction === 'CREDIT').map((c) => c.buyerUserId));
    const ordersByBuyer = new Map<string, number>();
    for (const c of myEntries) {
      if (c.direction === 'CREDIT') ordersByBuyer.set(c.buyerUserId, (ordersByBuyer.get(c.buyerUserId) || 0) + 1);
    }
    const repeatBuyers = Array.from(ordersByBuyer.values()).filter((cnt) => cnt >= 2).length;
    const byChannel: Record<string, number> = {};
    for (const e of myReferrals) {
      byChannel[e.channel] = (byChannel[e.channel] || 0) + 1;
    }

    return {
      mode: 'DEMO_AND_DRAFT_ONLY',
      incomeGuaranteeDisclaimerVi: 'Lifetime không đồng nghĩa cam kết thu nhập vô điều kiện. Không chi trả thật khi chưa hoàn tất thẩm định pháp lý & phê duyệt Owner.',
      disabledGates: {
        f2Enabled: false,
        multiLevelEnabled: false,
        payoutEnabled: false,
        nexaCoinEnabled: false,
        pointCashOutEnabled: false,
        legacyTransferEnabled: false,
      },
      summary: {
        totalDirectReferrals: myReferrals.length,
        validRegisteredCount: myReferrals.length,
        transactingCustomersDemo: uniqueBuyers.size,
        repeatPurchaseRatePctDemo: uniqueBuyers.size > 0 ? Math.round((repeatBuyers / uniqueBuyers.size) * 100) : 0,
        eligibleNetSalesDemoVnd: myEntries.reduce((s, c) => s + (c.direction === 'CREDIT' ? c.eligibleNetSalesVnd : -c.eligibleNetSalesVnd), 0),
        pendingCommissionDemoVnd: sumBy((c) => c.status === 'PENDING' && c.direction === 'CREDIT'),
        confirmedCommissionDemoVnd: sumBy((c) => ['CONFIRMED', 'AVAILABLE', 'SETTLED'].includes(c.status)),
        reversalAdjustmentDemoVnd: myEntries.filter((c) => c.direction === 'DEBIT_REVERSAL').reduce((s, c) => s + c.commissionVnd, 0),
        realPayoutVnd: 0,
        byChannel,
      },
      pointPolicyReference: {
        usageCapPctRange: '50–70% (cấu hình chờ duyệt)',
        expiryDaysRange: '30–90 ngày (cấu hình chờ duyệt)',
        cashOutAllowed: false,
        transferable: false,
      },
      membershipTiersDraft: this.state.membershipTiersDraft,
      commissionRulesDraft: this.state.commissionRulesDraft,
      ledger: myEntries,
      myReferrerEdge: this.state.referralEdges.find((e) => e.childUserId === userId) || null,
    };
  }

  // ============================================================================
  // V3.7 Universal Store Creator Collections & Legacy Rights Engine (DRAFT_DISABLED)
  // ============================================================================
  upsertCreatorCollection(
    shop: NexaShop,
    actor: UserProfile,
    input: {
      id?: string;
      title: string;
      description: string;
      productIds: string[];
      videoUrl?: string;
      disclosureText?: string;
    },
  ): { ok: true; collection: CreatorCollection; collections: CreatorCollection[] } | { ok: false; error: string } {
    if (!this.isStoreOwnerOrMember(shop, actor)) {
      return { ok: false, error: 'FORBIDDEN' };
    }
    const validIds = new Set(this.state.products.map((p) => p.id));
    const uniqueIds = Array.from(new Set(input.productIds.filter((id) => validIds.has(id))));
    if (uniqueIds.length === 0) {
      return { ok: false, error: 'NO_VALID_HUB_PRODUCTS' };
    }
    if (!shop.collections) shop.collections = [];
    const safeDisclosure =
      input.disclosureText?.trim() ||
      shop.disclosureText?.trim() ||
      'Nội dung giới thiệu sản phẩm từ gian hàng cộng tác viên — có thể phát sinh quyền lợi liên kết khi chương trình được phê duyệt.';

    let collection: CreatorCollection;
    const existing = input.id ? shop.collections.find((c) => c.id === input.id) : undefined;
    if (existing) {
      existing.title = input.title.trim();
      existing.description = input.description.trim();
      existing.productIds = uniqueIds;
      existing.videoUrl = input.videoUrl?.trim() || undefined;
      existing.disclosureText = safeDisclosure;
      collection = existing;
    } else {
      collection = {
        id: `col-${crypto.randomUUID().slice(0, 8)}`,
        title: input.title.trim(),
        description: input.description.trim(),
        productIds: uniqueIds,
        videoUrl: input.videoUrl?.trim() || undefined,
        disclosureText: safeDisclosure,
        createdAt: new Date().toISOString(),
      };
      shop.collections.unshift(collection);
    }
    this.recordAudit(
      actor.id,
      actor.name,
      actor.activeRole,
      'CREATOR_COLLECTION_SAVED',
      shop.slug,
      'SUCCESS',
      `col=${collection.id},products=${uniqueIds.length}`,
    );
    return { ok: true, collection, collections: shop.collections };
  }

  getOrInitLegacyProfile(userId: string): LegacyRightsProfile {
    const myEntries = this.state.commissionLedger.filter((c) => c.referrerUserId === userId);
    const earnedAndConfirmedDemoVnd = myEntries
      .filter((c) => ['CONFIRMED', 'AVAILABLE', 'SETTLED'].includes(c.status))
      .reduce((s, c) => s + (c.direction === 'CREDIT' ? c.commissionVnd : -c.commissionVnd), 0);
    const unpaidPendingDemoVnd = myEntries
      .filter((c) => c.status === 'PENDING' && c.direction === 'CREDIT')
      .reduce((s, c) => s + c.commissionVnd, 0);

    let profile = this.state.legacyProfiles.find((p) => p.userId === userId);
    if (!profile) {
      profile = {
        userId,
        status: 'NOT_CONFIGURED',
        nomination: null,
        rightsSeparation: {
          earnedAndConfirmedDemoVnd,
          unpaidPendingDemoVnd,
          futureEligibleNoteVi: 'Quyền lợi tương lai (chưa phát sinh) phụ thuộc chính sách & thẩm định pháp lý riêng — không tự động chuyển giao.',
          operationalRightsNoteVi: 'Không chuyển giao mật khẩu, khóa đăng nhập, danh sách PII khách hàng hoặc quyền sở hữu khách hàng.',
        },
        legalStatus: 'DRAFT_DISABLED',
        updatedAt: new Date().toISOString(),
      };
      this.state.legacyProfiles.push(profile);
    } else {
      profile.rightsSeparation.earnedAndConfirmedDemoVnd = earnedAndConfirmedDemoVnd;
      profile.rightsSeparation.unpaidPendingDemoVnd = unpaidPendingDemoVnd;
    }
    return profile;
  }

  nominateLegacyBeneficiary(
    user: UserProfile,
    input: {
      fullName: string;
      relationship: string;
      contactValue: string;
      noteVi?: string;
      legalNoticeAccepted: boolean;
    },
  ): { ok: true; profile: LegacyRightsProfile } | { ok: false; error: string } {
    if (!input.legalNoticeAccepted) {
      return { ok: false, error: 'LEGAL_NOTICE_REQUIRED' };
    }
    const profile = this.getOrInitLegacyProfile(user.id);
    if (profile.status === 'DISPUTED') {
      return { ok: false, error: 'LEGACY_PROFILE_DISPUTED_LOCKED' };
    }
    const rawContact = input.contactValue.trim();
    const contactMask =
      rawContact.length > 4
        ? `${rawContact.slice(0, 2)}***${rawContact.slice(-2)}`
        : '***';
    const now = new Date().toISOString();
    profile.status = 'BENEFICIARY_NOMINATED';
    profile.nomination = {
      fullName: input.fullName.trim(),
      relationship: input.relationship.trim(),
      contactMask,
      noteVi: input.noteVi?.trim() || undefined,
      legalNoticeAccepted: true,
      nominatedAt: now,
      confersLegalInheritance: false,
    };
    profile.updatedAt = now;
    this.recordAudit(
      user.id,
      user.name,
      user.activeRole,
      'LEGACY_BENEFICIARY_NOMINATED',
      user.id,
      'SUCCESS',
      'status=BENEFICIARY_NOMINATED,confersLegalInheritance=false',
    );
    return { ok: true, profile };
  }

  submitLegacyClaim(
    claimant: UserProfile,
    input: {
      ownerUserId: string;
      relationship: string;
      documentSummary: string;
      disputed?: boolean;
      disputeReason?: string;
    },
  ): { ok: true; claim: LegacyTransferClaim; profile: LegacyRightsProfile } | { ok: false; error: string } {
    if (claimant.id === input.ownerUserId) {
      return { ok: false, error: 'SELF_CLAIM_NOT_ALLOWED' };
    }
    const owner = this.state.users.find((u) => u.id === input.ownerUserId);
    if (!owner) {
      return { ok: false, error: 'OWNER_ACCOUNT_NOT_FOUND' };
    }
    const antiDuplicateKey = `${input.ownerUserId}::${claimant.id}`;
    const existingActive = this.state.legacyClaims.find(
      (c) => c.antiDuplicateKey === antiDuplicateKey && !['REJECTED'].includes(c.status),
    );
    if (existingActive) {
      return { ok: false, error: 'DUPLICATE_CLAIM_BLOCKED' };
    }
    const now = new Date().toISOString();
    const isDisputed = Boolean(input.disputed);
    const nextStatus: LegacyWorkflowStatus = isDisputed ? 'DISPUTED' : 'CLAIM_SUBMITTED';
    const claim: LegacyTransferClaim = {
      id: `lcl-${crypto.randomUUID().slice(0, 8)}`,
      ownerUserId: owner.id,
      claimantUserId: claimant.id,
      claimantName: claimant.name,
      relationship: input.relationship.trim(),
      documentSummary: input.documentSummary.trim(),
      status: nextStatus,
      disputed: isDisputed,
      disputeReason: input.disputeReason?.trim() || undefined,
      antiDuplicateKey,
      transferred: false,
      autoApprovedByAI: false,
      createdAt: now,
      updatedAt: now,
    };
    this.state.legacyClaims.unshift(claim);
    const profile = this.getOrInitLegacyProfile(owner.id);
    profile.status = nextStatus;
    profile.updatedAt = now;
    this.recordAudit(
      claimant.id,
      claimant.name,
      claimant.activeRole,
      'LEGACY_CLAIM_SUBMITTED',
      claim.id,
      'SUCCESS',
      `status=${nextStatus},transferred=false`,
    );
    return { ok: true, claim, profile };
  }

  reviewLegacyClaim(
    reviewer: UserProfile,
    claimId: string,
    input: {
      decision: 'UNDER_REVIEW' | 'DOCUMENT_VERIFIED' | 'DISPUTED' | 'APPROVED' | 'REJECTED' | 'TRANSFER_COMPLETED';
      note?: string;
    },
  ): { ok: true; claim: LegacyTransferClaim; profile: LegacyRightsProfile } | { ok: false; code: string; error: string } {
    const claim = this.state.legacyClaims.find((c) => c.id === claimId);
    if (!claim) {
      return { ok: false, code: 'CLAIM_NOT_FOUND', error: 'Không tìm thấy hồ sơ yêu cầu.' };
    }
    if (claim.ownerUserId === reviewer.id || claim.claimantUserId === reviewer.id) {
      return { ok: false, code: 'SELF_REVIEW_BLOCKED', error: 'Không được tự thẩm định hồ sơ liên quan đến mình.' };
    }
    // Fail-closed: TRANSFER_COMPLETED is strictly locked while legacyTransferEnabled === false
    if (input.decision === 'TRANSFER_COMPLETED') {
      this.recordAudit(reviewer.id, reviewer.name, reviewer.activeRole, 'LEGACY_TRANSFER_BLOCKED', claim.id, 'DENIED', 'legacyTransferEnabled=false');
      return {
        ok: false,
        code: 'LEGACY_TRANSFER_DISABLED',
        error: 'Cổng chuyển giao quyền lợi thừa kế đang KHÓA (DRAFT_DISABLED). Cần thẩm định pháp lý/công chứng và phê duyệt của Owner.',
      };
    }
    if (claim.disputed && input.decision === 'APPROVED') {
      this.recordAudit(reviewer.id, reviewer.name, reviewer.activeRole, 'LEGACY_APPROVE_BLOCKED_DISPUTE', claim.id, 'DENIED', 'disputed=true');
      return {
        ok: false,
        code: 'LEGACY_DISPUTED_LOCKED',
        error: 'Hồ sơ đang ở trạng thái DISPUTED (có tranh chấp) — khóa phê duyệt cho đến khi giải quyết pháp lý.',
      };
    }
    const now = new Date().toISOString();
    claim.status = input.decision;
    if (input.decision === 'DISPUTED') {
      claim.disputed = true;
      claim.disputeReason = input.note?.trim() || claim.disputeReason || 'Tranh chấp cần xác minh pháp lý.';
    }
    claim.reviewerNote = input.note?.trim() || undefined;
    claim.reviewedBy = reviewer.id;
    claim.autoApprovedByAI = false;
    claim.transferred = false;
    claim.updatedAt = now;

    const profile = this.getOrInitLegacyProfile(claim.ownerUserId);
    profile.status = input.decision;
    profile.updatedAt = now;

    this.recordAudit(
      reviewer.id,
      reviewer.name,
      reviewer.activeRole,
      `LEGACY_CLAIM_${input.decision}`,
      claim.id,
      'SUCCESS',
      `transferred=false,autoApprovedByAI=false`,
    );
    return { ok: true, claim, profile };
  }

  // ============================================================================
  // V3.9 One ID, F1/F2 Relationship Separation, Per-SKU Budget, Wallet Audit & Gate
  // ============================================================================
  getOneIdCapabilities(user: UserProfile): {
    nexaId: string;
    capabilities: OneIdCapabilityRole[];
    requiresAffiliateForBuying: false;
    hasDuplicateAccounts: false;
  } {
    const caps = new Set<OneIdCapabilityRole>(['BUYER']);
    const myShops = this.state.shops.filter((s) => s.ownerUserId === user.id);
    if (user.roles.includes('nexa_shop') || myShops.length > 0) caps.add('STORE');
    if (user.roles.includes('creator') || myShops.some((s) => s.universalStoreType === 'CREATOR_STORE')) caps.add('CREATOR');
    if (user.roles.includes('sr') || user.roles.includes('leader') || user.consents.referralAttribution) caps.add('AFFILIATE');
    if (user.roles.includes('supplier') || user.roles.includes('warehouse')) caps.add('PARTNER');
    return {
      nexaId: user.nexaId,
      capabilities: Array.from(caps),
      requiresAffiliateForBuying: false,
      hasDuplicateAccounts: false,
    };
  }

  getAttributionRelationships(userId: string) {
    const f1Edges = this.state.referralEdges.filter((e) => e.parentUserId === userId);
    const f1ChildIds = new Set(f1Edges.map((e) => e.childUserId));
    // F2 is strictly a data relationship — NEVER eligible for commercial commission while F2_COMMERCIAL_ENABLED=false
    const f2DataOnlyEdges = this.state.referralEdges
      .filter((e) => f1ChildIds.has(e.parentUserId) && e.childUserId !== userId)
      .map((e) => ({
        childUserId: e.childUserId,
        viaF1UserId: e.parentUserId,
        channel: e.channel,
        relationshipTier: 'F2_DATA_ONLY' as const,
        f2CommercialEligible: false as const,
        f2CommissionVnd: 0 as const,
      }));
    const history = this.state.referralDisputes.filter((d) => d.userId === userId);
    return {
      f1DirectEdges: f1Edges,
      f2DataOnlyEdges,
      f2CommercialEnabled: false as const,
      history,
      policyNoteVi: 'F1 và F2 là quan hệ dữ liệu tách biệt hoàn toàn với quyền hưởng hoa hồng. F2_COMMERCIAL_ENABLED=false cho đến khi hoàn tất thẩm định pháp lý.',
    };
  }

  calculateSkuRewardBudget(input: SkuRewardBudgetInput): SkuRewardBudgetResult {
    const found = this.findSku(input.skuId);
    const sellingPriceVnd = Math.round(
      input.sellingPriceVnd !== undefined ? input.sellingPriceVnd : (found?.sku.priceVnd ?? 0),
    );
    const skuCode = found?.sku.skuCode || input.skuId;
    const status = input.orderStatus || 'ELIGIBLE';

    if (status !== 'ELIGIBLE') {
      return {
        skuId: input.skuId,
        skuCode,
        eligible: false,
        ineligibleReason:
          status === 'CANCELLED'
            ? 'Đơn đã hủy — không tính thưởng.'
            : status === 'FAKE_FLAGGED'
              ? 'Giao dịch nghi vấn gian lận — khóa tính thưởng.'
              : 'Giao dịch không đủ điều kiện hưởng quyền lợi.',
        sellingPriceVnd,
        cogsVnd: Math.round(input.cogsVnd),
        commercialDiscountVnd: 0,
        storeBenefitVnd: 0,
        referralCommissionVnd: 0,
        f2CommercialCommissionVnd: 0,
        customerPointsVnd: 0,
        promotionVnd: 0,
        operatingCostVnd: Math.round(input.operatingCostVnd),
        totalAllocatedBudgetVnd: 0,
        contributionMarginVnd: 0,
        contributionMarginPct: 0,
        minMarginViolated: false,
        f2CommercialEnabled: false,
        mode: 'PER_SKU_BUDGET_CHECK_DRAFT',
      };
    }

    const cogsVnd = Math.round(Math.max(0, input.cogsVnd));
    const commercialDiscountVnd = Math.round(Math.max(0, input.commercialDiscountVnd));
    const storeBenefitVnd = Math.round(Math.max(0, input.storeBenefitVnd));
    const referralCommissionVnd = Math.round(Math.max(0, input.referralCommissionVnd));
    const customerPointsVnd = Math.round(Math.max(0, input.customerPointsVnd));
    const promotionVnd = Math.round(Math.max(0, input.promotionVnd));
    const operatingCostVnd = Math.round(Math.max(0, input.operatingCostVnd));

    const totalAllocatedBudgetVnd =
      commercialDiscountVnd + storeBenefitVnd + referralCommissionVnd + customerPointsVnd + promotionVnd;
    const contributionMarginVnd = sellingPriceVnd - cogsVnd - operatingCostVnd - totalAllocatedBudgetVnd;
    const contributionMarginPct =
      sellingPriceVnd > 0 ? Math.round((contributionMarginVnd / sellingPriceVnd) * 10000) / 100 : 0;
    const minPct = input.minContributionMarginPct ?? 5;
    const minMarginViolated = contributionMarginVnd < 0 || contributionMarginPct < minPct;

    return {
      skuId: input.skuId,
      skuCode,
      eligible: true,
      sellingPriceVnd,
      cogsVnd,
      commercialDiscountVnd,
      storeBenefitVnd,
      referralCommissionVnd,
      f2CommercialCommissionVnd: 0,
      customerPointsVnd,
      promotionVnd,
      operatingCostVnd,
      totalAllocatedBudgetVnd,
      contributionMarginVnd,
      contributionMarginPct,
      minMarginViolated,
      f2CommercialEnabled: false,
      mode: 'PER_SKU_BUDGET_CHECK_DRAFT',
    };
  }

  getWalletAuditSummary(userId: string): WalletAuditSummary {
    const myComm = this.state.commissionLedger.filter((c) => c.referrerUserId === userId);
    const pendingVnd = myComm
      .filter((c) => c.direction === 'CREDIT' && c.status === 'PENDING')
      .reduce((s, c) => s + c.commissionVnd, 0);
    const availableVnd = myComm
      .filter((c) => c.direction === 'CREDIT' && ['CONFIRMED', 'AVAILABLE'].includes(c.status))
      .reduce((s, c) => s + c.commissionVnd, 0);
    const settledVnd = myComm
      .filter((c) => c.direction === 'CREDIT' && c.status === 'SETTLED')
      .reduce((s, c) => s + c.commissionVnd, 0);
    const adjustedVnd = myComm
      .filter((c) => c.direction === 'DEBIT_REVERSAL' || c.status === 'REVERSED' || c.status === 'CANCELLED')
      .reduce((s, c) => s + c.commissionVnd, 0);

    const bal = this.getRewardSummary(userId);
    return {
      userId,
      pendingVnd,
      availableVnd,
      settledVnd,
      adjustedVnd,
      pointPending: bal.pending,
      pointAvailable: bal.available,
      pointRedeemed: bal.redeemed,
      pointReversed: bal.reversed,
      isEWallet: false,
      isPaymentInstrument: false,
      tokenIssued: 0,
      coinIssued: 0,
      legacyTransferEnabled: false,
      disclaimerVi:
        'Sổ cái nội bộ có thể kiểm toán — KHÔNG phải ví điện tử hay phương tiện thanh toán. Không phát hành token/coin. LEGACY_TRANSFER_ENABLED=false.',
    };
  }

  approveProductPublication(
    actor: UserProfile,
    productId: string,
    decision: 'APPROVE' | 'HOLD',
  ): { ok: true; product: Product } | { ok: false; code: string; error: string } {
    const product = this.state.products.find((p) => p.id === productId);
    if (!product) {
      return { ok: false, code: 'PRODUCT_NOT_FOUND', error: 'Không tìm thấy sản phẩm.' };
    }
    if (decision === 'APPROVE' && !product.isDemo && !product.imageUrl) {
      this.recordAudit(
        actor.id,
        actor.name,
        actor.activeRole,
        'PRODUCT_PUBLISH_BLOCKED',
        product.id,
        'DENIED',
        'missing_verified_thumbnail',
      );
      return {
        ok: false,
        code: 'THUMBNAIL_REQUIRED_BEFORE_PUBLISH',
        error: 'Chưa thể công bố sản phẩm thật khi chưa có hình ảnh thumbnail chính thức (không tạo ảnh giả).',
      };
    }
    product.lifecycleStatus = decision === 'APPROVE' ? 'REAL_VERIFIED' : 'REAL_PENDING_REVIEW';
    product.passport.revision += 1;
    product.passport.lastUpdatedAt = new Date().toISOString();
    this.recordAudit(
      actor.id,
      actor.name,
      actor.activeRole,
      decision === 'APPROVE' ? 'PRODUCT_PUBLISHED' : 'PRODUCT_HELD',
      product.id,
      'SUCCESS',
      `status=${product.lifecycleStatus}`,
    );
    return { ok: true, product };
  }
}

export const store = new NexaStore();
