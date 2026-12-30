import assert from 'node:assert/strict';
import { store } from '../server/store.ts';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test('Feature flags default to fail-closed FALSE for commercial/token/payments', () => {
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

console.log(`\nALL ${passed} NEXA BUSINESS-RULE TESTS PASSED.`);
