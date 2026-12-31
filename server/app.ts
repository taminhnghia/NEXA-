import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { hashPassword, haversineKm, store, verifyPassword } from './store.ts';
import {
  buildZaloAuthorizeUrl,
  consumePkceState,
  createDefaultCommunicationPrefs,
  createPkceState,
  generateNexaId,
  getAuthProviderStatuses,
  getRequiredEnvKeys,
  isProviderConfigured,
  verifyZaloWebhookSignature,
} from './authProviders.ts';
import { ROAR_CATALOG_META } from '../src/shared/catalog/roarAdapter.ts';
import { PURE_CATALOG_META } from '../src/shared/catalog/pureAdapter.ts';
import { ONLIN_CATALOG_META } from '../src/shared/catalog/onlinAdapter.ts';
import { DNF_CATALOG_META } from '../src/shared/catalog/dnfAdapter.ts';
import { getStoreTemplateById, recommendEcosystemProductsForTemplate } from '../src/shared/storefrontTemplates.ts';
import type { Order, OrderStatus, Product, StoreTemplateId, UserProfile, UserRole } from '../src/shared/types.ts';

const PUBLIC_DEMO_IDS = new Set(['usr-customer-a', 'usr-customer-b']);
const isPublicDemoPersona = (user: UserProfile) => user.isDemo && !user.isOwnerBootstrap && PUBLIC_DEMO_IDS.has(user.id) && user.roles.every(role => role === 'customer' || role === 'creator');
const canViewCostPrice = (user?: UserProfile): boolean =>
  Boolean(user && store.hasRole(user, ['superadmin', 'admin', 'finance']));

function sanitizeProductPublic(product: Product) {
  return {
    ...product,
    skus: product.skus.map(({ costVnd: _costVnd, ...publicSku }) => publicSku),
  };
}

function sanitizeOrderForUser(order: Order, user?: UserProfile) {
  if (canViewCostPrice(user)) return order;
  return {
    ...order,
    items: order.items.map(({ costVnd: _costVnd, ...publicItem }) => publicItem),
  };
}

const app = express();
app.disable('x-powered-by');
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: string }).rawBody = buf.toString('utf8');
    },
  }),
);

// Security headers for pilot / preview (noindex enforced)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (!store.state.flags.indexingEnabled) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

function getBearerUser(req: Request): UserProfile | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  const token = auth.slice(7).trim();
  return store.getUserByToken(token);
}

function requireAuth(req: Request, res: Response): UserProfile | null {
  const user = getBearerUser(req);
  if (!user) {
    res.status(401).json({ error: 'AUTH_REQUIRED', message: 'Vui lòng đăng nhập để thực hiện thao tác này.' });
    return null;
  }
  return user;
}

function requireRole(req: Request, res: Response, roles: UserRole[]): UserProfile | null {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (!store.hasRole(user, roles)) {
    store.recordAudit(user.id, user.name, user.activeRole, 'ACCESS_DENIED', req.path, 'DENIED', `Thiếu quyền: ${roles.join(', ')}`);
    res.status(403).json({ error: 'FORBIDDEN', message: 'Bạn không có quyền truy cập chức năng này.' });
    return null;
  }
  return user;
}

// ============================================================================
// Health / Readiness / Version
// ============================================================================
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    mode: store.state.appMode,
    demoEnabled: store.state.appMode === 'PREVIEW_DEMO',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/version', (_req, res) => {
  const commitSha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GITHUB_SHA ||
    process.env.BUILD_COMMIT_SHA ||
    'LOCAL_NO_GIT';
  const totalProducts = store.state.products.length;
  const totalSkus = store.state.products.reduce((sum, p) => sum + p.skus.length, 0);
  const demoProducts = store.state.products.filter((p) => p.isDemo !== false);
  res.json({
    app: 'NEXA-LIFE',
    version: '3.9.0-real-commerce-one-id',
    mode: store.state.appMode,
    commitSha,
    deploymentEnv: process.env.VERCEL_ENV || (process.env.VERCEL ? 'vercel' : 'local-preview'),
    catalogSnapshot: {
      totalProducts,
      totalSkus,
      demoProducts: demoProducts.length,
      demoSkus: demoProducts.reduce((sum, p) => sum + p.skus.length, 0),
      roar: {
        sourceRepository: ROAR_CATALOG_META.sourceRepository,
        sourceCommit: ROAR_CATALOG_META.sourceCommit,
        products: ROAR_CATALOG_META.productCount,
        skus: ROAR_CATALOG_META.skuCount,
        resolvedImages: ROAR_CATALOG_META.verifiedImageCount,
        unresolvedImages: ROAR_CATALOG_META.unresolvedImageCount,
      },
      pure: {
        sourceDocument: PURE_CATALOG_META.sourceDocument,
        products: PURE_CATALOG_META.productCount,
        skus: PURE_CATALOG_META.skuCount,
        comingSoonCount: PURE_CATALOG_META.comingSoonCount,
        discrepancyCount: PURE_CATALOG_META.discrepancyCount,
        resolvedImages: PURE_CATALOG_META.verifiedImageCount,
        unresolvedImages: PURE_CATALOG_META.unresolvedImageCount,
      },
      onlin: {
        sourceDocument: ONLIN_CATALOG_META.sourceDocument,
        quoteNumber: ONLIN_CATALOG_META.quoteNumber,
        quoteDate: ONLIN_CATALOG_META.quoteDate,
        products: ONLIN_CATALOG_META.totalCount,
        skus: ONLIN_CATALOG_META.totalCount,
        productLineCounts: ONLIN_CATALOG_META.lineCounts,
        pendingExcelBlocker: ONLIN_CATALOG_META.pendingExcelBlocker,
        resolvedImages: ONLIN_CATALOG_META.verifiedImageCount,
        unresolvedImages: ONLIN_CATALOG_META.unresolvedImageCount,
      },
      dalatNaturalFood: {
        sourceWebsite: DNF_CATALOG_META.sourceWebsite,
        fetchedAt: DNF_CATALOG_META.fetchedAt,
        products: DNF_CATALOG_META.productCount,
        skus: DNF_CATALOG_META.skuCount,
        groupCounts: DNF_CATALOG_META.groupCounts,
        resolvedImages: DNF_CATALOG_META.verifiedImageCount,
        unresolvedImages: DNF_CATALOG_META.unresolvedImageCount,
      },
    },
    buildDate: '2026-12-30',
  });
});

app.get('/api/catalog/sync-status', (_req, res) => {
  const totalProducts = store.state.products.length;
  const totalSkus = store.state.products.reduce((sum, p) => sum + p.skus.length, 0);
  const demoProducts = store.state.products.filter((p) => p.isDemo !== false);
  const demoSkus = demoProducts.reduce((sum, p) => sum + p.skus.length, 0);
  const comingSoonProducts = store.state.products.filter((p) => p.lifecycleStatus === 'COMING_SOON').length;
  const missingImageProducts = store.state.products.filter((p) => !p.imageUrl && p.isDemo === false).length;

  return res.json({
    status: 'MULTI_BRAND_PENDING_FINAL_ASSETS',
    readOnly: true,
    allowOrders: false,
    brandHierarchyNote: '4 thương hiệu cấp cao: ROAR Coffee, ONLIN (gồm dòng ONLIN, KITTDY, YURI), PURE Oils, Dalat Natural Food.',
    totals: {
      products: totalProducts,
      skus: totalSkus,
      demoProducts: demoProducts.length,
      demoSkus,
      realSourceProducts: totalProducts - demoProducts.length,
      realSourceSkus: totalSkus - demoSkus,
      comingSoonProducts,
      missingImageRealProducts: missingImageProducts,
    },
    blockers: [
      'Thiếu file Excel gốc BBG_HP_ONLIN_05072025.xlsx — toàn bộ 80 dòng ONLIN (gồm KITTDY/YURI) giữ mã REF-ONL-* và khóa đặt hàng.',
      'Chưa có ảnh bao bì tách nền chính thức cho PURE Oils (27 sp) và ONLIN (80 sp).',
      'Dalat Natural Food (16 sp / 32 biến thể) đang dùng giá tham khảo từ dalatnaturalfood.vn; chờ bảng giá NCC, thành phần/dinh dưỡng từng SKU và tồn kho thật.',
      'Chưa xác nhận tồn kho thật, VAT cuối cùng và giá vốn nội bộ nên thương mại vẫn ở chế độ OFF.',
    ],
    brands: [
      {
        brandId: ROAR_CATALOG_META.brandId,
        brandName: ROAR_CATALOG_META.brandName,
        brandSlug: ROAR_CATALOG_META.brandSlug,
        schemaVersion: ROAR_CATALOG_META.schemaVersion,
        catalogId: ROAR_CATALOG_META.catalogId,
        sourceRepository: ROAR_CATALOG_META.sourceRepository,
        sourceCommit: ROAR_CATALOG_META.sourceCommit,
        exportedAt: ROAR_CATALOG_META.exportedAt,
        productCount: ROAR_CATALOG_META.productCount,
        skuCount: ROAR_CATALOG_META.skuCount,
        groupCounts: ROAR_CATALOG_META.groupCounts,
        resolvedImages: ROAR_CATALOG_META.verifiedImageCount,
        unresolvedImages: ROAR_CATALOG_META.unresolvedImageCount,
        galleryProductsCount: ROAR_CATALOG_META.galleryProductsCount,
        status: 'REAL_PENDING_REVIEW',
        publication: ROAR_CATALOG_META.publication,
        exclusions: {
          categories: ROAR_CATALOG_META.exclusions.categories,
          otherProducts: ROAR_CATALOG_META.exclusions.otherProducts,
          variants: ROAR_CATALOG_META.exclusions.variants,
          excludedProductCount: ROAR_CATALOG_META.exclusions.excludedProductCount ?? 0,
          excludedVariantCount: ROAR_CATALOG_META.exclusions.excludedVariantCount ?? 0,
          notes: ROAR_CATALOG_META.exclusions.notes,
        },
      },
      {
        brandId: 'br-onlin',
        brandName: 'ONLIN',
        brandSlug: 'onlin',
        schemaVersion: ONLIN_CATALOG_META.schemaVersion,
        catalogId: ONLIN_CATALOG_META.catalogId,
        sourceDocument: ONLIN_CATALOG_META.sourceDocument,
        quoteNumber: ONLIN_CATALOG_META.quoteNumber,
        quoteDate: ONLIN_CATALOG_META.quoteDate,
        productCount: ONLIN_CATALOG_META.totalCount,
        skuCount: ONLIN_CATALOG_META.totalCount,
        productLineCounts: ONLIN_CATALOG_META.lineCounts,
        resolvedImages: ONLIN_CATALOG_META.verifiedImageCount,
        unresolvedImages: ONLIN_CATALOG_META.unresolvedImageCount,
        pendingExcelBlocker: ONLIN_CATALOG_META.pendingExcelBlocker,
        skuGovernanceNote: ONLIN_CATALOG_META.skuGovernanceNote,
        status: 'PDF_REF_PENDING_EXCEL_05072025',
        publication: ONLIN_CATALOG_META.publication,
      },
      {
        brandId: PURE_CATALOG_META.brandId,
        brandName: PURE_CATALOG_META.brandName,
        brandSlug: PURE_CATALOG_META.brandSlug,
        schemaVersion: PURE_CATALOG_META.schemaVersion,
        catalogId: PURE_CATALOG_META.catalogId,
        sourceDocument: PURE_CATALOG_META.sourceDocument,
        productCount: PURE_CATALOG_META.productCount,
        skuCount: PURE_CATALOG_META.skuCount,
        comingSoonCount: PURE_CATALOG_META.comingSoonCount,
        discrepancyCount: PURE_CATALOG_META.discrepancyCount,
        lines: PURE_CATALOG_META.lines,
        resolvedImages: PURE_CATALOG_META.verifiedImageCount,
        unresolvedImages: PURE_CATALOG_META.unresolvedImageCount,
        status: 'REAL_PENDING_REVIEW',
        publication: PURE_CATALOG_META.publication,
      },
      {
        brandId: DNF_CATALOG_META.brandId,
        brandName: DNF_CATALOG_META.brandName,
        brandSlug: DNF_CATALOG_META.brandSlug,
        schemaVersion: DNF_CATALOG_META.schemaVersion,
        catalogId: DNF_CATALOG_META.catalogId,
        sourceWebsite: DNF_CATALOG_META.sourceWebsite,
        fetchedAt: DNF_CATALOG_META.fetchedAt,
        productCount: DNF_CATALOG_META.productCount,
        skuCount: DNF_CATALOG_META.skuCount,
        groupCounts: DNF_CATALOG_META.groupCounts,
        excludedNonRetailCount: DNF_CATALOG_META.excludedNonRetail.length,
        resolvedImages: DNF_CATALOG_META.verifiedImageCount,
        unresolvedImages: DNF_CATALOG_META.unresolvedImageCount,
        status: 'WEBSITE_REF_PENDING_SUPPLIER_MASTER',
        publication: DNF_CATALOG_META.publication,
      },
      {
        brandId: 'demo-seed',
        brandName: 'NEXA DEMO Essentials',
        brandSlug: 'demo',
        productCount: demoProducts.length,
        skuCount: demoSkus,
        status: 'DEMO',
      },
    ],
  });
});

app.get('/api/readiness', (req, res) => {
  const report = store.getReadiness();
  const mustFailClosed = req.query.strict === 'true' || report.appMode !== 'PREVIEW_DEMO';
  if (mustFailClosed && !report.readyForProduction) {
    return res.status(503).json(report);
  }
  return res.json(report);
});

// ============================================================================
// Public Bootstrap (Zero PII, Zero secrets)
// ============================================================================
app.get('/api/bootstrap', (_req, res) => {
  const approvedShops = store.state.shops.filter((s) => s.status === 'APPROVED_DEMO');
  res.json({
    mode: store.state.appMode,
    flags: store.state.flags,
    categories: store.state.categories,
    brands: store.state.brands,
    products: store.state.products.map(sanitizeProductPublic),
    combos: store.state.combos,
    vouchers: store.state.vouchers,
    shops: approvedShops,
    serviceCategories: store.state.serviceCategories,
    serviceProviders: store.state.serviceProviders.filter((p) => p.verificationStatus !== 'SUSPENDED'),
    academy: store.state.academy,
    communityEvents: store.state.communityEvents,
    faqs: store.state.faqs,
    demoPersonas:
      store.state.appMode === 'PREVIEW_DEMO'
        ? store.state.users
            .filter(isPublicDemoPersona)
            .map((u) => ({
              id: u.id,
              name: u.name,
              roles: u.roles,
              activeRole: u.activeRole,
              isOwnerBootstrap: Boolean(u.isOwnerBootstrap),
            }))
        : [],
  });
});

// Public Catalog Read & Search Endpoints (costVnd stripped)
app.get('/api/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const items = store.state.products.filter((p) => {
    if (categorySlug && p.categorySlug !== categorySlug) return false;
    if (!q) return true;
    const hay = `${p.nameVi} ${p.nameEn} ${p.productLineName || ''} ${p.specSummary} ${p.fragrance || ''} ${p.intendedUse || ''} ${p.texture || ''} ${p.sourceProductCode || ''} ${p.sourceSlug || ''} ${p.subCategory || ''} ${p.blendSummaryVi || ''} ${p.roastProfileVi || ''} ${p.tastingNotesVi || ''} ${p.processingMethod || ''}`.toLowerCase();
    if (hay.includes(q)) return true;
    return p.skus.some(
      (s) =>
        s.skuCode.toLowerCase().includes(q) ||
        (s.sourcePdfCode ? s.sourcePdfCode.toLowerCase().includes(q) : false) ||
        (s.barcode ? s.barcode.toLowerCase().includes(q) : false) ||
        s.label.toLowerCase().includes(q),
    );
  });
  return res.json({
    products: items.map(sanitizeProductPublic),
    total: items.length,
  });
});

app.get('/api/products/:id', (req, res) => {
  const product = store.state.products.find((p) => p.id === req.params.id || p.slug === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'PRODUCT_NOT_FOUND', message: 'Không tìm thấy sản phẩm.' });
  }
  return res.json({ product: sanitizeProductPublic(product) });
});

// ============================================================================
// Auth (Demo persona switcher ONLY in PREVIEW_DEMO + scrypt registration)
// ============================================================================
app.get('/api/auth/me', (req, res) => {
  const user = getBearerUser(req);
  if (!user) return res.json({ user: null });
  return res.json({ user });
});

app.post('/api/auth/demo-login', (req, res) => {
  if (store.state.appMode !== 'PREVIEW_DEMO') {
    return res.status(403).json({ error: 'DEMO_DISABLED', message: 'Chế độ persona demo đã tắt ngoài môi trường preview.' });
  }
  const parsed = z.object({ userId: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const user = store.state.users.find((u) => u.id === parsed.data.userId && isPublicDemoPersona(u));
  if (!user) return res.status(404).json({ error: 'PERSONA_NOT_FOUND' });
  const token = store.createSession(user.id);
  store.recordAudit(user.id, user.name, user.activeRole, 'DEMO_LOGIN', 'auth', 'SUCCESS', 'Đăng nhập persona mô phỏng PREVIEW_DEMO');
  return res.json({ token, user });
});

app.post('/api/auth/register', (req, res) => {
  if (process.env.VERCEL === '1') {
    return res.status(503).json({ error: 'DURABLE_AUTH_REQUIRED', message: 'Chưa mở đăng ký tài khoản thật trên bản xem trước. Vui lòng dùng tài khoản mẫu.' });
  }
  const schema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(6).max(100),
    city: z.string().trim().max(50).optional(),
    district: z.string().trim().max(50).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_INPUT', message: 'Thông tin đăng ký chưa hợp lệ (mật khẩu tối thiểu 6 ký tự).' });
  }
  const emailLower = parsed.data.email.toLowerCase();
  // Prevent claiming Owner email via client registration
  if (emailLower === store.getOwnerEmail()) {
    return res.status(403).json({
      error: 'OWNER_PROTECTED',
      message: 'Tài khoản Owner chỉ được xác minh qua Supabase Auth phía máy chủ.',
    });
  }
  if (store.state.users.some((u) => u.email.toLowerCase() === emailLower)) {
    return res.status(409).json({ error: 'EMAIL_EXISTS', message: 'Email đã được sử dụng.' });
  }
  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  let nexaId = generateNexaId();
  while (store.state.users.some((u) => u.nexaId === nexaId)) {
    nexaId = generateNexaId();
  }
  const newUser: UserProfile = {
    id,
    nexaId,
    name: parsed.data.name,
    email: emailLower,
    phone: '',
    roles: ['customer'], // Always least-privilege
    activeRole: 'customer',
    isDemo: store.state.appMode === 'PREVIEW_DEMO',
    isVerified: false,
    city: parsed.data.city || 'TP.HCM',
    district: parsed.data.district || 'Bình Thạnh',
    onboardingCompleted: false,
    lastLoginMethod: 'password',
    linkedIdentities: [],
    referralCode: `NX-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    consents: {
      marketing: false,
      referralAttribution: false,
      analytics: false,
      locationSharing: false,
      reorderReminders: false,
      updatedAt: now,
    },
    communicationPrefs: createDefaultCommunicationPrefs(now),
    createdAt: now,
  };
  store.state.users.push(newUser);
  store.state.passwordHashes[id] = hashPassword(parsed.data.password);
  const token = store.createSession(id);
  store.recordAudit(id, newUser.name, 'customer', 'REGISTER', 'auth', 'SUCCESS', 'Đăng ký tài khoản mới (quyền customer tối thiểu)');
  return res.status(201).json({ token, user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  if (process.env.VERCEL === '1') return res.status(503).json({ error: 'DURABLE_AUTH_REQUIRED', message: 'Đăng nhập thật chưa được kích hoạt.' });
  const schema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const emailLower = parsed.data.email.toLowerCase();
  const user = store.state.users.find((u) => u.email.toLowerCase() === emailLower);
  if (!user) return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng.' });
  const storedHash = store.state.passwordHashes[user.id];
  if (!storedHash || !verifyPassword(parsed.data.password, storedHash)) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng. Trong bản DEMO, hãy dùng nút chọn Persona.' });
  }
  const token = store.createSession(user.id);
  return res.json({ token, user });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    store.deleteSession(auth.slice(7).trim());
  }
  return res.json({ ok: true });
});

app.post('/api/auth/switch-role', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z.object({ role: z.string() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const target = parsed.data.role as UserRole;
  if (!user.roles.includes(target)) {
    return res.status(403).json({ error: 'ROLE_NOT_GRANTED', message: 'Bạn chưa được cấp vai trò này.' });
  }
  user.activeRole = target;
  return res.json({ user });
});

app.patch('/api/account/consents', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    marketing: z.boolean().optional(),
    referralAttribution: z.boolean().optional(),
    analytics: z.boolean().optional(),
    locationSharing: z.boolean().optional(),
    reorderReminders: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  user.consents = { ...user.consents, ...parsed.data, updatedAt: new Date().toISOString() };
  store.recordAudit(user.id, user.name, user.activeRole, 'CONSENT_UPDATED', 'account', 'SUCCESS', JSON.stringify(parsed.data));
  return res.json({ user });
});

// ============================================================================
// One-Touch Auth Status, Honest Unconfigured Guards & Official Zalo OAuth v4
// ============================================================================
app.get('/api/auth/providers', (_req, res) => {
  return res.json({
    providers: getAuthProviderStatuses(),
    pkceStorage: 'MEMORY_PREVIEW_ONLY',
    note: 'Các dịch vụ chưa cấu hình biến môi trường trả NOT_CONFIGURED trung thực; dịch vụ có env nhưng chưa xác minh trả ENV_CONFIGURED_UNVERIFIED.',
  });
});

app.get('/api/auth/zalo/start', (req, res) => {
  if (!isProviderConfigured('zalo')) {
    return res.status(503).json({
      error: 'PROVIDER_NOT_CONFIGURED',
      provider: 'zalo',
      requiredEnvKeys: getRequiredEnvKeys('zalo'),
      message: 'Zalo Login (OAuth v4 + PKCE) chưa được cấu hình trên máy chủ. Không giả lập đăng nhập thành công.',
    });
  }
  const linkUser = getBearerUser(req);
  const { state, codeChallenge } = createPkceState('zalo', linkUser?.id);
  const authorizeUrl = buildZaloAuthorizeUrl(state, codeChallenge);
  return res.json({ provider: 'zalo', authorizeUrl, state });
});

app.get('/api/auth/zalo/callback', async (req, res) => {
  if (!isProviderConfigured('zalo')) {
    return res.status(503).json({
      error: 'PROVIDER_NOT_CONFIGURED',
      provider: 'zalo',
      message: 'Zalo Login chưa được cấu hình trên máy chủ.',
    });
  }
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  if (!code || !state) {
    return res.status(400).json({ error: 'INVALID_CALLBACK', message: 'Thiếu code hoặc state từ Zalo OAuth v4.' });
  }
  const pkce = consumePkceState(state, 'zalo');
  if (!pkce) {
    return res.status(400).json({ error: 'INVALID_STATE', message: 'Phiên xác thực Zalo hết hạn hoặc không hợp lệ.' });
  }
  try {
    const body = new URLSearchParams({
      app_id: process.env.ZALO_APP_ID || '',
      code,
      grant_type: 'authorization_code',
      code_verifier: pkce.codeVerifier,
    });
    const tokenRes = await fetch('https://oauth.zaloapp.com/v4/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        secret_key: process.env.ZALO_APP_SECRET || '',
      },
      body,
    });
    if (!tokenRes.ok) {
      return res.status(502).json({ error: 'ZALO_EXCHANGE_FAILED', message: 'Không thể trao đổi mã xác thực Zalo OAuth v4.' });
    }
    return res.status(501).json({
      error: 'SUPABASE_LINK_REQUIRED',
      message: 'Đã xác thực bước OAuth v4 PKCE. Cần kết nối Supabase Auth để tạo/liên kết tài khoản bền vững.',
    });
  } catch {
    return res.status(502).json({ error: 'ZALO_NETWORK_ERROR', message: 'Lỗi kết nối tới Zalo OAuth v4.' });
  }
});

app.post('/api/auth/google/start', (_req, res) => {
  if (!isProviderConfigured('google')) {
    return res.status(503).json({
      error: 'PROVIDER_NOT_CONFIGURED',
      provider: 'google',
      requiredEnvKeys: getRequiredEnvKeys('google'),
      message: 'Google One Tap / OAuth chưa được cấu hình. Không giả lập đăng nhập thành công.',
    });
  }
  return res.status(501).json({
    error: 'SUPABASE_LINK_REQUIRED',
    provider: 'google',
    message: 'Cần hoàn tất liên kết Supabase Google OAuth provider trước khi đăng nhập thật.',
  });
});

app.post('/api/auth/otp/phone/request', (req, res) => {
  const parsed = z.object({ phone: z.string().trim().min(8).max(20) }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_PHONE', message: 'Vui lòng nhập số điện thoại hợp lệ.' });
  }
  if (!isProviderConfigured('phone_otp')) {
    return res.status(503).json({
      error: 'PROVIDER_NOT_CONFIGURED',
      provider: 'phone_otp',
      requiredEnvKeys: getRequiredEnvKeys('phone_otp'),
      message: 'Dịch vụ gửi SMS/ZBS OTP chưa được cấu hình. Chưa gửi mã xác thực thật.',
    });
  }
  return res.status(501).json({
    error: 'PROVIDER_NOT_CONNECTED',
    provider: 'phone_otp',
    message: 'Cần hoàn tất tích hợp nhà cung cấp OTP được phê duyệt.',
  });
});

app.post('/api/auth/otp/email/request', (req, res) => {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Vui lòng nhập email hợp lệ.' });
  }
  if (!isProviderConfigured('email_otp')) {
    return res.status(503).json({
      error: 'PROVIDER_NOT_CONFIGURED',
      provider: 'email_otp',
      requiredEnvKeys: getRequiredEnvKeys('email_otp'),
      message: 'Dịch vụ gửi Email Magic Link / OTP chưa được cấu hình. Chưa gửi email thật.',
    });
  }
  return res.status(501).json({
    error: 'PROVIDER_NOT_CONNECTED',
    provider: 'email_otp',
    message: 'Cần hoàn tất tích hợp nhà cung cấp Email được phê duyệt.',
  });
});

// ============================================================================
// Intelligent Onboarding, Profile & Linked Identities
// ============================================================================
app.patch('/api/account/profile', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    city: z.string().trim().min(2).max(50).optional(),
    district: z.string().trim().min(2).max(50).optional(),
    primaryNeed: z.enum(['family', 'personal', 'office', 'student_room']).optional(),
    preferredCategories: z.array(z.string().max(40)).max(8).optional(),
    onboardingCompleted: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_PROFILE', message: 'Thông tin hồ sơ chưa hợp lệ.' });
  }
  store.ensureNexaId(user);
  if (parsed.data.name !== undefined) user.name = parsed.data.name;
  if (parsed.data.city !== undefined) user.city = parsed.data.city;
  if (parsed.data.district !== undefined) user.district = parsed.data.district;
  if (parsed.data.primaryNeed !== undefined) user.primaryNeed = parsed.data.primaryNeed;
  if (parsed.data.preferredCategories !== undefined) user.preferredCategories = parsed.data.preferredCategories;
  if (parsed.data.onboardingCompleted !== undefined) user.onboardingCompleted = parsed.data.onboardingCompleted;

  store.recordAudit(user.id, user.name, user.activeRole, 'PROFILE_UPDATED', user.nexaId, 'SUCCESS', 'Cập nhật hồ sơ & onboarding (không yêu cầu mật khẩu)');
  return res.json({ user });
});

app.get('/api/account/identities', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    nexaId: store.ensureNexaId(user),
    linkedIdentities: user.linkedIdentities || [],
    providers: getAuthProviderStatuses(),
  });
});

app.post('/api/account/identities/link-request', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z.object({ provider: z.enum(['google', 'zalo', 'phone_otp', 'email_otp']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PROVIDER' });
  if (!isProviderConfigured(parsed.data.provider)) {
    return res.status(503).json({
      error: 'PROVIDER_NOT_CONFIGURED',
      provider: parsed.data.provider,
      requiredEnvKeys: getRequiredEnvKeys(parsed.data.provider),
      message: 'Cần cấu hình dịch vụ xác thực trước khi liên kết phương thức đăng nhập mới. Không gộp tài khoản khi chưa xác minh quyền sở hữu.',
    });
  }
  return res.status(501).json({
    error: 'VERIFICATION_FLOW_REQUIRED',
    provider: parsed.data.provider,
    message: 'Cần hoàn tất xác minh quyền sở hữu qua nhà cung cấp chính thức.',
  });
});

// ============================================================================
// Cart Merge (Restore Guest Cart After Login)
// ============================================================================
app.post('/api/cart/merge', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    items: z.array(z.object({ skuId: z.string(), quantity: z.number().int().min(1).max(99) })).max(50),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_CART' });

  const mergedMap = new Map<string, number>();
  for (const item of parsed.data.items) {
    if (!store.findSku(item.skuId)) continue;
    const prev = mergedMap.get(item.skuId) || 0;
    mergedMap.set(item.skuId, Math.min(99, prev + item.quantity));
  }
  const mergedItems = Array.from(mergedMap.entries()).map(([skuId, quantity]) => ({ skuId, quantity }));
  const quote = store.quoteCart(mergedItems);
  store.recordAudit(user.id, user.name, user.activeRole, 'CART_MERGED', user.nexaId, 'SUCCESS', `Khôi phục ${mergedItems.length} dòng sản phẩm sau đăng nhập`);
  return res.json({ items: mergedItems, quote, restoredCount: mergedItems.reduce((a, i) => a + i.quantity, 0) });
});

// ============================================================================
// NEXA Customer Connect (Consent, Cap, Unsubscribe, Log, Fail-Closed Webhook)
// ============================================================================
app.get('/api/connect/preferences', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    nexaId: store.ensureNexaId(user),
    preferences: store.ensureCommunicationPrefs(user),
    outboundGateEnabled: store.state.flags.lifecycleOutboundEnabled,
    note: 'Cung cấp email hoặc SĐT không suy diễn thành đồng ý nhận tin quảng cáo qua Zalo OA.',
  });
});

app.patch('/api/connect/preferences', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    channels: z
      .object({
        inApp: z.boolean().optional(),
        email: z.boolean().optional(),
        zaloOa: z.boolean().optional(),
      })
      .optional(),
    topics: z
      .object({
        welcome: z.boolean().optional(),
        orderUpdates: z.boolean().optional(),
        personalizedOffers: z.boolean().optional(),
        reorderReminders: z.boolean().optional(),
        rewardsUpdates: z.boolean().optional(),
        communityUpdates: z.boolean().optional(),
      })
      .optional(),
    maxMessagesPerWeek: z.number().int().min(0).max(7).optional(),
    unsubscribedAll: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PREFERENCES' });

  const current = store.ensureCommunicationPrefs(user);
  const now = new Date().toISOString();
  const nextZalo = parsed.data.channels?.zaloOa ?? current.channels.zaloOa;
  const zaloConsentChangedToTrue = nextZalo && !current.channels.zaloOa;

  user.communicationPrefs = {
    ...current,
    channels: {
      inApp: parsed.data.channels?.inApp ?? current.channels.inApp,
      email: parsed.data.channels?.email ?? current.channels.email,
      zaloOa: nextZalo,
    },
    topics: {
      ...current.topics,
      ...(parsed.data.topics || {}),
    },
    maxMessagesPerWeek: parsed.data.maxMessagesPerWeek ?? current.maxMessagesPerWeek,
    unsubscribedAll: parsed.data.unsubscribedAll ?? (parsed.data.channels || parsed.data.topics ? false : current.unsubscribedAll),
    zaloOaConsentAt: zaloConsentChangedToTrue ? now : nextZalo ? current.zaloOaConsentAt : undefined,
    updatedAt: now,
  };
  store.recordAudit(user.id, user.name, user.activeRole, 'CONNECT_PREFS_UPDATED', user.nexaId, 'SUCCESS', `inApp=${user.communicationPrefs.channels.inApp}, email=${user.communicationPrefs.channels.email}, zaloOa=${user.communicationPrefs.channels.zaloOa}, cap=${user.communicationPrefs.maxMessagesPerWeek}`);
  return res.json({ preferences: user.communicationPrefs });
});

app.post('/api/connect/unsubscribe', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const current = store.ensureCommunicationPrefs(user);
  const now = new Date().toISOString();
  user.communicationPrefs = {
    ...current,
    channels: { inApp: current.channels.inApp, email: false, zaloOa: false },
    topics: {
      welcome: false,
      orderUpdates: true, // Keep essential transactional order status only if user checks app
      personalizedOffers: false,
      reorderReminders: false,
      rewardsUpdates: false,
      communityUpdates: false,
    },
    unsubscribedAll: true,
    zaloOaConsentAt: undefined,
    updatedAt: now,
  };
  store.recordAudit(user.id, user.name, user.activeRole, 'CONNECT_UNSUBSCRIBED_ALL', user.nexaId, 'SUCCESS', 'Khách hàng hủy đăng ký nhận tin khuyến mãi/CSKH');
  return res.json({ ok: true, preferences: user.communicationPrefs });
});

app.get('/api/connect/messages', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const isStaff = store.hasRole(user, ['superadmin', 'admin', 'support']);
  const logs = isStaff && req.query.all === 'true'
    ? store.state.notificationLogs
    : store.state.notificationLogs.filter((n) => n.userId === user.id);
  return res.json({ messages: logs });
});

app.post('/api/connect/preview', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    channel: z.enum(['in_app', 'email', 'zalo_oa']),
    topic: z.enum(['welcome', 'orderUpdates', 'personalizedOffers', 'reorderReminders', 'rewardsUpdates', 'communityUpdates']),
    zaloTemplateTag: z.enum(['TRANSACTION', 'CUSTOMER_CARE', 'PROMOTION']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  const topicLabels: Record<string, string> = {
    welcome: 'Chào mừng thành viên NEXA LIFE',
    orderUpdates: 'Xác nhận & trạng thái đơn hàng',
    personalizedOffers: 'Ưu đãi phù hợp nhu cầu',
    reorderReminders: 'Nhắc mua lại sản phẩm định kỳ',
    rewardsUpdates: 'Điểm thưởng & quyền lợi thành viên',
    communityUpdates: 'Thông báo hoạt động cộng đồng',
  };

  const entry = store.sendConnectNotificationPreview({
    userId: user.id,
    channel: parsed.data.channel,
    topic: parsed.data.topic,
    zaloTemplateTag: parsed.data.zaloTemplateTag,
    title: `[Xem trước] ${topicLabels[parsed.data.topic]}`,
    previewBody: `Mô phỏng gửi qua ${parsed.data.channel} cho NEXA ID ${store.ensureNexaId(user)} (không gọi API ngoài).`,
  });
  return res.json({ entry });
});

app.post('/api/webhooks/zalo-oa', (req, res) => {
  const rawBody = (req as Request & { rawBody?: string }).rawBody ?? JSON.stringify(req.body || {});
  const signature = req.header('X-ZEvent-Signature') || req.header('x-zalo-signature');
  const check = verifyZaloWebhookSignature(rawBody, signature);
  if (check.reason === 'SECRET_NOT_CONFIGURED') {
    return res.status(503).json({ error: 'WEBHOOK_NOT_CONFIGURED', message: 'Chưa cấu hình ZALO_OA_WEBHOOK_SECRET; từ chối fail-closed.' });
  }
  if (!check.ok) {
    return res.status(403).json({ error: 'INVALID_SIGNATURE', reason: check.reason });
  }
  return res.json({ ok: true, received: true });
});

// ============================================================================
// Cart Quote & Orders (Server-Authoritative Pricing & Payment Simulator)
// ============================================================================
app.post('/api/cart/quote', (req, res) => {
  const schema = z.object({
    items: z.array(z.object({ skuId: z.string(), quantity: z.number().int().min(1).max(99) })),
    voucherCode: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_CART' });
  return res.json(store.quoteCart(parsed.data.items, parsed.data.voucherCode));
});

app.post('/api/orders', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    items: z.array(z.object({ skuId: z.string(), quantity: z.number().int().min(1).max(99) })).min(1),
    voucherCode: z.string().optional(),
    shopSlug: z.string().optional(),
    shippingAddress: z.object({
      recipient: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(8).max(20),
      street: z.string().trim().min(3).max(150),
      ward: z.string().trim().min(1).max(80),
      district: z.string().trim().min(1).max(80),
      city: z.string().trim().min(1).max(80),
    }),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_ORDER', message: 'Vui lòng điền đầy đủ thông tin nhận hàng.' });

  const quote = store.quoteCart(parsed.data.items, parsed.data.voucherCode);
  if (quote.lines.length === 0) return res.status(400).json({ error: 'EMPTY_ORDER' });
  if (quote.lines.some((l) => l.unverifiedStock || l.orderable === false)) {
    return res.status(409).json({
      error: 'UNVERIFIED_STOCK',
      message: 'Một số sản phẩm đang ở trạng thái snapshot chưa xác nhận tồn kho thật — chưa mở đặt hàng.',
      warnings: quote.warnings,
    });
  }
  if (quote.lines.some((l) => !l.inStock)) {
    return res.status(409).json({ error: 'OUT_OF_STOCK', message: 'Một số sản phẩm không đủ tồn kho.', warnings: quote.warnings });
  }

  // Reserve stock atomically
  for (const l of quote.lines) {
    const found = store.findSku(l.skuId);
    if (found) found.sku.reservedQty += l.quantity;
  }

  const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
  const orderCode = `NX2612-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date().toISOString();
  const order = {
    id: orderId,
    orderCode,
    customerId: user.id,
    customerName: user.name,
    shopSlug: parsed.data.shopSlug,
    items: quote.lines.map((l) => {
      const found = store.findSku(l.skuId);
      return {
        skuId: l.skuId,
        productId: l.productId,
        productName: l.productNameVi,
        skuLabel: l.skuLabel,
        quantity: l.quantity,
        unitPriceVnd: l.unitPriceVnd,
        costVnd: found ? found.sku.costVnd * l.quantity : 0,
        lineTotalVnd: l.lineTotalVnd,
      };
    }),
    subtotalVnd: quote.subtotalVnd,
    voucherCode: quote.voucherCode,
    voucherDiscountVnd: quote.voucherDiscountVnd,
    shippingFeeVnd: quote.shippingFeeVnd,
    totalVnd: quote.totalVnd,
    status: 'PENDING_PAYMENT' as OrderStatus,
    paymentStatus: 'UNPAID' as const,
    paymentIdempotencyKeys: [],
    shippingAddress: parsed.data.shippingAddress,
    carrierAdapter: 'manual_demo' as const,
    createdAt: now,
    updatedAt: now,
    events: [{ at: now, status: 'PENDING_PAYMENT' as OrderStatus, note: 'Tạo đơn DEMO (đã giữ tồn kho)', actor: user.id }],
    isDemo: true as const,
  };
  store.state.orders.unshift(order);
  for (const l of quote.lines) {
    store.state.movements.unshift({
      id: `mv-${crypto.randomUUID().slice(0, 8)}`,
      skuId: l.skuId,
      skuCode: store.findSku(l.skuId)?.sku.skuCode || l.skuId,
      hubCode: 'HUB-HCM-01',
      type: 'RESERVE',
      qtyDelta: -l.quantity,
      ref: orderCode,
      actor: user.id,
      createdAt: now,
    });
  }
  store.recordAudit(user.id, user.name, user.activeRole, 'ORDER_CREATED', orderCode, 'SUCCESS', `Tổng tiền ${order.totalVnd} ₫`);
  return res.status(201).json({ order: sanitizeOrderForUser(order, user) });
});

app.get('/api/orders', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ['superadmin', 'admin', 'warehouse', 'finance', 'support'])) {
    return res.json({ orders: store.state.orders.map((o) => sanitizeOrderForUser(o, user)) });
  }
  if (store.hasRole(user, ['nexa_shop'])) {
    const myShopSlugs = store.state.shops.filter((s) => s.ownerUserId === user.id).map((s) => s.slug);
    return res.json({
      orders: store.state.orders
        .filter((o) => o.customerId === user.id || (o.shopSlug && myShopSlugs.includes(o.shopSlug)))
        .map((o) => sanitizeOrderForUser(o, user)),
    });
  }
  return res.json({
    orders: store.state.orders
      .filter((o) => o.customerId === user.id)
      .map((o) => sanitizeOrderForUser(o, user)),
  });
});

app.get('/api/orders/:id', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
  const canView =
    order.customerId === user.id ||
    store.hasRole(user, ['superadmin', 'admin', 'warehouse', 'finance', 'support']) ||
    (order.shopSlug && store.state.shops.some((s) => s.slug === order.shopSlug && s.ownerUserId === user.id));
  if (!canView) return res.status(403).json({ error: 'FORBIDDEN' });
  return res.json({ order: sanitizeOrderForUser(order, user) });
});

app.post('/api/orders/:id/pay', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
  if (order.customerId !== user.id && !store.hasRole(user, ['superadmin', 'admin'])) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const schema = z.object({
    outcome: z.enum(['success', 'fail']),
    idempotencyKey: z.string().min(4).max(120),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  if (order.paymentIdempotencyKeys.includes(parsed.data.idempotencyKey)) {
    return res.json({ order: sanitizeOrderForUser(order, user), replayed: true, message: 'Bỏ qua giao dịch trùng (idempotency replay guard).' });
  }
  if (order.paymentStatus === 'PAID_SIMULATED') {
    return res.status(409).json({ error: 'ALREADY_PAID', message: 'Đơn hàng đã thanh toán mô phỏng.' });
  }
  order.paymentIdempotencyKeys.push(parsed.data.idempotencyKey);
  const now = new Date().toISOString();
  if (parsed.data.outcome === 'fail') {
    order.paymentStatus = 'FAILED_SIMULATED';
    order.updatedAt = now;
    order.events.push({ at: now, status: order.status, note: 'Thanh toán mô phỏng THẤT BẠI (chưa trừ tiền thật)', actor: 'payment_simulator' });
    return res.json({ order: sanitizeOrderForUser(order, user), replayed: false });
  }

  order.paymentStatus = 'PAID_SIMULATED';
  order.status = 'PAID_SIMULATED';
  order.updatedAt = now;
  order.events.push({ at: now, status: 'PAID_SIMULATED', note: 'Thanh toán mô phỏng THÀNH CÔNG (sandbox)', actor: 'payment_simulator' });

  // Append simulated PENDING reward entry (idempotent, labeled DRAFT-SIM-0.1)
  const rwKey = `rw:${order.id}:consumer`;
  if (!store.state.rewardLedger.some((e) => e.idempotencyKey === rwKey)) {
    const pts = Math.max(1, Math.floor(order.subtotalVnd / 1000));
    store.state.rewardLedger.unshift({
      id: `rl-${crypto.randomUUID().slice(0, 8)}`,
      eventId: `evt-${order.id}`,
      idempotencyKey: rwKey,
      userId: order.customerId,
      unit: 'POINT',
      direction: 'CREDIT',
      amount: pts,
      status: 'PENDING',
      sourceType: 'PURCHASE_SIM',
      sourceRef: order.orderCode,
      policyVersion: 'DRAFT-SIM-0.1',
      reasonVi: 'Điểm mô phỏng chờ hoàn tất giao nhận (chưa có giá trị tiền mặt).',
      reasonEn: 'Simulated pending points awaiting completed delivery.',
      createdAt: now,
    });
  }
  store.recordAudit(user.id, user.name, user.activeRole, 'ORDER_PAID_SIM', order.orderCode, 'SUCCESS', 'Thanh toán mô phỏng idempotent');
  return res.json({ order: sanitizeOrderForUser(order, user), replayed: false });
});

app.post('/api/orders/:id/cancel', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
  if (order.customerId !== user.id && !store.hasRole(user, ['superadmin', 'admin', 'support'])) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
    return res.status(409).json({ error: 'INVALID_TRANSITION' });
  }
  const now = new Date().toISOString();
  // Release reserved stock
  for (const item of order.items) {
    const found = store.findSku(item.skuId);
    if (found) found.sku.reservedQty = Math.max(0, found.sku.reservedQty - item.quantity);
    store.state.movements.unshift({
      id: `mv-${crypto.randomUUID().slice(0, 8)}`,
      skuId: item.skuId,
      skuCode: found?.sku.skuCode || item.skuId,
      hubCode: 'HUB-HCM-01',
      type: 'RELEASE',
      qtyDelta: item.quantity,
      ref: order.orderCode,
      actor: user.id,
      createdAt: now,
    });
  }
  // Idempotent reversal of pending reward
  const origRw = store.state.rewardLedger.find((e) => e.idempotencyKey === `rw:${order.id}:consumer`);
  const revKey = `rw:${order.id}:reversal`;
  if (origRw && !store.state.rewardLedger.some((e) => e.idempotencyKey === revKey)) {
    store.state.rewardLedger.unshift({
      id: `rl-${crypto.randomUUID().slice(0, 8)}`,
      eventId: `evt-rev-${order.id}`,
      idempotencyKey: revKey,
      userId: order.customerId,
      unit: 'POINT',
      direction: 'DEBIT',
      amount: origRw.amount,
      status: 'REVERSED',
      sourceType: 'REVERSAL',
      sourceRef: order.orderCode,
      policyVersion: origRw.policyVersion,
      reasonVi: 'Thu hồi điểm mô phỏng do hủy đơn hàng.',
      reasonEn: 'Reversed simulated points due to order cancellation.',
      createdAt: now,
    });
  }
  order.status = order.paymentStatus === 'PAID_SIMULATED' ? 'REFUNDED' : 'CANCELLED';
  if (order.paymentStatus === 'PAID_SIMULATED') order.paymentStatus = 'REFUNDED_SIMULATED';
  order.updatedAt = now;
  order.events.push({ at: now, status: order.status, note: 'Hủy đơn & giải phóng tồn kho + đảo điểm mô phỏng', actor: user.id });
  return res.json({ order: sanitizeOrderForUser(order, user) });
});

app.post('/api/orders/:id/status', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'warehouse']);
  if (!user) return;
  const order = store.state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
  const parsed = z.object({ status: z.enum(['PREPARING', 'SHIPPED', 'DELIVERED', 'COMPLETED']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_STATUS' });
  const now = new Date().toISOString();
  order.status = parsed.data.status;
  order.updatedAt = now;
  if (parsed.data.status === 'SHIPPED' && !order.trackingCode) {
    order.trackingCode = `3PL-DEMO-${order.orderCode.slice(-4)}`;
    for (const item of order.items) {
      const found = store.findSku(item.skuId);
      if (found) {
        found.sku.reservedQty = Math.max(0, found.sku.reservedQty - item.quantity);
        found.sku.stockQty = Math.max(0, found.sku.stockQty - item.quantity);
      }
    }
  }
  if (parsed.data.status === 'COMPLETED') {
    const rw = store.state.rewardLedger.find((e) => e.idempotencyKey === `rw:${order.id}:consumer` && e.status === 'PENDING');
    if (rw) rw.status = 'AVAILABLE';
  }
  order.events.push({ at: now, status: parsed.data.status, note: `Cập nhật trạng thái bởi ${user.name}`, actor: user.id });
  return res.json({ order: sanitizeOrderForUser(order, user) });
});

// ============================================================================
// Rewards & Referrals
// ============================================================================
app.get('/api/rewards/ledger', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    ...store.getRewardSummary(user.id),
    policies: store.state.rewardPolicies,
    flags: {
      f1RewardEnabled: store.state.flags.f1RewardEnabled,
      f2RewardEnabled: store.state.flags.f2RewardEnabled,
      coinConversionEnabled: store.state.flags.coinConversionEnabled,
      cashWithdrawalEnabled: store.state.flags.cashWithdrawalEnabled,
      tokenEnabled: store.state.flags.tokenEnabled,
    },
  });
});

app.post('/api/rewards/simulate', (req, res) => {
  const schema = z.object({
    orderVnd: z.number().int().min(0).max(500000000),
    consumerRatePct: z.number().min(0).max(15),
    f1RatePct: z.number().min(0).max(10),
    f2RatePct: z.number().min(0).max(5),
    cogsPct: z.number().min(40).max(95),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const { orderVnd, consumerRatePct, f1RatePct, f2RatePct, cogsPct } = parsed.data;
  const cogs = Math.round((orderVnd * cogsPct) / 100);
  const feeAndLogistics = Math.round(orderVnd * 0.08);
  const reserve = Math.round(orderVnd * 0.03);
  const consumerSim = Math.round((orderVnd * consumerRatePct) / 100);
  const f1Sim = Math.round((orderVnd * f1RatePct) / 100);
  const f2Sim = Math.round((orderVnd * f2RatePct) / 100);
  const totalRewardObligation = consumerSim + f1Sim + f2Sim;
  const contributionMargin = orderVnd - cogs - feeAndLogistics - reserve - totalRewardObligation;
  return res.json({
    label: 'MINH HỌA SANDBOX — CHƯA ÁP DỤNG (KHÔNG GHI SỐ DƯ THẬT)',
    orderVnd,
    cogs,
    feeAndLogistics,
    reserve,
    consumerSim,
    f1Sim,
    f2Sim,
    totalRewardObligation,
    contributionMargin,
    budgetWarning: contributionMargin < 0 ? 'Cảnh báo: vượt biên đóng góp (contribution margin âm)!' : null,
  });
});

app.post('/api/referrals/attribute', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z
    .object({
      referralCode: z.string().trim().min(3).max(40),
      channel: z
        .enum([
          'website',
          'pwa',
          'zalo_mini_app',
          'store_qr',
          'product_link',
          'store_link',
          'affiliate_link',
          'in_store_verified',
        ])
        .optional(),
      sourceStoreId: z.string().max(60).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const result = store.attributeReferral(user.id, parsed.data.referralCode, {
    channel: parsed.data.channel,
    sourceStoreId: parsed.data.sourceStoreId,
  });
  if (!result.ok) return res.status(400).json({ error: 'ATTRIBUTION_REJECTED', message: result.error });
  return res.json(result);
});

// V3.6 Lifetime Affiliate Dashboard, Disputes & Reward Budget Check
app.get('/api/affiliate/dashboard', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json(store.getAffiliateDashboard(user.id));
});

app.post('/api/referrals/disputes', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z
    .object({
      requestedParentCode: z.string().trim().min(3).max(40),
      reason: z.string().trim().min(5).max(400),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_DISPUTE' });
  const rec = {
    id: `rdis-${crypto.randomUUID().slice(0, 8)}`,
    userId: user.id,
    requestedParentCode: parsed.data.requestedParentCode.toUpperCase(),
    reason: parsed.data.reason,
    status: 'PENDING_REVIEW' as const,
    createdAt: new Date().toISOString(),
  };
  store.state.referralDisputes.unshift(rec);
  store.recordAudit(user.id, user.name, user.activeRole, 'REFERRAL_DISPUTE_SUBMITTED', rec.id, 'SUCCESS', rec.requestedParentCode);
  return res.status(201).json({ dispute: rec });
});

app.post('/api/rewards/budget-check', (req, res) => {
  const parsed = z
    .object({
      skuId: z.string().optional(),
      netEligibleSalesVnd: z.number().min(0).max(500000000),
      cogsVnd: z.number().min(0).max(500000000),
      operatingCostVnd: z.number().min(0).max(500000000),
      storeBenefitVnd: z.number().min(0).max(500000000),
      membershipRatePct: z.number().min(0).max(50),
      directAffiliateRatePct: z.number().min(0).max(50),
      promotionVnd: z.number().min(0).max(500000000),
      approvedSubsidyBudgetVnd: z.number().min(0).max(500000000).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_BUDGET_INPUT' });
  return res.json(store.calculateRewardBudget(parsed.data));
});

// V3.9 Public Legal Entities (distinct from brands/suppliers/stores/warehouses — zero fake tax IDs)
app.get('/api/catalog/legal-entities', (_req, res) => {
  return res.json({
    legalEntities: store.state.legalEntities,
    governanceNoteVi:
      'ROAR Coffee và ONLIN (gồm KITTDY, YURI) cùng trực thuộc Công ty Cổ phần Đầu tư AG. Không tạo mã số thuế giả hoặc pháp nhân trùng lặp.',
  });
});

// V3.9 NEXA One ID (single account, multi-role, F1/F2 data separation, internal Wallet Audit)
app.get('/api/account/one-id', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  return res.json({
    oneId: store.getOneIdCapabilities(user),
    attribution: store.getAttributionRelationships(user.id),
    wallet: store.getWalletAuditSummary(user.id),
    gates: {
      f2CommercialEnabled: false,
      legacyTransferEnabled: false,
      realPaymentsEnabled: false,
      tokenEnabled: false,
      coinConversionEnabled: false,
    },
  });
});

// V3.9 Per-SKU Reward Budget Engine (server-side validation; rejects cancelled/fake orders)
app.post('/api/rewards/sku-budget', (req, res) => {
  const parsed = z
    .object({
      skuId: z.string().trim().min(1).max(80),
      orderStatus: z.enum(['ELIGIBLE', 'CANCELLED', 'FAKE_FLAGGED', 'INELIGIBLE']).optional(),
      sellingPriceVnd: z.number().min(0).max(500000000).optional(),
      cogsVnd: z.number().min(0).max(500000000),
      commercialDiscountVnd: z.number().min(0).max(500000000),
      storeBenefitVnd: z.number().min(0).max(500000000),
      referralCommissionVnd: z.number().min(0).max(500000000),
      customerPointsVnd: z.number().min(0).max(500000000),
      promotionVnd: z.number().min(0).max(500000000),
      operatingCostVnd: z.number().min(0).max(500000000),
      minContributionMarginPct: z.number().min(0).max(100).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_SKU_BUDGET_INPUT' });
  const viewer = getBearerUser(req);
  const result = store.calculateSkuRewardBudget(parsed.data);
  if (!canViewCostPrice(viewer)) {
    const { cogsVnd: _c, ...publicSafe } = result;
    return res.json(publicSafe);
  }
  return res.json(result);
});

// V3.7 Legacy Rights Engine (DRAFT_DISABLED — zero password/customer PII transfer)
app.get('/api/legacy/profile', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const profile = store.getOrInitLegacyProfile(user.id);
  const myClaims = store.state.legacyClaims
    .filter((c) => c.ownerUserId === user.id || c.claimantUserId === user.id)
    .map(({ antiDuplicateKey: _k, ...pub }) => pub);
  return res.json({
    profile,
    claims: myClaims,
    legacyTransferEnabled: false,
    legalStatus: 'DRAFT_DISABLED',
    disclaimerVi:
      'Việc chỉ định người thụ hưởng dự kiến trong chế độ nháp KHÔNG tự động xác lập quyền thừa kế pháp lý. Không chuyển giao mật khẩu hoặc PII khách hàng.',
  });
});

app.post('/api/legacy/nominate', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z
    .object({
      fullName: z.string().trim().min(2).max(100),
      relationship: z.string().trim().min(2).max(60),
      contactValue: z.string().trim().min(4).max(100),
      noteVi: z.string().trim().max(300).optional(),
      legalNoticeAccepted: z.boolean(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_NOMINATION' });
  const result = store.nominateLegacyBeneficiary(user, parsed.data);
  if (!result.ok) {
    const status = result.error === 'LEGACY_PROFILE_DISPUTED_LOCKED' ? 409 : 400;
    return res.status(status).json({ error: result.error, message: 'Cần xác nhận thông báo pháp lý và không ở trạng thái tranh chấp.' });
  }
  return res.json({
    profile: result.profile,
    legacyTransferEnabled: false,
    legalStatus: 'DRAFT_DISABLED',
  });
});

app.post('/api/legacy/claims', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const parsed = z
    .object({
      ownerUserId: z.string().trim().min(2).max(80),
      relationship: z.string().trim().min(2).max(60),
      documentSummary: z.string().trim().min(5).max(500),
      disputed: z.boolean().optional(),
      disputeReason: z.string().trim().max(300).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_LEGACY_CLAIM' });
  const result = store.submitLegacyClaim(user, parsed.data);
  if (!result.ok) {
    const status = result.error === 'DUPLICATE_CLAIM_BLOCKED' ? 409 : 400;
    return res.status(status).json({ error: result.error });
  }
  return res.status(201).json({
    claim: result.claim,
    legacyTransferEnabled: false,
    transferred: false,
  });
});

app.post('/api/admin/legacy/:id/review', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'compliance']);
  if (!user) return;
  const parsed = z
    .object({
      decision: z.enum(['UNDER_REVIEW', 'DOCUMENT_VERIFIED', 'DISPUTED', 'APPROVED', 'REJECTED', 'TRANSFER_COMPLETED']),
      note: z.string().trim().max(400).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_REVIEW_INPUT' });
  const result = store.reviewLegacyClaim(user, req.params.id, parsed.data);
  if (!result.ok) {
    const status = result.code === 'CLAIM_NOT_FOUND' ? 404 : result.code === 'SELF_REVIEW_BLOCKED' ? 403 : 409;
    return res.status(status).json({ error: result.code, message: result.error });
  }
  return res.json({
    claim: result.claim,
    legacyTransferEnabled: false,
  });
});

// ============================================================================
// Phase 2: Around Me & Local Services
// ============================================================================
app.get('/api/services', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const district = typeof req.query.district === 'string' ? req.query.district : undefined;
  const lat = req.query.lat ? Number(req.query.lat) : undefined;
  const lng = req.query.lng ? Number(req.query.lng) : undefined;
  const radiusKm = req.query.radiusKm ? Number(req.query.radiusKm) : 20;

  let list = store.state.serviceProviders.filter((p) => p.verificationStatus !== 'SUSPENDED');
  if (category && category !== 'all') list = list.filter((p) => p.categorySlug === category);
  if (district && district !== 'all') list = list.filter((p) => p.district === district);

  const enriched = list.map((p) => {
    const distanceKm =
      lat !== undefined && lng !== undefined && Number.isFinite(lat) && Number.isFinite(lng)
        ? haversineKm(lat, lng, p.lat, p.lng)
        : null;
    return { ...p, distanceKm };
  });

  const filtered =
    lat !== undefined && lng !== undefined
      ? enriched.filter((p) => p.distanceKm === null || p.distanceKm <= radiusKm).sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99))
      : enriched;

  return res.json({ categories: store.state.serviceCategories, providers: filtered, note: 'Khoảng cách đường chim bay từ tọa độ DEMO tổng hợp.' });
});

app.get('/api/bookings', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ['superadmin', 'admin', 'support'])) {
    return res.json({ bookings: store.state.bookings });
  }
  return res.json({ bookings: store.state.bookings.filter((b) => b.customerId === user.id) });
});

app.post('/api/bookings', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    providerId: z.string(),
    offeringId: z.string(),
    requestedSlot: z.string().min(2).max(100),
    areaLabel: z.string().min(2).max(120),
    note: z.string().max(400).optional(),
    consentShared: z.boolean(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_BOOKING' });
  if (!parsed.data.consentShared) {
    return res.status(400).json({ error: 'CONSENT_REQUIRED', message: 'Cần xác nhận chia sẻ khu vực/thông tin yêu cầu cho đối tác DEMO.' });
  }
  const provider = store.state.serviceProviders.find((p) => p.id === parsed.data.providerId);
  const offering = provider?.offerings.find((o) => o.id === parsed.data.offeringId);
  if (!provider || !offering) return res.status(404).json({ error: 'SERVICE_NOT_FOUND' });

  const now = new Date().toISOString();
  const booking = {
    id: `bk-${crypto.randomUUID().slice(0, 8)}`,
    bookingCode: `SV2612-${Math.floor(10 + Math.random() * 89)}`,
    customerId: user.id,
    customerName: user.name,
    providerId: provider.id,
    providerName: provider.name,
    offeringId: offering.id,
    offeringTitle: offering.titleVi,
    txnType: offering.txnType,
    status: offering.pricingMode === 'FIXED' ? ('REQUESTED' as const) : ('REQUESTED' as const),
    requestedSlot: parsed.data.requestedSlot,
    areaLabel: parsed.data.areaLabel,
    note: parsed.data.note || '',
    consentShared: true,
    quoteVersions:
      offering.priceVnd !== undefined
        ? [{ version: 1, amountVnd: offering.priceVnd, note: 'Giá tham khảo DEMO', createdAt: now }]
        : [],
    createdAt: now,
    updatedAt: now,
    isDemo: true as const,
  };
  store.state.bookings.unshift(booking);
  store.recordAudit(user.id, user.name, user.activeRole, 'BOOKING_REQUESTED', booking.bookingCode, 'SUCCESS', offering.titleVi);
  return res.status(201).json({ booking });
});

app.post('/api/bookings/:id/accept-quote', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const booking = store.state.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'NOT_FOUND' });
  if (booking.customerId !== user.id && !store.hasRole(user, ['superadmin', 'admin'])) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const latest = booking.quoteVersions[booking.quoteVersions.length - 1];
  if (!latest) return res.status(400).json({ error: 'NO_QUOTE' });
  latest.acceptedAt = new Date().toISOString();
  booking.status = 'CONFIRMED_DEMO';
  booking.updatedAt = latest.acceptedAt;
  return res.json({ booking });
});

app.post('/api/bookings/:id/review', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const booking = store.state.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'NOT_FOUND' });
  if (booking.customerId !== user.id) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().min(2).max(300) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  booking.status = 'COMPLETED_DEMO';
  booking.review = { ...parsed.data, createdAt: new Date().toISOString() };
  booking.updatedAt = booking.review.createdAt;
  return res.json({ booking });
});

// ============================================================================
// NEXA Shop & Partner Onboarding
// ============================================================================
app.get('/api/shops/:slug', (req, res) => {
  const user = getBearerUser(req);
  const shop = store.state.shops.find((s) => s.slug === req.params.slug);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  // Draft/pending shops MUST NOT be publicly exposed
  if (shop.status !== 'APPROVED_DEMO') {
    const canSeeDraft = user && (user.id === shop.ownerUserId || store.hasRole(user, ['superadmin', 'admin']));
    if (!canSeeDraft) {
      return res.status(403).json({ error: 'SHOP_NOT_PUBLIC', message: 'Gian hàng đang ở trạng thái bản nháp / chờ duyệt.' });
    }
  }
  return res.json({ shop });
});

app.get('/api/shops', (req, res) => {
  const user = getBearerUser(req);
  const city = typeof req.query.city === 'string' ? req.query.city.trim().toLowerCase() : '';
  const district = typeof req.query.district === 'string' ? req.query.district.trim().toLowerCase() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const hasProductId = typeof req.query.hasProductId === 'string' ? req.query.hasProductId.trim() : '';
  const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || '50'), 10) || 50));

  const isAdmin = Boolean(user && store.hasRole(user, ['superadmin', 'admin']));
  const filtered = store.state.shops.filter((s) => {
    if (!isAdmin && s.status !== 'APPROVED_DEMO' && !(user && s.ownerUserId === user.id)) return false;
    if (city && !s.city.toLowerCase().includes(city)) return false;
    if (district && !s.district.toLowerCase().includes(district)) return false;
    if (q && !`${s.name} ${s.addressLabel} ${s.district} ${s.ward} ${s.city}`.toLowerCase().includes(q)) return false;
    if (hasProductId) {
      const linked = store.state.storeProducts.some(
        (sp) => sp.storeId === s.id && sp.visible && sp.productId === hasProductId,
      );
      if (!linked && !s.featuredProductIds.includes(hasProductId)) return false;
    }
    return true;
  });

  const start = (page - 1) * limit;
  const paged = filtered.slice(start, start + limit);
  return res.json({
    shops: paged,
    total: filtered.length,
    page,
    limit,
    hasMore: start + limit < filtered.length,
    mapMode: 'ADDRESS_AND_EXTERNAL_DIRECTIONS_ONLY',
  });
});

// V3.3 Zero-Cost Storefront Templates & Ecosystem Product Hub
app.get('/api/store-templates', (_req, res) => {
  const templates = store.state.storeTemplates.map((t) => ({
    ...t,
    recommendedCount: recommendEcosystemProductsForTemplate(t.id, store.state.products, 12).length,
  }));
  return res.json({
    templates,
    mixGuidance: {
      ecosystemPct: 80,
      customPct: 20,
      mandatory: false,
      note: 'Tỷ lệ đề xuất 80/20 có thể cấu hình. Tạp hóa 0đ miễn phí khởi tạo gian hàng — KHÔNG mặc định miễn phí hàng hóa, vận chuyển hoặc dịch vụ khác.',
    },
  });
});

app.get('/api/hub/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const brandId = typeof req.query.brandId === 'string' ? req.query.brandId.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const lineId = typeof req.query.productLineId === 'string' ? req.query.productLineId.trim() : '';
  const templateId = typeof req.query.templateId === 'string' ? (req.query.templateId as StoreTemplateId) : undefined;
  const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(String(req.query.limit || '180'), 10) || 180));

  let items = store.state.products.filter((p) => p.isDemo === false);
  if (templateId && !q && !brandId && !category && !lineId) {
    items = recommendEcosystemProductsForTemplate(templateId, store.state.products, 24);
  } else {
    items = items.filter((p) => {
      if (brandId && p.brandId !== brandId) return false;
      if (category && p.categorySlug !== category) return false;
      if (lineId && p.productLineId !== lineId) return false;
      if (!q) return true;
      const hay = `${p.nameVi} ${p.nameEn} ${p.productLineName || ''} ${p.subCategory || ''} ${p.sourceProductCode || ''} ${p.specSummary}`.toLowerCase();
      if (hay.includes(q)) return true;
      return p.skus.some(
        (s) =>
          s.skuCode.toLowerCase().includes(q) ||
          (s.barcode ? s.barcode.toLowerCase().includes(q) : false) ||
          (s.sourcePdfCode ? s.sourcePdfCode.toLowerCase().includes(q) : false),
      );
    });
  }
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);
  return res.json({
    total: items.length,
    page,
    limit,
    hasMore: start + limit < items.length,
    sourceScope: 'ECOSYSTEM_HUB_REAL_SOURCES',
    products: paged.map(sanitizeProductPublic),
  });
});

app.get('/api/shops/:slug/catalog', (req, res) => {
  const user = getBearerUser(req);
  const shop = store.state.shops.find((s) => s.slug === req.params.slug || s.id === req.params.slug);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (shop.status !== 'APPROVED_DEMO') {
    if (!store.isStoreOwnerOrMember(shop, user)) {
      return res.status(403).json({ error: 'SHOP_NOT_PUBLIC', message: 'Gian hàng đang chờ duyệt.' });
    }
  }
  const items = store.resolveStorefrontCatalog(shop, false);
  return res.json({
    shop,
    template: getStoreTemplateById(shop.templateId),
    mixSummary: store.getStoreMixSummary(shop),
    items,
  });
});

app.get('/api/shops/:id/manage', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Bạn không phải chủ hoặc thành viên gian hàng này.' });
  }
  return res.json({
    shop,
    template: getStoreTemplateById(shop.templateId),
    items: store.resolveStorefrontCatalog(shop, true),
    customProducts: store.state.storeCustomProducts.filter((c) => c.storeId === shop.id),
    mixSummary: store.getStoreMixSummary(shop),
    policies: store.state.storePolicies,
  });
});

app.post('/api/shops/draft', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    name: z.string().trim().min(3).max(80),
    shopType: z.enum(['grocery', 'office', 'personal', 'community']),
    templateId: z
      .enum([
        'general_grocery',
        'apartment_grocery',
        'online_grocery',
        'office_store',
        'mom_baby_store',
        'food_store',
        'home_care_store',
        'gift_store',
        'collaborator_store',
        'custom_store',
      ])
      .optional(),
    businessMode: z
      .enum(['RESALE_STOCK', 'DROPSHIP_FULFILLMENT', 'COLLABORATOR_COMMISSION', 'CUSTOM_SELF_SOLD'])
      .optional(),
    universalStoreType: z
      .enum(['PHYSICAL_STORE', 'PERSONAL_STORE', 'CREATOR_STORE', 'BUSINESS_STORE'])
      .optional(),
    bio: z.string().trim().max(300).optional(),
    socialLinks: z
      .object({
        facebook: z.string().trim().max(200).optional(),
        tiktok: z.string().trim().max(200).optional(),
        youtube: z.string().trim().max(200).optional(),
        zalo: z.string().trim().max(200).optional(),
      })
      .optional(),
    disclosureText: z.string().trim().max(300).optional(),
    district: z.string().trim().min(2).max(60).optional(),
    city: z.string().trim().min(2).max(60).optional(),
    serviceArea: z.string().trim().max(120).optional(),
    openingHours: z.string().trim().max(80).optional(),
    deliveryPolicy: z.string().trim().max(240).optional(),
    contactPhone: z.string().trim().max(24).optional(),
    categories: z.array(z.string()).min(1).optional(),
    selectedProductIds: z.array(z.string()).max(60).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_SHOP_DRAFT', message: 'Thông tin gian hàng chưa hợp lệ.' });

  const resolvedUniversalType =
    parsed.data.universalStoreType ||
    (parsed.data.shopType === 'personal'
      ? 'PERSONAL_STORE'
      : parsed.data.shopType === 'office'
        ? 'BUSINESS_STORE'
        : 'PHYSICAL_STORE');
  const isOnlineNoPhysical = resolvedUniversalType === 'PERSONAL_STORE' || resolvedUniversalType === 'CREATOR_STORE';
  const district = parsed.data.district || (isOnlineNoPhysical ? 'Online' : '');
  const city = parsed.data.city || (isOnlineNoPhysical ? 'Toàn quốc' : '');
  if (!district || !city) {
    return res.status(400).json({
      error: 'ADDRESS_REQUIRED_FOR_PHYSICAL_STORE',
      message: 'Gian hàng vật lý cần nhập quận/huyện và tỉnh/thành phố.',
    });
  }

  const tpl = getStoreTemplateById(parsed.data.templateId);
  const slugBase = parsed.data.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  const slug = `${slugBase || 'nexa-shop'}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const shop = {
    id: `sh-${crypto.randomUUID().slice(0, 8)}`,
    slug,
    ownerUserId: user.id,
    name: parsed.data.name,
    shopType: parsed.data.shopType || tpl.mappedShopType,
    templateId: tpl.id,
    businessMode: parsed.data.businessMode || 'DROPSHIP_FULFILLMENT',
    universalStoreType: resolvedUniversalType,
    bio: parsed.data.bio || undefined,
    socialLinks: parsed.data.socialLinks || undefined,
    disclosureText:
      parsed.data.disclosureText ||
      (isOnlineNoPhysical
        ? 'Gian hàng trực tuyến cá nhân/sáng tạo nội dung — không yêu cầu mặt bằng vật lý.'
        : undefined),
    collections: [],
    isZeroCostStorefront: true,
    contactPhone: parsed.data.contactPhone || undefined,
    serviceArea: parsed.data.serviceArea || `${district}, ${city}`,
    openingHours: parsed.data.openingHours || (isOnlineNoPhysical ? 'Trực tuyến 24/7' : '07:00 – 21:00 (tham khảo)'),
    deliveryPolicy:
      parsed.data.deliveryPolicy ||
      'Gian hàng 0đ miễn phí khởi tạo gian hàng. Phí giao hàng và thực hiện đơn áp dụng theo chính sách khi mở thương mại.',
    ecosystemMixTargetPct: tpl.recommendedEcosystemPct,
    customMixTargetPct: tpl.recommendedCustomPct,
    district,
    city,
    ward: isOnlineNoPhysical ? 'Trực tuyến' : 'Khu vực mẫu',
    lat: 10.79 + (Math.random() - 0.5) * 0.04,
    lng: 106.7 + (Math.random() - 0.5) * 0.04,
    addressLabel: isOnlineNoPhysical
      ? 'Gian hàng trực tuyến (không yêu cầu mặt bằng)'
      : `${district}, ${city} (Bản nháp chờ duyệt)`,
    status: 'PENDING_REVIEW' as const, // Never auto-approve!
    categories: parsed.data.categories && parsed.data.categories.length > 0 ? parsed.data.categories : tpl.defaultCategories,
    featuredProductIds: [] as string[],
    phoneMask: 'Ẩn đến khi duyệt',
    ordersCountDemo: 0,
    returningRatePctDemo: null,
    createdAt: now,
    isDemo: true as const,
  };
  store.state.shops.unshift(shop);
  store.state.storeMembers.push({
    id: `sm-${shop.id}-${user.id}`,
    storeId: shop.id,
    userId: user.id,
    role: 'owner',
    createdAt: now,
  });

  // Link selected or recommended Ecosystem Hub products (NO duplication of master records!)
  const toLink =
    parsed.data.selectedProductIds && parsed.data.selectedProductIds.length > 0
      ? parsed.data.selectedProductIds
      : recommendEcosystemProductsForTemplate(tpl.id, store.state.products, 12).map((p) => p.id);
  toLink.forEach((pid, idx) => {
    store.linkEcosystemProduct(shop.id, pid, {
      isFeatured: idx < 4,
      businessMode: shop.businessMode,
      sortOrder: idx,
    });
  });

  store.recordAudit(user.id, user.name, user.activeRole, 'SHOP_DRAFT_CREATED', slug, 'SUCCESS', `Tạo gian hàng Tạp hóa 0đ (${tpl.id}, ${shop.featuredProductIds.length} sp liên kết Hub, chờ duyệt)`);
  return res.status(201).json({
    shop,
    linkedProductCount: shop.featuredProductIds.length,
    mixSummary: store.getStoreMixSummary(shop),
  });
});

app.post('/api/shops/:id/products/link', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const parsed = z
    .object({
      productIds: z.array(z.string()).min(1).max(100),
      businessMode: z.enum(['RESALE_STOCK', 'DROPSHIP_FULFILLMENT', 'COLLABORATOR_COMMISSION', 'CUSTOM_SELF_SOLD']).optional(),
      selectedVariantIds: z.array(z.string()).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  const linked = parsed.data.productIds
    .map((pid) =>
      store.linkEcosystemProduct(shop.id, pid, {
        businessMode: parsed.data.businessMode,
        selectedVariantIds: parsed.data.productIds.length === 1 ? parsed.data.selectedVariantIds : undefined,
      }),
    )
    .filter(Boolean);
  store.recordAudit(user.id, user.name, user.activeRole, 'SHOP_PRODUCTS_LINKED', shop.slug, 'SUCCESS', `Liên kết ${linked.length} sản phẩm từ Product Hub (idempotent)`);
  return res.json({
    linkedCount: linked.length,
    mixSummary: store.getStoreMixSummary(shop),
    items: store.resolveStorefrontCatalog(shop, true),
  });
});

app.patch('/api/shops/:id/products/:storeProductId', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const sp = store.state.storeProducts.find(
    (x) => x.storeId === shop.id && x.id === req.params.storeProductId,
  );
  if (!sp) return res.status(404).json({ error: 'STORE_PRODUCT_NOT_FOUND' });

  const parsed = z
    .object({
      visible: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      sortOrder: z.number().int().min(0).max(9999).optional(),
      businessMode: z.enum(['RESALE_STOCK', 'DROPSHIP_FULFILLMENT', 'COLLABORATOR_COMMISSION', 'CUSTOM_SELF_SOLD']).optional(),
      draftStorePriceVnd: z.number().int().min(0).max(500000000).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  if (parsed.data.visible !== undefined) {
    sp.visible = parsed.data.visible;
    sp.sellingStatus = parsed.data.visible ? 'ACTIVE_DRAFT' : 'HIDDEN';
  }
  if (parsed.data.isFeatured !== undefined) sp.isFeatured = parsed.data.isFeatured;
  if (parsed.data.sortOrder !== undefined) sp.sortOrder = parsed.data.sortOrder;
  if (parsed.data.businessMode !== undefined) sp.businessMode = parsed.data.businessMode;
  if (parsed.data.draftStorePriceVnd !== undefined) {
    // Store price override stays DRAFT_PENDING_POLICY (never alters Hub master price!)
    store.state.storePriceOverrides.push({
      id: `po-${crypto.randomUUID().slice(0, 8)}`,
      storeId: shop.id,
      storeProductId: sp.id,
      storePriceVnd: parsed.data.draftStorePriceVnd,
      status: 'DRAFT_PENDING_POLICY',
      updatedAt: new Date().toISOString(),
    });
  }
  sp.updatedAt = new Date().toISOString();
  return res.json({ storeProduct: sp, items: store.resolveStorefrontCatalog(shop, true) });
});

app.post('/api/shops/:id/products/reorder', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z.object({ orderedStoreProductIds: z.array(z.string()).min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });

  parsed.data.orderedStoreProductIds.forEach((spId, idx) => {
    const sp = store.state.storeProducts.find((x) => x.storeId === shop.id && x.id === spId);
    if (sp) sp.sortOrder = idx;
  });
  return res.json({ ok: true, items: store.resolveStorefrontCatalog(shop, true) });
});

app.post('/api/shops/:id/custom-products', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });

  const parsed = z
    .object({
      nameVi: z.string().trim().min(2).max(120),
      brandName: z.string().trim().min(1).max(80),
      categorySlug: z.string().trim().min(1).max(60),
      internalSku: z.string().trim().min(2).max(50),
      barcode: z.string().trim().max(50).optional(),
      descriptionVi: z.string().trim().max(1000).optional(),
      imageUrl: z.string().trim().max(300).optional(),
      unitLabel: z.string().trim().min(1).max(40),
      priceVnd: z.number().int().min(1000).max(500000000),
      stockQty: z.number().int().min(0).max(100000),
      supplierSource: z.string().trim().min(2).max(120),
      deliveryMethod: z.string().trim().min(2).max(120),
      legalNote: z.string().trim().max(300).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_CUSTOM_PRODUCT', message: 'Vui lòng điền đủ thông tin sản phẩm riêng.' });

  // Unique SKU within THIS store only
  const dup = store.state.storeCustomProducts.some(
    (c) => c.storeId === shop.id && c.internalSku.toLowerCase() === parsed.data.internalSku.toLowerCase(),
  );
  if (dup) {
    return res.status(409).json({ error: 'DUPLICATE_STORE_SKU', message: 'Mã SKU nội bộ đã tồn tại trong gian hàng này.' });
  }

  const now = new Date().toISOString();
  const customProduct = {
    id: `scp-${crypto.randomUUID().slice(0, 8)}`,
    storeId: shop.id,
    nameVi: parsed.data.nameVi,
    brandName: parsed.data.brandName,
    categorySlug: parsed.data.categorySlug,
    internalSku: parsed.data.internalSku,
    barcode: parsed.data.barcode || undefined,
    descriptionVi: parsed.data.descriptionVi || 'Sản phẩm riêng do chủ gian hàng tự khai báo.',
    imageUrl: parsed.data.imageUrl || undefined,
    unitLabel: parsed.data.unitLabel,
    priceVnd: parsed.data.priceVnd,
    stockQty: parsed.data.stockQty,
    supplierSource: parsed.data.supplierSource,
    deliveryMethod: parsed.data.deliveryMethod,
    legalNote: parsed.data.legalNote || undefined,
    scope: 'STORE_ONLY_PRIVATE' as const, // NEVER added to Ecosystem Product Hub!
    hubSubmissionStatus: 'NOT_SUBMITTED' as const,
    createdAt: now,
    updatedAt: now,
  };
  store.state.storeCustomProducts.unshift(customProduct);
  store.state.storeProducts.push({
    id: `sp-${shop.id}-${customProduct.id}`,
    storeId: shop.id,
    sourceType: 'CUSTOM',
    customProductId: customProduct.id,
    visible: true,
    sellingStatus: 'ACTIVE_DRAFT',
    sortOrder: store.state.storeProducts.filter((sp) => sp.storeId === shop.id).length,
    isFeatured: false,
    businessMode: 'CUSTOM_SELF_SOLD',
    fulfillmentSource: 'STORE_SELF',
    pricePolicyStatus: 'LOCKED_PENDING_APPROVAL',
    lastSyncedHubRevision: 1,
    sourcePriceChangedAlert: false,
    createdAt: now,
    updatedAt: now,
  });

  store.recordAudit(user.id, user.name, user.activeRole, 'STORE_CUSTOM_PRODUCT_CREATED', `${shop.slug}:${customProduct.internalSku}`, 'SUCCESS', 'Tạo sản phẩm riêng cô lập trong gian hàng (không đưa vào Hub chung)');
  return res.status(201).json({
    customProduct,
    mixSummary: store.getStoreMixSummary(shop),
    items: store.resolveStorefrontCatalog(shop, true),
  });
});

app.post('/api/shops/:id/apply-template', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z
    .object({
      templateId: z.enum([
        'general_grocery',
        'apartment_grocery',
        'online_grocery',
        'office_store',
        'mom_baby_store',
        'food_store',
        'home_care_store',
        'gift_store',
        'collaborator_store',
        'custom_store',
      ]),
      addRecommended: z.boolean().optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_TEMPLATE' });
  const result = store.applyStoreTemplate(shop, parsed.data.templateId, {
    addRecommended: parsed.data.addRecommended ?? false,
  });
  return res.json({
    ...result,
    shop,
    mixSummary: store.getStoreMixSummary(shop),
    items: store.resolveStorefrontCatalog(shop, true),
  });
});

// ============================================================================
// V3.4 Distribution Network, Supplier Hub, Purchase Orders, Inventory & Margin
// ============================================================================
app.get('/api/suppliers', (_req, res) => {
  // Public safe directory: never leak private contacts, internal cost, or owner email
  const safeSuppliers = store.state.suppliers.map((s) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    legalEntity: s.legalEntity,
    brandIds: s.brandIds || [],
    region: s.region,
    serviceRegions: s.serviceRegions || [],
    website: s.website,
    verificationStatus: s.status,
    contractStatus: s.contractStatus,
    legalDocsStatus: s.legalDocsStatus || 'PENDING_VERIFICATION',
    priceListStatus: s.priceListStatus || 'PENDING_SUPPLIER_MASTER',
    moqNote: s.moqNote || 'Chờ xác nhận MOQ từ nhà cung cấp',
    leadTimeNote: s.leadTimeNote || 'Chờ xác nhận thời gian giao hàng',
    returnPolicyNote: s.returnPolicyNote || 'Chờ phê duyệt chính sách đổi trả',
    skuCount: s.skuCount,
    isDemo: s.legalDocsStatus === 'DEMO' || s.status === 'DEMO_ACTIVE',
  }));
  return res.json({
    total: safeSuppliers.length,
    suppliers: safeSuppliers,
    disclaimer: 'Danh bạ nhà cung cấp hệ sinh thái. Không tự tạo thông tin liên hệ, MOQ hoặc chiết khấu chưa xác thực.',
  });
});

app.get('/api/supply/catalog', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const allowSupplyView =
    store.hasRole(user, ['superadmin', 'admin', 'finance', 'supplier', 'warehouse', 'catalog_manager', 'nexa_shop']) ||
    store.state.shops.some((sh) => sh.ownerUserId === user.id);
  if (!allowSupplyView) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Bạn cần quyền chủ gian hàng, kho vận, NCC hoặc quản trị để xem kho nguồn.' });
  }
  const brandId = typeof req.query.brandId === 'string' ? req.query.brandId.trim() : '';
  const supplierId = typeof req.query.supplierId === 'string' ? req.query.supplierId.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const showCost = canViewCostPrice(user);

  const items = store.state.products
    .filter((p) => {
      if (brandId && p.brandId !== brandId) return false;
      if (supplierId && p.supplierId !== supplierId) return false;
      if (q && !`${p.nameVi} ${p.sourceProductCode || ''} ${p.skus.map((s) => s.skuCode).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .map((p) => {
      const supplier = store.state.suppliers.find((s) => s.id === p.supplierId);
      return {
        productId: p.id,
        nameVi: p.nameVi,
        brandId: p.brandId,
        productLineName: p.productLineName,
        supplierId: p.supplierId,
        supplierName: supplier?.name || 'Chờ gán NCC',
        moqNote: supplier?.moqNote || 'Chờ xác nhận MOQ',
        imageUrl: p.imageUrl,
        glyphType: p.glyphType,
        accentColor: p.accentColor,
        catalogGroup: p.catalogGroup,
        lifecycleStatus: p.lifecycleStatus,
        isDemo: p.isDemo !== false,
        variants: p.skus.map((s) => ({
          skuId: s.id,
          skuCode: s.skuCode,
          label: s.label,
          packPerCarton: store.getPackPerCarton(s),
          cartonWeightKg: s.cartonWeightKg ?? null,
          referenceRetailPriceVnd: s.referencePriceVnd ?? s.priceVnd,
          wholesalePriceVnd: null, // Locked until official supplier price list is approved!
          priceStatus: 'PENDING_OFFICIAL_WHOLESALE_PRICE',
          availability: s.availability || 'UNVERIFIED',
          ...(showCost ? { costVnd: s.costVnd } : {}),
        })),
      };
    });

  return res.json({
    total: items.length,
    costVisible: showCost,
    note: 'Giá bán lẻ chỉ để tham khảo. Giá sỉ/chiết khấu để null cho đến khi Owner phê duyệt bảng giá chính thức.',
    items,
  });
});

app.get('/api/shops/:id/dashboard', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    store.recordAudit(user.id, user.name, user.activeRole, 'CROSS_STORE_DENIED', `dashboard:${shop.slug}`, 'DENIED', 'Chặn truy cập dashboard gian hàng khác');
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Bạn không có quyền xem bảng điều hành gian hàng này.' });
  }
  return res.json(store.getStoreDashboardSummary(shop));
});

app.get('/api/shops/:id/purchase-orders', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    store.recordAudit(user.id, user.name, user.activeRole, 'CROSS_STORE_DENIED', `po_list:${shop.slug}`, 'DENIED', 'Chặn đọc PO gian hàng khác');
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  return res.json({
    purchaseOrders: store.state.purchaseOrders.filter((p) => p.storeId === shop.id),
    note: 'Đơn nhập hàng (PO) luôn tách biệt khỏi đơn bán lẻ và không tự gửi tới nhà cung cấp thật.',
  });
});

app.post('/api/shops/:id/purchase-orders', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    store.recordAudit(user.id, user.name, user.activeRole, 'CROSS_STORE_DENIED', `po_create:${shop.slug}`, 'DENIED', 'Chặn tạo PO cho gian hàng khác');
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const parsed = z
    .object({
      supplierId: z.string().min(1),
      status: z.enum(['DRAFT_PO', 'QUOTE_REQUESTED']).optional(),
      note: z.string().max(400).optional(),
      items: z
        .array(
          z.object({
            skuId: z.string().min(1),
            orderUnit: z.enum(['unit', 'carton']),
            orderedQty: z.number().int().min(1).max(5000),
          }),
        )
        .min(1)
        .max(50),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PO_INPUT', message: 'Dữ liệu đơn nhập PO chưa hợp lệ.' });

  const result = store.createPurchaseOrderDraft(shop, user, parsed.data);
  if (!result.ok) return res.status(400).json({ error: 'PO_CREATE_FAILED', message: result.error });
  return res.status(201).json({ purchaseOrder: result.purchaseOrder });
});

app.post('/api/shops/:id/purchase-orders/:poId/status', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z
    .object({
      status: z.enum(['QUOTE_REQUESTED', 'CONFIRMED_DRAFT', 'CANCELLED']),
      note: z.string().max(300).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const result = store.transitionPurchaseOrder(shop, req.params.poId, parsed.data.status, user, parsed.data.note);
  if (!result.ok) return res.status(400).json({ error: 'PO_TRANSITION_FAILED', message: result.error });
  return res.json({ purchaseOrder: result.purchaseOrder });
});

app.post('/api/shops/:id/purchase-orders/:poId/receive', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    store.recordAudit(user.id, user.name, user.activeRole, 'CROSS_STORE_DENIED', `po_receive:${shop.slug}`, 'DENIED', 'Chặn nhận hàng PO gian hàng khác');
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const parsed = z
    .object({
      receipts: z
        .array(
          z.object({
            lineId: z.string().min(1),
            receivedQty: z.number().int().min(0).max(100000),
            defectiveQty: z.number().int().min(0).max(100000),
            lotCode: z.string().max(60).optional(),
            expiryDate: z.string().max(30).optional(),
            note: z.string().max(240).optional(),
          }),
        )
        .min(1),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_RECEIPT' });

  const result = store.receivePurchaseOrder(shop, req.params.poId, user, parsed.data.receipts);
  if (!result.ok) return res.status(400).json({ error: 'PO_RECEIVE_FAILED', message: result.error });
  return res.json({ purchaseOrder: result.purchaseOrder, updatedBuckets: result.updatedBuckets });
});

app.get('/api/shops/:id/inventory', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) {
    store.recordAudit(user.id, user.name, user.activeRole, 'CROSS_STORE_DENIED', `inventory:${shop.slug}`, 'DENIED', 'Chặn đọc tồn kho gian hàng khác');
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  return res.json(store.getStoreInventoryView(shop));
});

app.post('/api/shops/:id/inventory/adjust', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z
    .object({
      variantId: z.string().min(1),
      qtyDelta: z.number().int().min(-10000).max(10000),
      defectiveDelta: z.number().int().min(-10000).max(10000).optional(),
      expiredDelta: z.number().int().min(-10000).max(10000).optional(),
      lotCode: z.string().max(60).optional(),
      expiryDate: z.string().max(30).optional(),
      reason: z.string().trim().min(2).max(200),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_ADJUST' });

  const result = store.adjustStoreInventory(shop, user, parsed.data);
  if (!result.ok) return res.status(400).json({ error: 'INVENTORY_ADJUST_FAILED', message: result.error });
  return res.json({ bucket: result.bucket, inventory: store.getStoreInventoryView(shop) });
});

app.post('/api/shops/:id/margin-calc', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z
    .object({
      sellingPriceVnd: z.number().min(0).max(500000000),
      unitCostVnd: z.number().min(0).max(500000000),
      quantity: z.number().int().min(1).max(100000),
      shippingCostVnd: z.number().min(0).max(100000000),
      handlingFeeVnd: z.number().min(0).max(100000000),
      commissionPct: z.number().min(0).max(100),
      fixedCostVnd: z.number().min(0).max(500000000).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_MARGIN_INPUT' });
  return res.json(store.calculateStoreMargin(parsed.data));
});

app.post('/api/shops/:id/marketing-draft', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z
    .object({
      channel: z.enum(['facebook', 'zalo', 'product_intro']),
      productId: z.string().optional(),
      tone: z.enum(['friendly', 'concise']).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_MARKETING_INPUT' });
  return res.json(store.generateMarketingDraft(shop, parsed.data));
});

app.post('/api/shops/:id/assistant/business', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z.object({ query: z.string().max(240) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_QUERY' });
  return res.json(store.queryBusinessAssistant(shop, parsed.data.query));
});

// V3.7 Creator Collections (strictly references Shared Product Hub IDs; zero fake reviews)
app.get('/api/shops/:id/creator-collections', (req, res) => {
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  const user = getBearerUser(req);
  const canManage = user ? store.isStoreOwnerOrMember(shop, user) : false;
  if (shop.status !== 'APPROVED_DEMO' && !canManage) {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const collections = (shop.collections || []).map((col) => ({
    ...col,
    products: col.productIds
      .map((pid) => store.state.products.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({
        id: p.id,
        nameVi: p.nameVi,
        brandId: p.brandId,
        categorySlug: p.categorySlug,
        imageUrl: p.imageUrl,
        glyphType: p.glyphType,
        accentColor: p.accentColor,
        isDemo: p.isDemo,
        fromPriceVnd: p.skus[0]?.priceVnd || 0,
      })),
  }));
  return res.json({
    storeId: shop.id,
    universalStoreType: shop.universalStoreType || 'PHYSICAL_STORE',
    bio: shop.bio || null,
    socialLinks: shop.socialLinks || null,
    disclosureText: shop.disclosureText || null,
    collections,
    canManage,
  });
});

app.post('/api/shops/:id/creator-collections', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id || s.slug === req.params.id);
  if (!shop) return res.status(404).json({ error: 'SHOP_NOT_FOUND' });
  if (!store.isStoreOwnerOrMember(shop, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const parsed = z
    .object({
      id: z.string().optional(),
      title: z.string().trim().min(2).max(100),
      description: z.string().trim().max(400).default(''),
      productIds: z.array(z.string().trim().min(1)).min(1).max(30),
      videoUrl: z.string().trim().max(240).optional(),
      disclosureText: z.string().trim().max(300).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_COLLECTION_INPUT' });
  const result = store.upsertCreatorCollection(shop, user, parsed.data);
  if (!result.ok) {
    return res.status(result.error === 'FORBIDDEN' ? 403 : 400).json({ error: result.error });
  }
  return res.status(201).json(result);
});

app.post('/api/shops/:id/review', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin']);
  if (!user) return;
  const shop = store.state.shops.find((s) => s.id === req.params.id);
  if (!shop) return res.status(404).json({ error: 'NOT_FOUND' });
  if (shop.ownerUserId === user.id && !user.roles.includes('superadmin')) {
    return res.status(403).json({ error: 'SELF_APPROVAL_BLOCKED', message: 'Không được tự duyệt gian hàng của chính mình.' });
  }
  const parsed = z.object({ decision: z.enum(['APPROVE', 'SUSPEND']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  shop.status = parsed.data.decision === 'APPROVE' ? 'APPROVED_DEMO' : 'SUSPENDED';
  store.recordAudit(user.id, user.name, user.activeRole, `SHOP_${parsed.data.decision}`, shop.slug, 'SUCCESS', 'Kiểm duyệt gian hàng');
  return res.json({ shop });
});

app.get('/api/partners/applications', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ['superadmin', 'admin'])) {
    return res.json({ applications: store.state.partnerApplications });
  }
  return res.json({ applications: store.state.partnerApplications.filter((a) => a.applicantUserId === user.id) });
});

app.post('/api/partners/apply', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    partnerType: z.enum(['nexa_shop_grocery', 'nexa_shop_office', 'creator_ctv', 'supplier', 'local_service', 'logistics_3pl']),
    organizationName: z.string().trim().min(2).max(100),
    district: z.string().trim().min(2).max(60),
    city: z.string().trim().min(2).max(60),
    note: z.string().max(400).optional(),
    consentGiven: z.boolean(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  if (!parsed.data.consentGiven) return res.status(400).json({ error: 'CONSENT_REQUIRED' });
  const appItem = {
    id: `pa-${crypto.randomUUID().slice(0, 8)}`,
    applicantUserId: user.id,
    applicantName: user.name,
    ...parsed.data,
    note: parsed.data.note || '',
    status: 'PENDING_REVIEW' as const,
    createdAt: new Date().toISOString(),
  };
  store.state.partnerApplications.unshift(appItem);
  store.recordAudit(user.id, user.name, user.activeRole, 'PARTNER_APPLIED', appItem.id, 'SUCCESS', appItem.partnerType);
  return res.status(201).json({ application: appItem });
});

app.post('/api/partners/:id/review', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin']);
  if (!user) return;
  const item = store.state.partnerApplications.find((a) => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' });
  const parsed = z.object({ decision: z.enum(['APPROVE', 'REJECT']), reason: z.string().max(200).optional() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  item.status = parsed.data.decision === 'APPROVE' ? 'APPROVED_DEMO' : 'REJECTED';
  item.reviewReason = parsed.data.reason || (parsed.data.decision === 'APPROVE' ? 'Duyệt hồ sơ DEMO' : 'Cần bổ sung minh chứng');
  item.reviewedAt = new Date().toISOString();
  store.recordAudit(user.id, user.name, user.activeRole, `PARTNER_${parsed.data.decision}`, item.id, 'SUCCESS', item.reviewReason);
  return res.json({ application: item });
});

// ============================================================================
// Supply & Warehouse
// ============================================================================
app.get('/api/supply/overview', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'supplier', 'warehouse']);
  if (!user) return;
  return res.json({
    suppliers: store.state.suppliers,
    warehouses: store.state.warehouses,
    movements: store.state.movements.slice(0, 40),
    skus: store.state.products.flatMap((p) =>
      p.skus.map(({ costVnd, ...publicSku }) => ({
        productName: p.nameVi,
        supplierId: p.supplierId,
        ...publicSku,
        ...(canViewCostPrice(user) ? { costVnd } : {}),
      })),
    ),
  });
});

app.post('/api/warehouse/movement', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'warehouse']);
  if (!user) return;
  const schema = z.object({
    skuId: z.string(),
    hubCode: z.string(),
    type: z.enum(['INBOUND', 'ADJUST', 'RETURN_RMA']),
    qtyDelta: z.number().int().min(-500).max(500),
    ref: z.string().min(2).max(60),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const found = store.findSku(parsed.data.skuId);
  if (!found) return res.status(404).json({ error: 'SKU_NOT_FOUND' });
  if (found.sku.stockQty + parsed.data.qtyDelta < found.sku.reservedQty) {
    return res.status(409).json({ error: 'INSUFFICIENT_STOCK', message: 'Không thể giảm tồn kho thấp hơn số lượng đang giữ.' });
  }
  found.sku.stockQty += parsed.data.qtyDelta;
  const mv = {
    id: `mv-${crypto.randomUUID().slice(0, 8)}`,
    skuId: found.sku.id,
    skuCode: found.sku.skuCode,
    hubCode: parsed.data.hubCode,
    type: parsed.data.type,
    qtyDelta: parsed.data.qtyDelta,
    ref: parsed.data.ref,
    actor: user.name,
    createdAt: new Date().toISOString(),
  };
  store.state.movements.unshift(mv);
  store.recordAudit(user.id, user.name, user.activeRole, 'INVENTORY_MOVEMENT', found.sku.skuCode, 'SUCCESS', `${mv.type} ${mv.qtyDelta}`);
  return res.status(201).json({ movement: mv, sku: found.sku });
});

// ============================================================================
// Community Events & Impact Fund (Maker/Checker + Negative Profit Lock)
// ============================================================================
app.post('/api/community/events/:id/register', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const ev = store.state.communityEvents.find((e) => e.id === req.params.id);
  if (!ev) return res.status(404).json({ error: 'NOT_FOUND' });
  if (store.state.eventRegistrations.some((r) => r.eventId === ev.id && r.userId === user.id)) {
    return res.json({ alreadyRegistered: true, event: ev });
  }
  if (ev.registeredCountDemo >= ev.capacity) {
    return res.status(409).json({ error: 'EVENT_FULL' });
  }
  store.state.eventRegistrations.push({ eventId: ev.id, userId: user.id, createdAt: new Date().toISOString() });
  ev.registeredCountDemo += 1;
  return res.json({ ok: true, event: ev });
});

app.get('/api/community/fund', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance', 'community_manager']);
  if (!user) return;
  return res.json({
    balance: store.computeFundBalance(),
    ledger: store.state.fundLedger,
    requests: store.state.fundRequests,
    accrualFlag: store.state.flags.communityFundAccrualEnabled,
    disbursementFlag: store.state.flags.communityDisbursementEnabled,
    policyNote: 'Tỷ lệ trích lập từ lợi nhuận thương mại thực tế chưa được TIM chốt. Mọi số liệu dưới đây là mô phỏng sandbox.',
  });
});

app.post('/api/community/fund/requests', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'community_manager']);
  if (!user) return;
  const schema = z.object({
    title: z.string().trim().min(4).max(120),
    programType: z.string().min(2).max(40),
    requestedVnd: z.number().int().min(100000).max(100000000),
    period: z.string().min(4).max(20),
    note: z.string().max(300).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const item = {
    id: `fr-${crypto.randomUUID().slice(0, 8)}`,
    title: parsed.data.title,
    programType: parsed.data.programType,
    requestedVnd: parsed.data.requestedVnd,
    period: parsed.data.period,
    makerId: user.id,
    makerName: user.name,
    status: 'PENDING_CHECKER' as const,
    note: parsed.data.note || '',
    createdAt: new Date().toISOString(),
  };
  store.state.fundRequests.unshift(item);
  return res.status(201).json({ request: item });
});

app.post('/api/community/fund/requests/:id/review', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'finance']);
  if (!user) return;
  const item = store.state.fundRequests.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'NOT_FOUND' });
  if (item.makerId === user.id) {
    return res.status(403).json({
      error: 'MAKER_CHECKER_REQUIRED',
      message: 'Nguyên tắc maker/checker: người đề xuất không được tự duyệt chi quỹ.',
    });
  }
  const parsed = z.object({ decision: z.enum(['APPROVE', 'REJECT']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  if (parsed.data.decision === 'REJECT') {
    item.status = 'REJECTED';
    item.checkerId = user.id;
    return res.json({ request: item, balance: store.computeFundBalance() });
  }
  const bal = store.computeFundBalance();
  if (item.requestedVnd > bal.available) {
    item.status = 'REJECTED';
    item.checkerId = user.id;
    store.state.fundLedger.unshift({
      id: `fl-${crypto.randomUUID().slice(0, 8)}`,
      eventId: `rej-${item.id}`,
      period: item.period,
      type: 'REJECTED_LOCK',
      amountVnd: 0,
      policyVersion: 'DRAFT-FUND-0.1',
      actor: user.name,
      reason: `Chặn chi vượt ngân sách: đề xuất ${item.requestedVnd.toLocaleString('vi-VN')} ₫ > khả dụng ${bal.available.toLocaleString('vi-VN')} ₫`,
      createdAt: new Date().toISOString(),
    });
    return res.status(409).json({ error: 'OVER_BUDGET', message: 'Vượt ngân sách khả dụng của quỹ mô phỏng.' });
  }
  item.status = 'APPROVED_SIM';
  item.checkerId = user.id;
  store.state.fundLedger.unshift({
    id: `fl-${crypto.randomUUID().slice(0, 8)}`,
    eventId: `cmt-${item.id}`,
    period: item.period,
    type: 'COMMITMENT_SIM',
    amountVnd: item.requestedVnd,
    policyVersion: 'DRAFT-FUND-0.1',
    actor: item.makerName,
    approver: user.name,
    reason: `Tạm giữ ngân sách mô phỏng: ${item.title}`,
    createdAt: new Date().toISOString(),
  });
  return res.json({ request: item, balance: store.computeFundBalance() });
});

// ============================================================================
// Support Tickets
// ============================================================================
app.get('/api/support/tickets', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  if (store.hasRole(user, ['superadmin', 'admin', 'support'])) {
    return res.json({ tickets: store.state.tickets });
  }
  return res.json({ tickets: store.state.tickets.filter((t) => t.userId === user.id) });
});

app.post('/api/support/tickets', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const schema = z.object({
    category: z.enum(['order', 'reward', 'service', 'shop', 'passport', 'privacy', 'other']),
    refCode: z.string().max(60).optional(),
    subject: z.string().trim().min(4).max(150),
    message: z.string().trim().min(4).max(600),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const now = new Date().toISOString();
  const ticket = {
    id: `tk-${crypto.randomUUID().slice(0, 8)}`,
    code: `CS-2612-${Math.floor(10 + Math.random() * 89)}`,
    userId: user.id,
    userName: user.name,
    category: parsed.data.category,
    refCode: parsed.data.refCode,
    subject: parsed.data.subject,
    status: 'OPEN' as const,
    priority: 'normal' as const,
    messages: [{ sender: user.name, role: user.activeRole, text: parsed.data.message, at: now }],
    createdAt: now,
  };
  store.state.tickets.unshift(ticket);
  return res.status(201).json({ ticket });
});

// ============================================================================
// Admin OS, Growth, Token Lab (Phase 3 Locked), Owner Setup
// ============================================================================
app.get('/api/admin/overview', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance', 'compliance', 'catalog_manager', 'community_manager', 'support']);
  if (!user) return;
  const completedOrders = store.state.orders.filter((o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED');
  const gmvDemo = completedOrders.reduce((acc, o) => acc + o.totalVnd, 0);
  const cogsDemo = completedOrders.reduce((acc, o) => acc + o.items.reduce((s, i) => s + i.costVnd, 0), 0);
  return res.json({
    mode: store.state.appMode,
    kpiDemo: {
      totalSkus: store.state.products.reduce((a, p) => a + p.skus.length, 0),
      ordersCount: store.state.orders.length,
      gmvVnd: gmvDemo,
      cogsVnd: cogsDemo,
      grossMarginPct: gmvDemo > 0 ? Math.round(((gmvDemo - cogsDemo) / gmvDemo) * 1000) / 10 : null,
      pendingShops: store.state.shops.filter((s) => s.status === 'PENDING_REVIEW').length,
      pendingPartnerApps: store.state.partnerApplications.filter((a) => a.status === 'PENDING_REVIEW').length,
      openTickets: store.state.tickets.filter((t) => t.status !== 'RESOLVED').length,
    },
    flags: store.state.flags,
    auditEvents: store.state.auditEvents.slice(0, 40),
    shops: store.state.shops,
    partnerApplications: store.state.partnerApplications,
    rewardPolicies: store.state.rewardPolicies,
    tickets: store.state.tickets,
  });
});

// V3.9 Owner Control Center (centralized 12-domain governance & approval dashboard)
app.get('/api/admin/control-center', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance', 'compliance', 'catalog_manager']);
  if (!user) return;
  const onlinSkus = store.state.products
    .filter((p) => p.brandId === 'br-onlin')
    .flatMap((p) => p.skus);
  const realMissingThumb = store.state.products.filter((p) => !p.isDemo && !p.imageUrl).length;
  return res.json({
    version: '3.9.0-real-commerce-one-id',
    mode: store.state.appMode,
    domains: {
      products: {
        totalProducts: store.state.products.length,
        totalSkus: store.state.products.reduce((s, p) => s + p.skus.length, 0),
        onlinPdfSkuCount: onlinSkus.length,
        onlinHistoricalPriceSeparated: onlinSkus.every((s) => s.currentCommercialPriceVnd === null),
        realMissingThumbnailCount: realMissingThumb,
      },
      legalEntities: store.state.legalEntities,
      suppliersCount: store.state.suppliers.length,
      pricingAndPromos: {
        vouchersCount: store.state.vouchers.length,
        autoActivateHistoricalPrices: false,
      },
      customers: {
        demoUsersCount: store.state.users.length,
        realUsersConnected: null,
      },
      stores: {
        totalShops: store.state.shops.length,
        pendingReview: store.state.shops.filter((s) => s.status === 'PENDING_REVIEW').length,
      },
      referrals: {
        f1EdgesCount: store.state.referralEdges.length,
        disputesOpenCount: store.state.referralDisputes.filter((d) => d.status === 'PENDING_REVIEW').length,
        f2CommercialEnabled: false,
      },
      orders: {
        retailOrdersDemoCount: store.state.orders.length,
        purchaseOrdersDraftCount: store.state.purchaseOrders.length,
      },
      inventory: {
        warehousesCount: store.state.warehouses.length,
        movementsCount: store.state.movements.length,
      },
      rewardsAndReconciliation: {
        commissionLedgerCount: store.state.commissionLedger.length,
        rewardPoliciesDraftCount: store.state.rewardPolicies.length,
        realPayoutVnd: 0,
      },
      complianceGates: {
        f2CommercialEnabled: false,
        legacyTransferEnabled: false,
        realPaymentsEnabled: false,
        tokenEnabled: false,
        coinConversionEnabled: false,
        indexingEnabled: false,
      },
      auditLogsCount: store.state.auditEvents.length,
    },
  });
});

app.post('/api/admin/catalog/:productId/approve-publication', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'catalog_manager']);
  if (!user) return;
  const parsed = z.object({ decision: z.enum(['APPROVE', 'HOLD']) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_DECISION' });
  const result = store.approveProductPublication(user, req.params.productId, parsed.data.decision);
  if (!result.ok) {
    return res.status(result.code === 'PRODUCT_NOT_FOUND' ? 404 : 409).json({
      error: result.code,
      message: result.error,
    });
  }
  return res.json({ product: result.product });
});

app.get('/api/admin/growth', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance', 'community_manager']);
  if (!user) return;
  return res.json({
    metrics: store.state.growthMetrics,
    campaigns: store.state.growthCampaigns,
    fundBalance: store.computeFundBalance(),
    connectAnalytics: store.getConnectAnalytics(),
    modeLabel: 'DEMO_ONLY — Dữ liệu thực (REAL) đang hiển thị "Chưa kết nối dữ liệu thật" cho đến khi cấu hình backend bền vững.',
  });
});

app.get('/api/admin/network-kpi', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance', 'community_manager']);
  if (!user) return;
  const totalStores = store.state.shops.length;
  const publishedStores = store.state.shops.filter((s) => s.status === 'APPROVED_DEMO').length;
  const totalLinked = store.state.storeProducts.filter((sp) => sp.sourceType === 'ECOSYSTEM').length;
  const avgEcosystemPerStore = totalStores > 0 ? Math.round((totalLinked / totalStores) * 10) / 10 : 0;

  return res.json({
    strategicTarget: 'ONE_MILLION_EXISTING_GROCERY_STORES_ARCHITECTURE',
    architectureNote: 'Mục tiêu thiết kế dài hạn (multi-tenant, shared Hub, pagination). KHÔNG phải tuyên bố chịu tải 1 triệu gian hàng hiện tại.',
    pilotReadiness: {
      targetStores: 100,
      recruitedRealStores: 0,
      status: 'PLAN_READY_PENDING_OWNER_APPROVAL',
    },
    demoCounts: {
      registeredStoresDemo: totalStores,
      verifiedStoresReal: 0,
      publishedStoresDemo: publishedStores,
      transactingStoresDemo: store.state.shops.filter((s) => s.ordersCountDemo > 0).length,
      active30dStoresReal: null,
      activationRatePctReal: null,
      avgEcosystemProductsPerStoreDemo: avgEcosystemPerStore,
      poDraftsTotal: store.state.purchaseOrders.length,
    },
    realBusinessMetrics: {
      gmvVnd: null,
      nexaActualRevenueVnd: null,
      repeatPurchaseRatePct: null,
      storeRetentionRatePct: null,
      orderCompletionRatePct: null,
      complaintsAndReturnsCount: null,
      noteVi: 'Chưa phát sinh giao dịch thương mại thật trong PREVIEW_DEMO. Không sử dụng số liệu DEMO như kết quả kinh doanh thực tế.',
    },
    fairPlatformGovernance: {
      autoChangeStorePrice: false,
      autoRedirectStoreCustomersToMain: false,
      exposePrivateStoreData: false,
      autoActivateFees: false,
      requireExclusivity: false,
      multiLevelCommissionEnabled: false,
    },
  });
});

app.get('/api/admin/token-lab', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance', 'compliance']);
  if (!user) return;
  return res.json(store.state.tokenLab);
});

app.post('/api/admin/token-lab/simulate', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'finance']);
  if (!user) return;
  const schema = z.object({
    type: z.enum(['ALLOCATE_POOL', 'SIM_MINT', 'SIM_REDEEM', 'SIM_BURN']),
    poolName: z.string(),
    amount: z.number().int().positive().max(100000000),
    idempotencyKey: z.string().min(3).max(120),
    note: z.string().max(200).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT' });
  const result = store.simulateTokenAction(
    parsed.data.type,
    parsed.data.poolName,
    parsed.data.amount,
    parsed.data.idempotencyKey,
    parsed.data.note || '',
    user,
  );
  if (!result.ok) return res.status(409).json({ error: 'INVARIANT_VIOLATION', message: result.error, state: result.state });
  return res.json({ state: result.state });
});

app.get('/api/admin/setup', (req, res) => {
  const user = requireRole(req, res, ['superadmin']);
  if (!user) return;
  return res.json(store.getAdminSetupReport());
});

app.post('/api/admin/setup/check', (req, res) => {
  const user = requireRole(req, res, ['superadmin']);
  if (!user) return;
  store.recordAudit(user.id, user.name, user.activeRole, 'READINESS_CHECK', 'system', 'SUCCESS', 'Kiểm tra trạng thái không phá hủy (non-destructive).');
  return res.json(store.getAdminSetupReport());
});

app.post('/api/admin/flags', (req, res) => {
  const user = requireRole(req, res, ['superadmin']);
  if (!user) return;
  // Commercial / financial / token flags remain fail-closed until production readiness & approval
  return res.status(403).json({
    error: 'GATE_LOCKED',
    message: 'Không thể bật cờ thương mại/tài chính/token trong bản PREVIEW_DEMO trước khi TIM ký duyệt và hoàn tất cổng Readiness.',
  });
});

// ============================================================================
// Product Content PIM Admin (RBAC Protected, Never Exposes costVnd)
// ============================================================================
app.get('/api/admin/content/products', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'catalog_manager']);
  if (!user) return;
  const descCounts = new Map<string, number>();
  for (const p of store.state.products) {
    const key = (p.shortDescription || p.descriptionVi || '').trim().toLowerCase();
    if (key.length > 20) descCounts.set(key, (descCounts.get(key) || 0) + 1);
  }
  const items = store.state.products.map((p) => {
    const key = (p.shortDescription || p.descriptionVi || '').trim().toLowerCase();
    const isDuplicate = key.length > 20 && (descCounts.get(key) || 0) > 1;
    const hasImage = Boolean(p.imageUrl);
    const hasUnverifiedPrice = p.skus.some((s) => s.orderable === false || s.availability === 'UNVERIFIED');
    return {
      id: p.id,
      nameVi: p.nameVi,
      brandId: p.brandId,
      productLineId: p.productLineId,
      productLineName: p.productLineName,
      subCategory: p.subCategory,
      lifecycleStatus: p.lifecycleStatus,
      contentStatus: p.contentStatus || 'DRAFT_PENDING_REVIEW',
      contentCompletenessScore: p.contentCompletenessScore ?? 0,
      hasImage,
      hasUnverifiedPrice,
      duplicateDescriptionFlag: isDuplicate,
      skuCount: p.skus.length,
      shortDescription: p.shortDescription || '',
      fullDescription: p.fullDescription || p.descriptionVi || '',
      usageInstructions: p.usageInstructions || p.passport.usageGuide || '',
      storageInstructions: p.storageInstructions || p.passport.storageGuide || '',
      safetyWarnings: p.safetyWarnings || '',
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      revisionCount: p.contentRevisionHistory?.length || 0,
      lastVerifiedAt: p.lastVerifiedAt,
    };
  });
  return res.json({
    total: items.length,
    summary: {
      missingImage: items.filter((i) => !i.hasImage).length,
      lowScore: items.filter((i) => i.contentCompletenessScore < 70).length,
      comingSoon: items.filter((i) => i.lifecycleStatus === 'COMING_SOON').length,
      duplicateDesc: items.filter((i) => i.duplicateDescriptionFlag).length,
      pendingReview: items.filter((i) => i.contentStatus !== 'APPROVED').length,
    },
    products: items,
  });
});

app.patch('/api/admin/content/products/:id', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'catalog_manager']);
  if (!user) return;
  const product = store.state.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'PRODUCT_NOT_FOUND' });
  const schema = z.object({
    shortDescription: z.string().max(600).optional(),
    fullDescription: z.string().max(3000).optional(),
    usageInstructions: z.string().max(1500).optional(),
    storageInstructions: z.string().max(1000).optional(),
    safetyWarnings: z.string().max(1500).optional(),
    seoTitle: z.string().max(160).optional(),
    seoDescription: z.string().max(320).optional(),
    contentStatus: z.enum(['DRAFT_PENDING_REVIEW', 'VERIFIED_SOURCE_DRAFT', 'NEEDS_ENRICHMENT', 'APPROVED', 'COMING_SOON', 'DEMO']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_INPUT', message: 'Dữ liệu biên tập chưa hợp lệ.' });

  const now = new Date().toISOString();
  const changedFields: string[] = [];
  if (parsed.data.shortDescription !== undefined) { product.shortDescription = parsed.data.shortDescription; changedFields.push('shortDescription'); }
  if (parsed.data.fullDescription !== undefined) { product.fullDescription = parsed.data.fullDescription; changedFields.push('fullDescription'); }
  if (parsed.data.usageInstructions !== undefined) { product.usageInstructions = parsed.data.usageInstructions; changedFields.push('usageInstructions'); }
  if (parsed.data.storageInstructions !== undefined) { product.storageInstructions = parsed.data.storageInstructions; changedFields.push('storageInstructions'); }
  if (parsed.data.safetyWarnings !== undefined) { product.safetyWarnings = parsed.data.safetyWarnings; changedFields.push('safetyWarnings'); }
  if (parsed.data.seoTitle !== undefined) { product.seoTitle = parsed.data.seoTitle; changedFields.push('seoTitle'); }
  if (parsed.data.seoDescription !== undefined) { product.seoDescription = parsed.data.seoDescription; changedFields.push('seoDescription'); }
  if (parsed.data.contentStatus !== undefined) { product.contentStatus = parsed.data.contentStatus; changedFields.push('contentStatus'); }

  // NOTE: Editing PIM content NEVER opens orderable or modifies price/stock/internal cost!
  product.contentRevisionHistory = [
    ...(product.contentRevisionHistory || []),
    { at: now, actor: user.name, note: `Cập nhật PIM (${changedFields.join(', ') || 'không đổi'})` },
  ];
  product.passport.revision = (product.passport.revision || 1) + 1;
  product.passport.lastUpdatedAt = now;
  store.recordAudit(user.id, user.name, user.activeRole, 'PIM_CONTENT_UPDATED', product.id, 'SUCCESS', changedFields.join(', '));
  return res.json({ product: sanitizeProductPublic(product) });
});

app.post('/api/admin/content/products/:id/draft-helper', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'catalog_manager']);
  if (!user) return;
  const product = store.state.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'PRODUCT_NOT_FOUND' });

  // Deterministic grounded draft using ONLY existing source facts (zero paid AI calls, zero invented claims)
  const variants = product.skus.map((s) => s.label).join(', ');
  const draft = {
    shortDescription: `${product.nameVi}${product.productLineName ? ` thuộc dòng ${product.productLineName}` : ''}. Quy cách nguồn: ${variants}. Thông tin chờ Owner duyệt trước khi mở bán.`,
    fullDescription: `${product.nameVi} (${product.sourceProductCode ? `mã nguồn ${product.sourceProductCode}` : product.id}). ${product.specSummary}. Nguồn gốc/đơn vị: ${product.manufacturer || product.passport.originRegion}. Trạng thái dữ liệu: ${product.lifecycleStatus || 'DEMO'}. Không tự bổ sung công dụng y tế hoặc chỉ số dinh dưỡng chưa có trên hồ sơ gốc.`,
    seoTitle: `${product.nameVi} | ${product.productLineName || 'NEXA LIFE'}`,
    seoDescription: `${product.nameVi}. Quy cách: ${variants}. Tham khảo thông tin & Product Passport trên NEXA LIFE.`,
    contentStatus: 'DRAFT_PENDING_REVIEW' as const,
  };
  return res.json({
    mode: 'DETERMINISTIC_GROUNDED_DRAFT',
    requiresApproval: true,
    draft,
  });
});

app.get('/api/admin/content/export.json', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'catalog_manager']);
  if (!user) return;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="nexa-pim-content-export.json"');
  return res.json({
    exportedAt: new Date().toISOString(),
    totalProducts: store.state.products.length,
    products: store.state.products.map(sanitizeProductPublic),
  });
});

app.get('/api/export/growth.csv', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin', 'finance']);
  if (!user) return;
  const rows = [
    ['key', 'group', 'label', 'demo_value', 'target_value', 'real_value', 'owner'].join(','),
    ...store.state.growthMetrics.map((m) =>
      [m.key, m.group, `"${m.labelVi}"`, m.demoValue ?? 'N/A', m.targetValue ?? 'N/A', `"${m.realValueNote}"`, m.owner].join(','),
    ),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="nexa-growth-metrics-demo.csv"');
  return res.send(rows.join('\n'));
});

// ============================================================================
// Deterministic Assistant & Analytics & Demo Reset
// ============================================================================
app.post('/api/assistant/query', (req, res) => {
  const parsed = z.object({ query: z.string().max(240) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_QUERY' });
  return res.json(store.queryAssistant(parsed.data.query));
});

app.post('/api/events', (req, res) => {
  const schema = z.object({
    dedupKey: z.string().min(3).max(120),
    name: z.string().min(2).max(60),
    consentGiven: z.boolean(),
    meta: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_EVENT' });
  if (!parsed.data.consentGiven) return res.json({ recorded: false, reason: 'NO_CONSENT' });
  if (store.state.analyticsDedup.has(parsed.data.dedupKey)) return res.json({ recorded: false, reason: 'DEDUPLICATED' });
  store.state.analyticsDedup.add(parsed.data.dedupKey);
  const user = getBearerUser(req);
  store.state.analyticsEvents.push({ key: parsed.data.dedupKey, name: parsed.data.name, userId: user?.id, at: new Date().toISOString(), meta: parsed.data.meta });
  return res.json({ recorded: true });
});

app.post('/api/demo/reset', (req, res) => {
  const user = requireRole(req, res, ['superadmin', 'admin']);
  if (!user) return;
  if (store.state.appMode !== 'PREVIEW_DEMO') {
    return res.status(403).json({ error: 'FORBIDDEN_IN_PROD' });
  }
  const parsed = z.object({ confirm: z.literal('RESET_DEMO') }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'CONFIRMATION_REQUIRED' });
  store.resetDemo();
  return res.json({ ok: true, message: 'Đã reset toàn bộ dữ liệu mẫu DEMO.' });
});

// Unknown API routes -> JSON 404
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API_NOT_FOUND' });
});

// Error handler (no secret/stack leaks)
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'INVALID_JSON', message: 'Dữ liệu JSON gửi lên không hợp lệ.' });
  }
  console.error('[NEXA Server Error]', err.message);
  return res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại.' });
});


export default app;
