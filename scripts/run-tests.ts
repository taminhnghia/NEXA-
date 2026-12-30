import assert from 'node:assert/strict';
import { store } from '../server/store.ts';
import {
  consumePkceState,
  createPkceState,
  getAuthProviderStatuses,
  verifyZaloWebhookSignature,
} from '../server/authProviders.ts';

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

console.log(`\nALL ${passed} NEXA BUSINESS-RULE TESTS PASSED.`);
