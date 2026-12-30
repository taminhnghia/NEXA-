import assert from 'node:assert/strict';
import { store } from '../server/store.ts';
import {
  consumePkceState,
  createPkceState,
  getAuthProviderStatuses,
  verifyZaloWebhookSignature,
} from '../server/authProviders.ts';
import {
  ROAR_CATALOG_META,
  ROAR_CATALOG_PRODUCTS,
  ROAR_GROUP_COUNTS,
  importCatalogIdempotent,
} from '../src/shared/catalog/roarAdapter.ts';
import {
  DEFAULT_ROAR_SCOPE_RULE,
  filterScopedCatalog,
  runCatalogSync,
} from '../src/shared/catalog/syncEngine.ts';
import { PURE_CATALOG_META, PURE_CATALOG_PRODUCTS } from '../src/shared/catalog/pureAdapter.ts';
import { ONLIN_CATALOG_META, ONLIN_CATALOG_PRODUCTS } from '../src/shared/catalog/onlinAdapter.ts';
import { SEED_PRODUCTS } from '../src/shared/seed.ts';
import { assertDurableBackendOrPreview } from '../server/supabaseAdapter.ts';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test('Feature flags default to fail-closed FALSE for commercial/token/payments/outbound', () => {
  assert.equal(store.state.flags.commercialActivated, false);
  assert.equal(store.state.flags.realPaymentsEnabled, false);
  assert.equal(store.state.flags.indexingEnabled, false);
  assert.equal(store.state.flags.f2RewardEnabled, false);
  assert.equal(store.state.flags.coinConversionEnabled, false);
  assert.equal(store.state.flags.cashWithdrawalEnabled, false);
  assert.equal(store.state.flags.tokenEnabled, false);
  assert.equal(store.state.flags.tokenIssuanceEnabled, false);
  assert.equal(store.state.flags.nexoIntegrationEnabled, false);
  assert.equal(store.state.flags.communityFundAccrualEnabled, false);
  assert.equal(store.state.flags.lifecycleOutboundEnabled, false);
});

test('Cart quote computes integer VND subtotal, voucher, and shipping server-side', () => {
  const q = store.quoteCart([{ skuId: 'p-orya-st25-v1', quantity: 2 }], 'NEXADEMO20K');
  assert.equal(q.subtotalVnd, 290000);
  assert.equal(q.voucherDiscountVnd, 20000);
  assert.equal(q.shippingFeeVnd, 25000);
  assert.equal(q.totalVnd, 295000);
  assert.equal(Number.isInteger(q.totalVnd), true);
});

test('Referral guard blocks self-referral and cycles', () => {
  const selfRes = store.attributeReferral('usr-customer-a', 'AN-DEMO01');
  assert.equal(selfRes.ok, false);
  // usr-customer-b was already referred by usr-customer-a in seed; try reverse cycle
  const cycleRes = store.attributeReferral('usr-customer-a', 'HA-DEMO02');
  assert.equal(cycleRes.ok, false);
});

test('Token Lab enforces 100,000,000 hard cap, idempotency, and non-negative balance', () => {
  const owner = store.state.users.find((u) => u.id === 'usr-owner-preview')!;
  const overflow = store.simulateTokenAction(
    'ALLOCATE_POOL',
    'Community & Consumer Study Pool (DEMO)',
    100000001,
    'test-overflow-1',
    'overflow test',
    owner,
  );
  assert.equal(overflow.ok, false);

  const allocOk = store.simulateTokenAction(
    'ALLOCATE_POOL',
    'Community & Consumer Study Pool (DEMO)',
    5000000,
    'test-alloc-ok',
    'alloc test',
    owner,
  );
  assert.equal(allocOk.ok, true);

  const dup = store.simulateTokenAction(
    'ALLOCATE_POOL',
    'Community & Consumer Study Pool (DEMO)',
    1000,
    'test-alloc-ok',
    'dup test',
    owner,
  );
  assert.equal(dup.ok, false);

  const burnZero = store.simulateTokenAction(
    'SIM_BURN',
    'Community & Consumer Study Pool (DEMO)',
    10,
    'test-burn-neg',
    'neg test',
    owner,
  );
  assert.equal(burnZero.ok, false);
});

test('Community fund balance never goes negative and respects committed reserves', () => {
  const bal = store.computeFundBalance();
  assert.ok(bal.available >= 0);
  assert.equal(bal.available, 20500000);
});

test('Deterministic assistant returns useful Vietnamese matches without paid AI', () => {
  const res = store.queryAssistant('mua gạo ST25');
  assert.equal(res.mode, 'DETERMINISTIC_LOCAL_ENGINE');
  assert.ok(res.suggestions.length >= 1);
});

test('Readiness stays readyForProduction=false in PREVIEW_DEMO', () => {
  const r = store.getReadiness();
  assert.equal(r.appMode, 'PREVIEW_DEMO');
  assert.equal(r.readyForProduction, false);
});

test('All seeded users have unique NEXA IDs starting with NX-', () => {
  const ids = store.state.users.map((u) => u.nexaId);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.ok(id.startsWith('NX-'), `Unexpected nexaId format: ${id}`);
  }
});

test('One-Touch Auth statuses honestly report NOT_CONFIGURED without leaking secrets', () => {
  const providers = getAuthProviderStatuses();
  const guest = providers.find((p) => p.id === 'guest')!;
  const zalo = providers.find((p) => p.id === 'zalo')!;
  assert.equal(guest.status, 'READY_GUEST');
  assert.equal(zalo.status, 'NOT_CONFIGURED');
  assert.ok(zalo.requiredEnvKeys.includes('ZALO_APP_SECRET'));
});

test('PKCE state is single-use and 43-char RFC 7636 verifier', () => {
  const { state, codeVerifier, codeChallenge } = createPkceState('zalo');
  assert.equal(codeVerifier.length, 43);
  assert.ok(codeChallenge.length >= 43);
  const first = consumePkceState(state, 'zalo');
  assert.ok(first !== null);
  const replay = consumePkceState(state, 'zalo');
  assert.equal(replay, null);
});

test('Customer Connect blocks Zalo OA promo without explicit consent even when email/phone exist', () => {
  const res = store.sendConnectNotificationPreview({
    userId: 'usr-customer-a',
    channel: 'zalo_oa',
    topic: 'personalizedOffers',
    zaloTemplateTag: 'PROMOTION',
    title: 'Test Zalo Promo',
    previewBody: 'Should be blocked',
    idempotencyKey: 'test-zalo-block-1',
  });
  assert.equal(res.deliveryStatus, 'BLOCKED_NO_CONSENT');
});

test('Customer Connect blocks outbound email when lifecycleOutboundEnabled=false', () => {
  const res = store.sendConnectNotificationPreview({
    userId: 'usr-customer-a',
    channel: 'email',
    topic: 'orderUpdates',
    title: 'Test Email Gate',
    previewBody: 'Should be gate-locked',
    idempotencyKey: 'test-email-gate-1',
  });
  assert.equal(res.deliveryStatus, 'BLOCKED_GATE_LOCKED');
});

test('Customer Connect enforces frequency cap and unsubscribe-all', () => {
  const user = store.state.users.find((u) => u.id === 'usr-customer-b')!;
  user.communicationPrefs!.maxMessagesPerWeek = 0;
  const capped = store.sendConnectNotificationPreview({
    userId: user.id,
    channel: 'in_app',
    topic: 'welcome',
    title: 'Cap test',
    previewBody: 'Blocked by cap',
    idempotencyKey: 'test-cap-b-1',
  });
  assert.equal(capped.deliveryStatus, 'BLOCKED_FREQ_CAP');

  user.communicationPrefs!.unsubscribedAll = true;
  const unsub = store.sendConnectNotificationPreview({
    userId: user.id,
    channel: 'in_app',
    topic: 'orderUpdates',
    title: 'Unsub test',
    previewBody: 'Blocked by unsubscribe',
    idempotencyKey: 'test-unsub-b-1',
  });
  assert.equal(unsub.deliveryStatus, 'BLOCKED_UNSUBSCRIBED');
});

test('Zalo OA webhook fails closed when webhook secret is unset', () => {
  const check = verifyZaloWebhookSignature('{"event":"test"}', 'bad-sig');
  assert.equal(check.ok, false);
  assert.equal(check.reason, 'SECRET_NOT_CONFIGURED');
});

test('Growth Engine includes all 8 required customer growth KPIs', () => {
  const keys = new Set(store.state.growthMetrics.map((m) => m.key));
  const required = [
    'signup_success_rate',
    'first_purchase_rate',
    'repeat_purchase_rate',
    'message_open_reply_rate',
    'zalo_conversion_rate',
    'referral_rate',
    'cac_full_cost',
    'customer_ltv',
  ];
  for (const k of required) {
    assert.ok(keys.has(k), `Missing Growth KPI: ${k}`);
  }
});

test('Cart quote handles empty and unknown SKUs safely with integer VND totals', () => {
  const empty = store.quoteCart([]);
  assert.equal(empty.lines.length, 0);
  assert.equal(empty.subtotalVnd, 0);
  assert.equal(Number.isInteger(empty.totalVnd), true);

  const bad = store.quoteCart([{ skuId: 'unknown-sku-xyz', quantity: 2 }]);
  assert.equal(bad.lines.length, 0);
  assert.ok(bad.warnings.length >= 1);
  assert.equal(Number.isInteger(bad.totalVnd), true);
});

test('Readiness explicitly distinguishes MEMORY_PREVIEW_ONLY from verified DB read/write', () => {
  const r = store.getReadiness();
  assert.equal(r.storageMode, 'MEMORY_PREVIEW_ONLY');
  assert.equal(r.verifiedRead, false);
  assert.equal(r.verifiedWrite, false);
  assert.equal(r.readyForProduction, false);
  assert.equal(r.gates.database.verifiedRead, false);
  assert.equal(r.gates.database.verifiedWrite, false);
});

test('Auth provider statuses include honest verificationLevel and PKCE storage note', () => {
  const providers = getAuthProviderStatuses();
  const guest = providers.find((p) => p.id === 'guest')!;
  const zalo = providers.find((p) => p.id === 'zalo')!;
  assert.equal(guest.verificationLevel, 'GUEST_LOCAL');
  assert.equal(zalo.verificationLevel, 'NOT_CONFIGURED');
  assert.ok(zalo.pkceStorageNote?.includes('MEMORY_PREVIEW_ONLY'));
});

test('Cart quote respects voucher minimum and clamps quantity bounds', () => {
  const belowMin = store.quoteCart([{ skuId: 'p-orya-st25-v1', quantity: 1 }], 'NEXADEMO20K');
  assert.equal(belowMin.voucherDiscountVnd, 0);
  assert.equal(belowMin.voucherCode, undefined);

  const clamped = store.quoteCart([{ skuId: 'p-orya-st25-v1', quantity: 150 }]);
  assert.equal(clamped.lines[0].quantity, 99);
  assert.equal(Number.isInteger(clamped.totalVnd), true);
});

test('Demo sessions expire on TTL and are cleared during resetDemo()', () => {
  const tok = store.createSession('usr-customer-a');
  assert.ok(store.getUserByToken(tok)?.id === 'usr-customer-a');

  const sess = store.state.sessions.get(tok)!;
  assert.equal(sess.isDemoSession, true);
  sess.expiresAt = Date.now() - 1000;
  assert.equal(store.getUserByToken(tok), undefined);

  const tok2 = store.createSession('usr-customer-a');
  assert.ok(store.getUserByToken(tok2)?.id === 'usr-customer-a');
  store.resetDemo();
  assert.equal(store.getUserByToken(tok2), undefined);
});

test('ROAR Coffee catalog matches exact PR #2 snapshot counts (45 products, 70 SKUs, 12/5/3/19/6)', () => {
  assert.equal(ROAR_CATALOG_META.productCount, 45);
  assert.equal(ROAR_CATALOG_META.skuCount, 70);
  assert.equal(ROAR_GROUP_COUNTS['ground-coffee'], 12);
  assert.equal(ROAR_GROUP_COUNTS['instant-coffee'], 5);
  assert.equal(ROAR_GROUP_COUNTS['drip-bag'], 3);
  assert.equal(ROAR_GROUP_COUNTS.nuts, 19);
  assert.equal(ROAR_GROUP_COUNTS.pepper, 6);
  // Zero whole-bean or green coffee items in consumer retail catalog
  const excludedIds = new Set(['roar-3', 'roar-7', 'roar-626', 'roar-627', 'roar-630']);
  for (const p of ROAR_CATALOG_PRODUCTS) {
    assert.equal(excludedIds.has(p.id), false, `Excluded product leaked: ${p.id}`);
    assert.equal(
      p.skus.some((s) => s.skuCode === 'RC-RST-DAM-500G-PHIN'),
      false,
      'Held SKU RC-RST-DAM-500G-PHIN must stay excluded',
    );
  }
});

test('All 70 ROAR SKUs have barcode, positive weight/price, and remain UNVERIFIED/non-orderable', () => {
  const allSkus = ROAR_CATALOG_PRODUCTS.flatMap((p) => p.skus);
  assert.equal(allSkus.length, 70);
  for (const sku of allSkus) {
    assert.ok(sku.barcode && sku.barcode.length >= 8, `Missing barcode on ${sku.skuCode}`);
    assert.ok(sku.weightGrams > 0, `Invalid weight on ${sku.skuCode}`);
    assert.ok((sku.referencePriceVnd ?? 0) > 0, `Invalid referencePriceVnd on ${sku.skuCode}`);
    assert.equal(sku.availability, 'UNVERIFIED');
    assert.equal(sku.orderable, false);
    assert.equal(sku.costUnverified, true);
  }
});

test('quoteCart blocks unverified ROAR SKUs with inStock=false and clear warning', () => {
  const q = store.quoteCart([{ skuId: 'RC-RST-RHB-250G-PHIN', quantity: 1 }]);
  assert.equal(q.lines.length, 1);
  assert.equal(q.lines[0].inStock, false);
  assert.equal(q.lines[0].orderable, false);
  assert.equal(q.lines[0].unverifiedStock, true);
  assert.ok(q.warnings.some((w) => w.includes('chưa xác nhận tồn kho')));
});

test('Idempotent ROAR catalog re-import creates zero duplicate products or SKUs', () => {
  const pass1 = importCatalogIdempotent([], ROAR_CATALOG_PRODUCTS);
  assert.equal(pass1.insertedProducts, 45);
  assert.equal(pass1.insertedSkus, 70);

  const pass2 = importCatalogIdempotent(pass1.products, ROAR_CATALOG_PRODUCTS);
  assert.equal(pass2.insertedProducts, 0);
  assert.equal(pass2.insertedSkus, 0);
  assert.equal(pass2.products.length, 45);
  assert.equal(pass2.products.reduce((acc, p) => acc + p.skus.length, 0), 70);
});

test('Public getReadiness redacts owner email and ownerMatrix while exposing 4-state statusSummary', () => {
  const r = store.getReadiness() as Record<string, unknown>;
  const serialized = JSON.stringify(r);
  assert.equal(serialized.includes('taminhnghia.com@gmail.com'), false);
  assert.equal('ownerMatrix' in r, false);
  assert.ok('statusSummary' in r);
  const adminSetup = store.getAdminSetupReport();
  assert.ok(Array.isArray(adminSetup.ownerMatrix));
});

test('Durable backend guard refuses silent fallback to preview memory outside PREVIEW_DEMO', () => {
  const prevMode = process.env.APP_MODE;
  const prevDurable = process.env.DURABLE_BACKEND_ENABLED;
  const prevUrl = process.env.SUPABASE_URL;
  try {
    process.env.APP_MODE = 'LIVE_PILOT';
    delete process.env.SUPABASE_URL;
    assert.throws(() => assertDurableBackendOrPreview(), /DURABLE_BACKEND_REQUIRED/);
    process.env.APP_MODE = 'PREVIEW_DEMO';
    process.env.DURABLE_BACKEND_ENABLED = 'true';
    assert.throws(() => assertDurableBackendOrPreview(), /DURABLE_BACKEND_REQUIRED/);
  } finally {
    if (prevMode === undefined) delete process.env.APP_MODE;
    else process.env.APP_MODE = prevMode;
    if (prevDurable === undefined) delete process.env.DURABLE_BACKEND_ENABLED;
    else process.env.DURABLE_BACKEND_ENABLED = prevDurable;
    if (prevUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevUrl;
  }
});

test('ROAR V3 full sync resolves 31/31 official assets, preserves rich fields, and keeps zero whole-bean leaks', () => {
  assert.equal(ROAR_CATALOG_META.sourceCommit, 'd126c42fd20b9b33af613d1ee63a147efcde20e1');
  assert.equal(ROAR_CATALOG_META.unresolvedImageCount, 0);
  assert.ok(ROAR_CATALOG_META.verifiedImageCount >= 31);
  assert.ok(ROAR_CATALOG_META.galleryProductsCount >= 19);

  for (const p of ROAR_CATALOG_PRODUCTS) {
    assert.ok(p.imageUrl && p.imageUrl.startsWith('https://raw.githubusercontent.com/taminhnghia/ROAR-Coffee-V3/'), `Missing verified imageUrl on ${p.id}`);
    assert.ok(!['green_bean', 'roasted_beans', 'gift_voucher'].includes(p.sourceCategory || ''), `Excluded category leaked on ${p.id}`);
    assert.ok(p.blendSummaryVi && p.blendSummaryVi.length > 3, `Missing blendSummaryVi on ${p.id}`);
    for (const s of p.skus) {
      assert.ok(s.variantId && s.variantId.includes(s.skuCode), `Missing variantId on ${s.skuCode}`);
      assert.equal(s.skuCode.endsWith('-WB'), false, `Whole-bean SKU leaked: ${s.skuCode}`);
      assert.equal((s.label || '').toLowerCase().includes('whole bean'), false, `Whole-bean label leaked: ${s.label}`);
      assert.equal(s.costVnd, 0);
      assert.equal(s.costUnverified, true);
    }
  }

  const metaJson = JSON.stringify(ROAR_CATALOG_META);
  assert.equal(metaJson.includes('taminhnghia.com@gmail.com'), false);
});

test('syncEngine filterScopedCatalog excludes green_bean, roasted_beans, gift_voucher, and -WB variants', () => {
  const sample = [
    { id: 9001, slug: 'green', sku: 'GB-1', category: 'green_bean', name_vi: 'Green', name_en: 'Green', variants_json: '[{"sku":"GB-1","label":"1kg","priceVnd":100000}]' },
    { id: 9002, slug: 'beans', sku: 'RB-1', category: 'roasted_beans', name_vi: 'Beans', name_en: 'Beans', variants_json: '[{"sku":"RB-1","label":"250g","priceVnd":100000}]' },
    { id: 9003, slug: 'voucher', sku: 'GV-1', category: 'gift_voucher', name_vi: 'Voucher', name_en: 'Voucher', variants_json: '[{"sku":"GV-1","label":"500k","priceVnd":500000}]' },
    { id: 9004, slug: 'mixed', sku: 'MX-1', category: 'roasted', name_vi: 'Mixed', name_en: 'Mixed', variants_json: '[{"sku":"MX-1-WB","label":"250g Whole Bean","priceVnd":180000},{"sku":"MX-1-PHIN","label":"250g Phin Ground","priceVnd":180000}]' },
  ];
  const res = filterScopedCatalog(sample, DEFAULT_ROAR_SCOPE_RULE);
  assert.equal(res.included.length, 1);
  assert.equal(res.included[0].variants.length, 1);
  assert.equal(res.included[0].variants[0].sku, 'MX-1-PHIN');
  assert.equal(res.excludedProducts.length, 3);
  assert.equal(res.excludedVariants.length, 1);
});

test('syncEngine dryRun does not mutate and second run reports unchangedProducts=45', () => {
  const dry = runCatalogSync([], ROAR_CATALOG_PRODUCTS, { brandId: 'br-roar', dryRun: true });
  assert.equal(dry.insertedProducts, 45);
  assert.equal(dry.totalProductsAfter, 0);

  const run1 = runCatalogSync([], ROAR_CATALOG_PRODUCTS, { brandId: 'br-roar', dryRun: false });
  assert.equal(run1.insertedProducts, 45);
  assert.equal(run1.duplicateSkuWarnings.length, 0);

  const run2 = runCatalogSync(run1.products, ROAR_CATALOG_PRODUCTS, { brandId: 'br-roar', dryRun: false });
  assert.equal(run2.insertedProducts, 0);
  assert.equal(run2.updatedProducts, 0);
  assert.equal(run2.unchangedProducts, 45);
});

test('quoteCart preserves skuCode and variantId on returned lines', () => {
  const q = store.quoteCart([{ skuId: 'RC-RST-RHB-250G-PHIN', quantity: 1 }]);
  assert.equal(q.lines[0].skuCode, 'RC-RST-RHB-250G-PHIN');
  assert.equal(q.lines[0].variantId, '1:RC-RST-RHB-250G-PHIN');
});

test('Multi-brand catalog reconciles cleanly to 182 products and 256 SKUs with zero duplicates', () => {
  assert.equal(SEED_PRODUCTS.length, 182);
  const allSkus = SEED_PRODUCTS.flatMap((p) => p.skus);
  assert.equal(allSkus.length, 256);

  const productIds = new Set(SEED_PRODUCTS.map((p) => p.id));
  assert.equal(productIds.size, SEED_PRODUCTS.length, 'Duplicate product IDs detected');

  const skuIds = new Set(allSkus.map((s) => s.id));
  assert.equal(skuIds.size, allSkus.length, 'Duplicate SKU IDs detected');

  const skuCodes = new Set(allSkus.map((s) => s.skuCode));
  assert.equal(skuCodes.size, allSkus.length, 'Duplicate SKU codes detected');

  const demoProducts = SEED_PRODUCTS.filter((p) => p.isDemo !== false);
  assert.equal(demoProducts.length, 30);
});

test('PURE catalog preserves 27 products / 46 variants, Coming Soon items, B2B 1L, single Travel Kit Baby, and zero fake barcodes', () => {
  assert.equal(PURE_CATALOG_META.productCount, 27);
  assert.equal(PURE_CATALOG_META.skuCount, 46);
  assert.equal(PURE_CATALOG_META.comingSoonCount, 2);
  assert.equal(PURE_CATALOG_META.lines.industrialB2b, 3);
  assert.equal(PURE_CATALOG_META.lines.gifts, 3);
  assert.equal(PURE_CATALOG_META.discrepancyCount, 2);

  const travelKits = PURE_CATALOG_PRODUCTS.filter((p) => p.nameVi.toLowerCase().includes('travel kit'));
  assert.equal(travelKits.length, 1, 'Travel Kit Baby must not be duplicated');

  const comingSoonSkus = PURE_CATALOG_PRODUCTS.flatMap((p) => p.skus).filter((s) => s.availability === 'COMING_SOON');
  assert.equal(comingSoonSkus.length, 3, 'Expected 3 Coming Soon variants from p.39');

  for (const p of PURE_CATALOG_PRODUCTS) {
    assert.equal(p.isDemo, false);
    for (const s of p.skus) {
      assert.ok(s.skuCode.startsWith('PURE-INT-'), `Expected internal code on ${s.skuCode}`);
      assert.equal(s.isInternalCode, true);
      assert.equal(Boolean(s.barcode), false, `Fabricated barcode not allowed on PURE: ${s.skuCode}`);
      assert.equal(s.orderable, false);
      assert.equal(s.costVnd, 0);
      assert.equal(s.costUnverified, true);
    }
  }
});

test('ONLIN/KITTDY/YURI PDF reference keeps all 80 rows (77/2/1), REF-ONL-* codes, and exact g vs ml units', () => {
  assert.equal(ONLIN_CATALOG_META.totalCount, 80);
  assert.equal(ONLIN_CATALOG_META.brandCounts.onlin, 77);
  assert.equal(ONLIN_CATALOG_META.brandCounts.kittdy, 2);
  assert.equal(ONLIN_CATALOG_META.brandCounts.yuri, 1);
  assert.equal(ONLIN_CATALOG_META.pendingExcelBlocker, true);

  for (const p of ONLIN_CATALOG_PRODUCTS) {
    assert.equal(p.skuVerificationStatus, 'PDF_REF_PENDING_EXCEL_05072025');
    for (const s of p.skus) {
      assert.ok(s.skuCode.startsWith('REF-ONL-'), `Expected REF-ONL- prefix on ${s.skuCode}`);
      assert.equal(s.orderable, false);
      assert.equal(s.costVnd, 0);
      assert.equal(s.costUnverified, true);
    }
  }

  // Ensure 750g dishwash is stored as weightGrams=750, volumeMl=null (never confused with 750ml)
  const dish750 = ONLIN_CATALOG_PRODUCTS.find((p) => p.skus[0]?.sourcePdfCode === 'ONL-17');
  assert.ok(dish750, 'Missing ONL-17');
  assert.equal(dish750!.skus[0].weightGrams, 750);
  assert.equal(dish750!.skus[0].volumeMl, null);

  // Ensure 600ml mosquito spray is stored as volumeMl=600, weightGrams=0
  const kittdy600 = ONLIN_CATALOG_PRODUCTS.find((p) => p.skus[0]?.sourcePdfCode === 'ONL-76');
  assert.ok(kittdy600, 'Missing ONL-76');
  assert.equal(kittdy600!.skus[0].volumeMl, 600);
  assert.equal(kittdy600!.skus[0].weightGrams, 0);
});

test('quoteCart blocks PURE Coming Soon and ONLIN PDF-reference SKUs fail-closed', () => {
  const comingSoonSku = PURE_CATALOG_PRODUCTS.flatMap((p) => p.skus).find((s) => s.availability === 'COMING_SOON')!;
  const qPure = store.quoteCart([{ skuId: comingSoonSku.id, quantity: 1 }]);
  assert.equal(qPure.lines[0].inStock, false);
  assert.equal(qPure.lines[0].orderable, false);
  assert.ok(qPure.warnings.some((w) => w.includes('Coming Soon')));

  const qOnlin = store.quoteCart([{ skuId: 'REF-ONL-01', quantity: 1 }]);
  assert.equal(qOnlin.lines[0].inStock, false);
  assert.equal(qOnlin.lines[0].orderable, false);
  assert.equal(qOnlin.lines[0].unverifiedStock, true);
});

test('Public catalog metadata contains zero owner email leaks', () => {
  const combined = JSON.stringify({
    roar: ROAR_CATALOG_META,
    pure: PURE_CATALOG_META,
    onlin: ONLIN_CATALOG_META,
  });
  assert.equal(combined.includes('taminhnghia.com@gmail.com'), false);
});

console.log(`\nALL ${passed} NEXA BUSINESS-RULE TESTS PASSED.`);
