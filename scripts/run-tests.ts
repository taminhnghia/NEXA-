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
import fs from 'node:fs';
import path from 'node:path';
import { PURE_CATALOG_META, PURE_CATALOG_PRODUCTS } from '../src/shared/catalog/pureAdapter.ts';
import { ONLIN_CATALOG_META, ONLIN_CATALOG_PRODUCTS } from '../src/shared/catalog/onlinAdapter.ts';
import { DNF_CATALOG_META, DNF_CATALOG_PRODUCTS } from '../src/shared/catalog/dnfAdapter.ts';
import { SEED_BRANDS, SEED_COMBOS, SEED_PRODUCTS } from '../src/shared/seed.ts';
import { STORE_TEMPLATES, recommendEcosystemProductsForTemplate } from '../src/shared/storefrontTemplates.ts';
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

test('Multi-brand catalog reconciles cleanly to 198 products and 288 SKUs with zero duplicates', () => {
  assert.equal(SEED_PRODUCTS.length, 198);
  const allSkus = SEED_PRODUCTS.flatMap((p) => p.skus);
  assert.equal(allSkus.length, 288);

  const productIds = new Set(SEED_PRODUCTS.map((p) => p.id));
  assert.equal(productIds.size, SEED_PRODUCTS.length, 'Duplicate product IDs detected');

  const skuIds = new Set(allSkus.map((s) => s.id));
  assert.equal(skuIds.size, allSkus.length, 'Duplicate SKU IDs detected');

  const skuCodes = new Set(allSkus.map((s) => s.skuCode));
  assert.equal(skuCodes.size, allSkus.length, 'Duplicate SKU codes detected');

  const demoProducts = SEED_PRODUCTS.filter((p) => p.isDemo !== false);
  assert.equal(demoProducts.length, 30);
});

test('Official Owner brand hierarchy nests KITTDY and YURI strictly under ONLIN (4 top-level real brands)', () => {
  assert.equal(SEED_BRANDS.some((b) => b.id === 'br-kittdy'), false, 'Standalone br-kittdy must not exist');
  assert.equal(SEED_BRANDS.some((b) => b.id === 'br-yuri'), false, 'Standalone br-yuri must not exist');

  const onlinBrand = SEED_BRANDS.find((b) => b.id === 'br-onlin')!;
  assert.ok(onlinBrand, 'Missing br-onlin');
  const lineIds = new Set((onlinBrand.productLines || []).map((l) => l.id));
  assert.ok(lineIds.has('pl-onlin') && lineIds.has('pl-kittdy') && lineIds.has('pl-yuri'));

  assert.equal(ONLIN_CATALOG_META.lineCounts['pl-onlin'], 77);
  assert.equal(ONLIN_CATALOG_META.lineCounts['pl-kittdy'], 2);
  assert.equal(ONLIN_CATALOG_META.lineCounts['pl-yuri'], 1);

  for (const p of ONLIN_CATALOG_PRODUCTS) {
    assert.equal(p.brandId, 'br-onlin', `ONLIN row ${p.id} must have brandId=br-onlin`);
    assert.ok(['pl-onlin', 'pl-kittdy', 'pl-yuri'].includes(p.productLineId || ''));
  }

  for (const id of ['br-roar', 'br-onlin', 'br-pure', 'br-dnf']) {
    assert.ok(SEED_BRANDS.some((b) => b.id === id), `Missing top-level brand ${id}`);
  }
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

test('ONLIN PDF reference keeps all 80 rows (77/2/1), REF-ONL-* codes, and exact g vs ml units', () => {
  assert.equal(ONLIN_CATALOG_META.totalCount, 80);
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

  const dish750 = ONLIN_CATALOG_PRODUCTS.find((p) => p.skus[0]?.sourcePdfCode === 'ONL-17');
  assert.ok(dish750, 'Missing ONL-17');
  assert.equal(dish750!.skus[0].weightGrams, 750);
  assert.equal(dish750!.skus[0].volumeMl, null);

  const kittdy600 = ONLIN_CATALOG_PRODUCTS.find((p) => p.skus[0]?.sourcePdfCode === 'ONL-76');
  assert.ok(kittdy600, 'Missing ONL-76');
  assert.equal(kittdy600!.skus[0].volumeMl, 600);
  assert.equal(kittdy600!.skus[0].weightGrams, 0);
});

test('Dalat Natural Food (DNF) imports 16 domestic products / 32 variants with 16/16 local photos and excludes IQF/pet treats', () => {
  assert.equal(DNF_CATALOG_META.productCount, 16);
  assert.equal(DNF_CATALOG_META.skuCount, 32);
  assert.equal(DNF_CATALOG_META.groupCounts.crispyAndCookie, 9);
  assert.equal(DNF_CATALOG_META.groupCounts.chewyDried, 6);
  assert.equal(DNF_CATALOG_META.groupCounts.giftBox, 1);
  assert.equal(DNF_CATALOG_META.verifiedImageCount, 16);
  assert.equal(DNF_CATALOG_META.unresolvedImageCount, 0);

  for (const p of DNF_CATALOG_PRODUCTS) {
    assert.equal(p.brandId, 'br-dnf');
    assert.ok(!['1201', '1202', '1203'].includes(p.sourceProductCode || ''), `Unpriced pet treat leaked: ${p.id}`);
    assert.ok(p.imageUrl?.startsWith('/images/dnf/'), `Expected local image on ${p.id}`);
    const localPath = path.join(process.cwd(), 'public', p.imageUrl!.replace(/^\//, ''));
    assert.ok(fs.existsSync(localPath), `Missing local image file: ${localPath}`);
    assert.equal(p.passport.certifications.length, 0, `Company certs must NOT auto-attach to SKU ${p.id}`);
    for (const s of p.skus) {
      assert.equal(s.orderable, false);
      assert.equal(s.costVnd, 0);
      assert.equal(s.costUnverified, true);
    }
  }
});

test('4 draft multi-brand combos exist and NEVER mix food with household chemicals', () => {
  const draftIds = ['cmb-nexa-coffee-break', 'cmb-nexa-office-snack', 'cmb-nexa-natural-gift', 'cmb-nexa-family-snack'];
  for (const id of draftIds) {
    const combo = SEED_COMBOS.find((c) => c.id === id);
    assert.ok(combo, `Missing draft combo: ${id}`);
    assert.equal(combo!.status, 'DRAFT_INACTIVE');
    const prods = combo!.productIds.map((pid) => SEED_PRODUCTS.find((p) => p.id === pid)).filter(Boolean);
    const hasChem = prods.some((p) => p!.brandId === 'br-onlin');
    const hasFood = prods.some((p) => p!.brandId === 'br-dnf' || p!.brandId === 'br-roar');
    assert.equal(hasChem && hasFood, false, `Combo ${id} illegally mixes food and household chemicals`);
  }
});

test('PIM enrichment populates completeness score, SEO, shortDescription, and revision history for all 198 products', () => {
  for (const p of SEED_PRODUCTS) {
    assert.ok(p.shortDescription && p.shortDescription.length > 10, `Missing shortDescription on ${p.id}`);
    assert.ok(p.seoTitle && p.seoTitle.length > 5, `Missing seoTitle on ${p.id}`);
    assert.ok(typeof p.contentCompletenessScore === 'number' && p.contentCompletenessScore >= 0 && p.contentCompletenessScore <= 100);
    assert.ok((p.contentRevisionHistory?.length || 0) >= 1, `Missing revision history on ${p.id}`);
  }
});

test('AI Product Knowledge handles KITTDY and DNF budget queries without claiming DEMO stock for real items', () => {
  const kittdy = store.queryAssistant('xịt muỗi kittdy');
  assert.ok(kittdy.suggestions.some((s) => s.href === '/shop/kittdy' || s.title.toLowerCase().includes('kittdy')));
  const kittdyProd = kittdy.suggestions.find((s) => s.kind === 'product');
  if (kittdyProd) assert.equal(kittdyProd.reason.includes('Tồn kho DEMO'), false);

  const dnfBudget = store.queryAssistant('chuối sấy dalat dưới 60k');
  assert.ok(dnfBudget.suggestions.some((s) => s.kind === 'product' && s.title.toLowerCase().includes('chuối')));
});

test('V3.3 Zero-Cost Storefront Hub defines 10 templates, idempotent linking, food safety, and locked policies', () => {
  assert.equal(STORE_TEMPLATES.length, 10);
  const foodRecs = recommendEcosystemProductsForTemplate('food_store', SEED_PRODUCTS, 20);
  assert.equal(foodRecs.some((p) => p.brandId === 'br-onlin'), false, 'food_store must not recommend ONLIN chemicals');

  const demoShop = store.state.shops[0];
  const beforeCount = store.state.storeProducts.filter((sp) => sp.storeId === demoShop.id).length;
  store.linkEcosystemProduct(demoShop.id, 'dnf-1016');
  const afterFirst = store.state.storeProducts.filter((sp) => sp.storeId === demoShop.id).length;
  store.linkEcosystemProduct(demoShop.id, 'dnf-1016');
  const afterSecond = store.state.storeProducts.filter((sp) => sp.storeId === demoShop.id).length;
  assert.equal(afterFirst, afterSecond, 'linkEcosystemProduct must be idempotent');
  assert.ok(afterFirst >= beforeCount);

  for (const pol of store.state.storePolicies) {
    assert.equal(pol.status, 'LOCKED_PENDING_APPROVAL');
    assert.equal(pol.activeRatePct, null);
  }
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
    dnf: DNF_CATALOG_META,
  });
  assert.equal(combined.includes('taminhnghia.com@gmail.com'), false);
});

test('V3.4 PO draft + receive reconciles ONLY target store STORE_OWNED bucket and never sends to real supplier', () => {
  store.resetDemo();
  const shopA = store.state.shops.find((s) => s.id === 'sh-03')!;
  const shopB = store.state.shops.find((s) => s.id === 'sh-02')!;
  const ownerA = store.state.users.find((u) => u.id === shopA.ownerUserId)!;
  const retailOrdersBefore = store.state.orders.length;

  const created = store.createPurchaseOrderDraft(shopA, ownerA, {
    supplierId: 'sup-dnf',
    status: 'QUOTE_REQUESTED',
    note: 'Kiểm thử PO V3.4',
    items: [{ skuId: 'DNF-1016-GOI-100G', orderUnit: 'unit', orderedQty: 12 }],
  });
  assert.equal(created.ok, true);
  const po = created.purchaseOrder!;
  assert.equal(po.orderType, 'PURCHASE_ORDER_WHOLESALE');
  assert.equal(po.sentToRealSupplier, false);
  assert.equal(po.lines[0].wholesaleUnitPriceVnd, null);
  assert.equal(store.state.orders.length, retailOrdersBefore, 'PO must NOT mix into retail orders');

  const received = store.receivePurchaseOrder(shopA, po.id, ownerA, [
    { lineId: po.lines[0].id, receivedQty: 10, defectiveQty: 2, lotCode: 'LOT-TEST-01', expiryDate: '2027-06' },
  ]);
  assert.equal(received.ok, true);
  assert.equal(received.purchaseOrder!.status, 'PARTIALLY_RECEIVED');

  const invA = store.getStoreInventoryView(shopA);
  const invB = store.getStoreInventoryView(shopB);
  const bucketA = invA.storeOwned.find((b) => b.variantId === 'DNF-1016-GOI-100G');
  assert.ok(bucketA);
  assert.equal(bucketA!.storeOnHandQty, 8, 'Good qty must equal received(10) - defective(2)');
  assert.equal(bucketA!.defectiveQty, 2);
  assert.equal(invB.storeOwned.length, 0, 'Store B must NOT receive Store A PO inventory');
});

test('V3.4 Margin & breakeven engine computes exact integer VND without inventing rates', () => {
  const res = store.calculateStoreMargin({
    sellingPriceVnd: 100000,
    unitCostVnd: 65000,
    quantity: 10,
    shippingCostVnd: 50000,
    handlingFeeVnd: 0,
    commissionPct: 5,
    fixedCostVnd: 250000,
  });
  assert.equal(res.mode, 'PROJECTED_ESTIMATE_ONLY');
  assert.equal(res.revenueVnd, 1000000);
  assert.equal(res.cogsVnd, 650000);
  assert.equal(res.commissionVnd, 50000);
  assert.equal(res.grossProfitVnd, 350000);
  assert.equal(res.netAfterCostsVnd, 0);
  assert.equal(res.contributionPerUnitVnd, 25000);
  assert.equal(res.breakEvenUnits, 10);
});

test('V3.4/V3.5 Multi-tenant isolation, live Hub inheritance, and locked responsibility matrix', () => {
  store.resetDemo();
  const shopA = store.state.shops.find((s) => s.id === 'sh-03')!;
  const shopB = store.state.shops.find((s) => s.id === 'sh-02')!;
  const ownerA = store.state.users.find((u) => u.id === shopA.ownerUserId)!;
  const ownerB = store.state.users.find((u) => u.id === shopB.ownerUserId)!;

  assert.equal(store.isStoreOwnerOrMember(shopA, ownerA), true);
  assert.equal(store.isStoreOwnerOrMember(shopA, ownerB), false, 'Owner B must be blocked from Store A');
  assert.equal(store.isStoreOwnerOrMember(shopB, ownerA), false, 'Owner A must be blocked from Store B');

  const masterCountBefore = store.state.products.length;
  store.linkEcosystemProduct(shopA.id, 'roar-1', { isFeatured: true, sortOrder: 0 });
  store.linkEcosystemProduct(shopB.id, 'roar-1', { isFeatured: false, sortOrder: 3 });
  assert.equal(store.state.products.length, masterCountBefore, 'Shared Hub product must never duplicate');

  // Mutate Hub master name -> both stores live-inherit without losing store settings
  const masterRoar = store.state.products.find((p) => p.id === 'roar-1')!;
  const origName = masterRoar.nameVi;
  masterRoar.nameVi = `${origName} [SYNC-TEST]`;
  const catA = store.resolveStorefrontCatalog(shopA, true).find((i) => i.productId === 'roar-1')!;
  const catB = store.resolveStorefrontCatalog(shopB, true).find((i) => i.productId === 'roar-1')!;
  assert.equal(catA.nameVi, masterRoar.nameVi);
  assert.equal(catB.nameVi, masterRoar.nameVi);
  assert.equal(catA.isFeatured, true);
  assert.equal(catB.isFeatured, false);
  masterRoar.nameVi = origName;

  for (const m of store.state.businessModeResponsibilities) {
    assert.equal(m.approvalStatus, 'LOCKED_PENDING_OWNER_APPROVAL');
  }
  const biz = store.queryBusinessAssistant(shopA, 'gợi ý nhập hàng và combo');
  assert.equal(biz.autoExecuted, false);
  assert.ok(biz.insights.length >= 2);
});

test('V3.6 Lifetime Affiliate locks account-level F1 direct only, blocks overwrite/self, and keeps F2/Coin/payout disabled', () => {
  store.resetDemo();
  const userA = store.state.users.find((u) => u.id === 'usr-customer-a')!;
  const userB = store.state.users.find((u) => u.id === 'usr-customer-b')!;
  userB.consents.referralAttribution = true;

  // userB is already attributed to userA -> must NEVER auto-overwrite!
  const overwrite = store.attributeReferral(userB.id, userA.referralCode, { channel: 'store_qr' });
  assert.equal(overwrite.ok, false);
  assert.ok(overwrite.error?.includes('không tự ghi đè'));

  // Self-referral blocked
  userA.consents.referralAttribution = true;
  const selfRef = store.attributeReferral(userA.id, userA.referralCode);
  assert.equal(selfRef.ok, false);

  // Repeat purchases without cookies/links still credit direct F1 using account-level edge
  const c1 = store.recordDirectF1CommissionDraft({
    orderId: 'ord-v36-1',
    orderCode: 'NX-V36-001',
    buyerUserId: userB.id,
    sellingStoreId: 'sh-02',
    eligibleNetSalesVnd: 1000000,
    ruleId: 'cr-f1-5',
  });
  assert.equal(c1.ok, true);
  assert.equal(c1.entry!.tier, 'F1_DIRECT');
  assert.equal(c1.entry!.commissionVnd, 50000);
  assert.equal(c1.entry!.status, 'PENDING');

  // Duplicate webhook / replay is idempotent (no double commission)
  const c1Dup = store.recordDirectF1CommissionDraft({
    orderId: 'ord-v36-1',
    orderCode: 'NX-V36-001',
    buyerUserId: userB.id,
    sellingStoreId: 'sh-02',
    eligibleNetSalesVnd: 1000000,
    ruleId: 'cr-f1-5',
  });
  assert.equal(c1Dup.replayed, true);

  // Repeat purchase through a different store still credits lifetime F1 referrer
  const c2 = store.recordDirectF1CommissionDraft({
    orderId: 'ord-v36-2',
    orderCode: 'NX-V36-002',
    buyerUserId: userB.id,
    sellingStoreId: 'sh-01',
    eligibleNetSalesVnd: 500000,
    ruleId: 'cr-f1-8',
  });
  assert.equal(c2.ok, true);
  assert.equal(c2.entry!.commissionVnd, 40000);

  // Partial refund reversal appends DEBIT_REVERSAL without mutating original entry
  const rev = store.reverseCommissionEntry('ord-v36-1', 400000, 'Khách trả 40% đơn', userA);
  assert.equal(rev.ok, true);
  assert.equal(rev.reversal!.commissionVnd, 20000);
  assert.equal(store.state.commissionLedger.find((x) => x.id === c1.entry!.id)!.commissionVnd, 50000);

  const dash = store.getAffiliateDashboard(userA.id);
  assert.equal(dash.disabledGates.f2Enabled, false);
  assert.equal(dash.disabledGates.multiLevelEnabled, false);
  assert.equal(dash.disabledGates.payoutEnabled, false);
  assert.equal(dash.disabledGates.nexaCoinEnabled, false);
  assert.equal(dash.disabledGates.pointCashOutEnabled, false);
  assert.equal(dash.summary.realPayoutVnd, 0);
  assert.equal(dash.summary.repeatPurchaseRatePctDemo, 100);
});

test('V3.6 Reward Final Membership Draft & Reward Budget Engine enforce exact math and negative-budget block', () => {
  const tiers = store.state.membershipTiersDraft;
  assert.equal(tiers.length, 6);
  assert.deepEqual(
    tiers.map((t) => [t.thresholdVnd, t.benefitPct]),
    [
      [0, 0],
      [2000000, 2],
      [5000000, 3],
      [15000000, 5],
      [30000000, 8],
      [60000000, 12],
    ],
  );
  assert.ok(tiers.every((t) => t.status === 'DRAFT_PENDING_APPROVAL'));

  const okBudget = store.calculateRewardBudget({
    netEligibleSalesVnd: 1000000,
    cogsVnd: 600000,
    operatingCostVnd: 100000,
    storeBenefitVnd: 50000,
    membershipRatePct: 5,
    directAffiliateRatePct: 8,
    promotionVnd: 20000,
  });
  assert.equal(okBudget.membershipRewardVnd, 50000);
  assert.equal(okBudget.directAffiliateVnd, 80000);
  assert.equal(okBudget.remainingContributionMarginVnd, 100000);
  assert.equal(okBudget.negativeBudgetBlocked, false);
  assert.ok(okBudget.conflicts.some((c) => c.includes('Promotion + Affiliate')));

  const negBudget = store.calculateRewardBudget({
    netEligibleSalesVnd: 1000000,
    cogsVnd: 800000,
    operatingCostVnd: 150000,
    storeBenefitVnd: 50000,
    membershipRatePct: 8,
    directAffiliateRatePct: 12,
    promotionVnd: 0,
  });
  assert.equal(negBudget.negativeBudgetBlocked, true);
  assert.equal(negBudget.remainingContributionMarginVnd, -200000);
});

test('V3.7 Universal Store supports online PERSONAL_STORE/CREATOR_STORE collections referencing Shared Hub without duplication', () => {
  store.resetDemo();
  const ownerA = store.state.users.find((u) => u.id === 'usr-customer-a')!;
  const ownerB = store.state.users.find((u) => u.id === 'usr-customer-b')!;
  const shopA = store.state.shops.find((s) => s.id === 'sh-03')!;

  // Assign CREATOR_STORE without physical storefront requirement
  shopA.universalStoreType = 'CREATOR_STORE';
  const hubCountBefore = store.state.products.length;

  const saved = store.upsertCreatorCollection(shopA, ownerA, {
    title: 'Góc cà phê sáng ROAR',
    description: 'Bộ sưu tập tham chiếu trực tiếp Product Hub',
    productIds: ['roar-1', 'dnf-1016', 'non-existent-id'],
  });
  assert.equal(saved.ok, true);
  if (saved.ok) {
    assert.deepEqual(saved.collection.productIds, ['roar-1', 'dnf-1016']);
    assert.ok(saved.collection.disclosureText && saved.collection.disclosureText.length > 10);
  }
  assert.equal(store.state.products.length, hubCountBefore, 'Creator collection must NOT duplicate Hub products');

  // Cross-store collection write blocked
  const blocked = store.upsertCreatorCollection(shopA, ownerB, {
    title: 'Injected',
    description: 'Should fail',
    productIds: ['roar-1'],
  });
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.equal(blocked.error, 'FORBIDDEN');
});

test('V3.7 Legacy Rights Engine enforces 9-state draft workflow, DISPUTED lock, fail-closed transfer block, and zero PII/password fields', () => {
  store.resetDemo();
  const ownerA = store.state.users.find((u) => u.id === 'usr-customer-a')!;
  const claimantB = store.state.users.find((u) => u.id === 'usr-customer-b')!;
  const reviewer = store.state.users.find((u) => u.roles.includes('superadmin') || u.roles.includes('admin'))!;

  // Missing legal notice rejected
  const noConsent = store.nominateLegacyBeneficiary(ownerA, {
    fullName: 'Nguyen Van B',
    relationship: 'Em trai',
    contactValue: '0901234567',
    legalNoticeAccepted: false,
  });
  assert.equal(noConsent.ok, false);

  // Nomination stays BENEFICIARY_NOMINATED and does NOT confer legal inheritance
  const nom = store.nominateLegacyBeneficiary(ownerA, {
    fullName: 'Nguyen Van B',
    relationship: 'Em trai',
    contactValue: '0901234567',
    legalNoticeAccepted: true,
  });
  assert.equal(nom.ok, true);
  if (nom.ok) {
    assert.equal(nom.profile.status, 'BENEFICIARY_NOMINATED');
    assert.equal(nom.profile.nomination?.confersLegalInheritance, false);
    assert.equal(nom.profile.legalStatus, 'DRAFT_DISABLED');
    const serialized = JSON.stringify(nom.profile).toLowerCase();
    assert.equal(serialized.includes('password'), false);
    assert.equal(serialized.includes('0901234567'), false, 'Raw contact must be masked');
  }

  // Submit disputed claim & block duplicate active claim
  const claim = store.submitLegacyClaim(claimantB, {
    ownerUserId: ownerA.id,
    relationship: 'Em trai',
    documentSummary: 'Bản sao giấy tờ chờ công chứng',
    disputed: true,
    disputeReason: 'Có bên thứ hai phản đối',
  });
  assert.equal(claim.ok, true);
  if (!claim.ok) return;
  assert.equal(claim.claim.status, 'DISPUTED');
  assert.equal(claim.claim.transferred, false);
  assert.equal(claim.claim.autoApprovedByAI, false);

  const dup = store.submitLegacyClaim(claimantB, {
    ownerUserId: ownerA.id,
    relationship: 'Em trai',
    documentSummary: 'Gửi lặp hồ sơ',
  });
  assert.equal(dup.ok, false);

  // Self-review blocked
  const selfRev = store.reviewLegacyClaim(claimantB, claim.claim.id, { decision: 'UNDER_REVIEW' });
  assert.equal(selfRev.ok, false);

  // DISPUTED blocks APPROVED
  const approveDisputed = store.reviewLegacyClaim(reviewer, claim.claim.id, { decision: 'APPROVED' });
  assert.equal(approveDisputed.ok, false);
  if (!approveDisputed.ok) assert.equal(approveDisputed.code, 'LEGACY_DISPUTED_LOCKED');

  // TRANSFER_COMPLETED strictly blocked fail-closed
  const tryTransfer = store.reviewLegacyClaim(reviewer, claim.claim.id, { decision: 'TRANSFER_COMPLETED' });
  assert.equal(tryTransfer.ok, false);
  if (!tryTransfer.ok) assert.equal(tryTransfer.code, 'LEGACY_TRANSFER_DISABLED');

  // All disabled gates remain false
  const dash = store.getAffiliateDashboard(ownerA.id);
  assert.equal(dash.disabledGates.legacyTransferEnabled, false);
  assert.equal(dash.disabledGates.f2Enabled, false);
  assert.equal(dash.disabledGates.multiLevelEnabled, false);
  assert.equal(dash.disabledGates.nexaCoinEnabled, false);
  assert.equal(dash.disabledGates.payoutEnabled, false);
  assert.equal(dash.disabledGates.pointCashOutEnabled, false);
});

test('V3.7 Revenue & Reward separation prevents duplicate commission / negative margin across store, membership, and direct affiliate', () => {
  const budget = store.calculateRewardBudget({
    netEligibleSalesVnd: 1000000,
    cogsVnd: 650000,
    operatingCostVnd: 100000,
    storeBenefitVnd: 60000,
    membershipRatePct: 3,
    directAffiliateRatePct: 6,
    promotionVnd: 10000,
  });
  assert.equal(budget.storeBenefitVnd, 60000);
  assert.equal(budget.membershipRewardVnd, 30000);
  assert.equal(budget.directAffiliateVnd, 60000);
  assert.equal(budget.totalProgramCostVnd, 160000);
  assert.equal(budget.remainingContributionMarginVnd, 90000);
  assert.equal(budget.negativeBudgetBlocked, false);
});

test('V3.9 Real Product Master verifies all 80 ONL-01..ONL-80 SKUs with zero duplicates and separated historical VAT prices', () => {
  assert.equal(ONLIN_CATALOG_PRODUCTS.length, 80);
  const pdfCodes = new Set(ONLIN_CATALOG_PRODUCTS.map((p) => p.skus[0]?.sourcePdfCode));
  assert.equal(pdfCodes.size, 80, 'Duplicate PDF codes in ONLIN catalog');
  for (let i = 1; i <= 80; i++) {
    const expected = `ONL-${String(i).padStart(2, '0')}`;
    assert.ok(pdfCodes.has(expected), `Missing ${expected}`);
  }
  for (const p of ONLIN_CATALOG_PRODUCTS) {
    const sku = p.skus[0];
    assert.equal(sku.historicalQuoteRef, '019/BBG-HP-ONLIN/2025');
    assert.equal(sku.historicalPriceVnd, sku.priceVnd);
    assert.equal(sku.currentCommercialPriceVnd, null, `Historical price must NOT auto-activate on ${sku.skuCode}`);
  }
});

test('V3.9 Legal Entity separates ROAR Coffee & ONLIN under single AG Invest JSC with zero fake tax codes', () => {
  const ag = store.state.legalEntities.find((e) => e.id === 'le-ag-invest')!;
  assert.ok(ag, 'Missing le-ag-invest');
  assert.equal(ag.legalName, 'Công ty Cổ phần Đầu tư AG');
  assert.ok(ag.brandIds.includes('br-roar') && ag.brandIds.includes('br-onlin'));
  assert.equal(store.state.legalEntities.filter((e) => e.legalName === 'Công ty Cổ phần Đầu tư AG').length, 1);

  for (const le of store.state.legalEntities) {
    assert.equal(le.taxCode, null, `Fake tax code not allowed on ${le.id}`);
  }
  const roarBrand = store.state.brands.find((b) => b.id === 'br-roar')!;
  const roarSup = store.state.suppliers.find((s) => s.id === 'sup-roar-official')!;
  assert.equal(roarBrand.legalEntityId, 'le-ag-invest');
  assert.equal(roarSup.legalEntityId, 'le-ag-invest');
});

test('V3.8/V3.9 NEXA One ID supports multi-role without forcing affiliate, and strictly separates F1 vs F2 data relationships', () => {
  store.resetDemo();
  const userA = store.state.users.find((u) => u.id === 'usr-customer-a')!;
  const userB = store.state.users.find((u) => u.id === 'usr-customer-b')!;
  const userC = store.state.users.find((u) => u.id === 'usr-guest-c' || (u.id !== userA.id && u.id !== userB.id && u.roles.includes('customer')))!;

  // Buyer without affiliate still has BUYER capability cleanly
  const capA = store.getOneIdCapabilities(userA);
  assert.ok(capA.capabilities.includes('BUYER'));
  assert.equal(capA.requiresAffiliateForBuying, false);
  assert.equal(capA.hasDuplicateAccounts, false);

  // Add F2 edge: userC -> userB -> userA
  userC.consents.referralAttribution = true;
  store.state.referralEdges.push({
    childUserId: userC.id,
    parentUserId: userB.id,
    channel: 'store_qr',
    consentAccepted: true,
    lockedAtAccountLevel: true,
    createdAt: new Date().toISOString(),
  });

  const relA = store.getAttributionRelationships(userA.id);
  assert.ok(relA.f1DirectEdges.some((e) => e.childUserId === userB.id));
  const f2Edge = relA.f2DataOnlyEdges.find((e) => e.childUserId === userC.id);
  assert.ok(f2Edge, 'F2 should be preserved as data relationship');
  assert.equal(f2Edge!.f2CommercialEligible, false);
  assert.equal(f2Edge!.f2CommissionVnd, 0);
  assert.equal(relA.f2CommercialEnabled, false);
  assert.equal(store.state.flags.f2CommercialEnabled, false);
  assert.equal(store.state.flags.legacyTransferEnabled, false);
});

test('V3.8/V3.9 Per-SKU Reward Budget rejects cancelled/fake orders and guards minimum contribution margin', () => {
  const cancelled = store.calculateSkuRewardBudget({
    skuId: 'REF-ONL-01',
    orderStatus: 'CANCELLED',
    cogsVnd: 110000,
    commercialDiscountVnd: 5000,
    storeBenefitVnd: 10000,
    referralCommissionVnd: 10000,
    customerPointsVnd: 5000,
    promotionVnd: 5000,
    operatingCostVnd: 15000,
  });
  assert.equal(cancelled.eligible, false);
  assert.equal(cancelled.totalAllocatedBudgetVnd, 0);
  assert.equal(cancelled.f2CommercialCommissionVnd, 0);

  const fakeFlag = store.calculateSkuRewardBudget({
    skuId: 'REF-ONL-01',
    orderStatus: 'FAKE_FLAGGED',
    cogsVnd: 110000,
    commercialDiscountVnd: 0,
    storeBenefitVnd: 10000,
    referralCommissionVnd: 10000,
    customerPointsVnd: 0,
    promotionVnd: 0,
    operatingCostVnd: 15000,
  });
  assert.equal(fakeFlag.eligible, false);

  const ok = store.calculateSkuRewardBudget({
    skuId: 'REF-ONL-01',
    sellingPriceVnd: 195000,
    cogsVnd: 115000,
    commercialDiscountVnd: 10000,
    storeBenefitVnd: 15000,
    referralCommissionVnd: 10000,
    customerPointsVnd: 5000,
    promotionVnd: 5000,
    operatingCostVnd: 15000,
    minContributionMarginPct: 5,
  });
  assert.equal(ok.eligible, true);
  assert.equal(ok.contributionMarginVnd, 20000);
  assert.equal(ok.minMarginViolated, false);
  assert.equal(ok.f2CommercialEnabled, false);
});

test('V3.9 Wallet Audit stays strictly non-e-wallet and Owner publication gate blocks real products missing thumbnails', () => {
  store.resetDemo();
  const userA = store.state.users.find((u) => u.id === 'usr-customer-a')!;
  const wallet = store.getWalletAuditSummary(userA.id);
  assert.equal(wallet.isEWallet, false);
  assert.equal(wallet.isPaymentInstrument, false);
  assert.equal(wallet.tokenIssued, 0);
  assert.equal(wallet.coinIssued, 0);
  assert.equal(wallet.legacyTransferEnabled, false);

  const admin = store.state.users.find((u) => u.roles.includes('superadmin') || u.roles.includes('admin'))!;
  // ONL-01 has no verified real thumbnail yet -> MUST block publication
  const blockedPub = store.approveProductPublication(admin, 'onlin-ref-onl-01', 'APPROVE');
  assert.equal(blockedPub.ok, false);
  if (!blockedPub.ok) assert.equal(blockedPub.code, 'THUMBNAIL_REQUIRED_BEFORE_PUBLISH');

  // DNF-1016 has verified local image -> APPROVE allowed
  const okPub = store.approveProductPublication(admin, 'dnf-1016', 'APPROVE');
  assert.equal(okPub.ok, true);
});

console.log(`\nALL ${passed} NEXA BUSINESS-RULE TESTS PASSED.`);
