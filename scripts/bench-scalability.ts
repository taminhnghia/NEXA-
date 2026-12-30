import { performance } from 'node:perf_hooks';
import { SEED_PRODUCTS } from '../src/shared/seed.ts';

// Honest synthetic scalability benchmark for V3.5 architecture validation.
// Measures single-process in-memory multi-tenant data model (NOT a claim of 1M live DB load).
const STORE_COUNT = 1000;
const LINKS_PER_STORE = 20;

const t0 = performance.now();
const hubById = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
const hubIds = SEED_PRODUCTS.filter((p) => p.isDemo === false).map((p) => p.id);

interface SyntheticLink {
  storeId: string;
  productId: string;
  visible: boolean;
  sortOrder: number;
}

const linksByStore = new Map<string, SyntheticLink[]>();
const storesByDistrict = new Map<string, string[]>();
const districts = ['Bình Thạnh', 'Thủ Đức', 'Quận 3', 'Gò Vấp', 'Phú Nhuận', 'Tân Bình', 'Quận 1', 'Quận 7', 'Bình Tân', 'Hóc Môn'];

let totalLinks = 0;
for (let i = 0; i < STORE_COUNT; i++) {
  const storeId = `bench-sh-${String(i).padStart(4, '0')}`;
  const district = districts[i % districts.length];
  const dList = storesByDistrict.get(district) || [];
  dList.push(storeId);
  storesByDistrict.set(district, dList);

  const storeLinks: SyntheticLink[] = [];
  for (let j = 0; j < LINKS_PER_STORE; j++) {
    const productId = hubIds[(i + j * 3) % hubIds.length];
    storeLinks.push({ storeId, productId, visible: true, sortOrder: j });
    totalLinks++;
  }
  linksByStore.set(storeId, storeLinks);
}
const seedMs = performance.now() - t0;

// Measure 500 storefront resolves (indexed lookup by storeId -> live Hub join)
const t1 = performance.now();
let resolvedItems = 0;
for (let k = 0; k < 500; k++) {
  const sid = `bench-sh-${String(k * 2).padStart(4, '0')}`;
  const links = linksByStore.get(sid) || [];
  for (const l of links) {
    if (l.visible && hubById.has(l.productId)) resolvedItems++;
  }
}
const resolveMs = performance.now() - t1;

// Measure paginated district search (page=1, limit=20)
const t2 = performance.now();
let districtHits = 0;
for (let k = 0; k < 200; k++) {
  const d = districts[k % districts.length];
  const page = (storesByDistrict.get(d) || []).slice(0, 20);
  districtHits += page.length;
}
const searchMs = performance.now() - t2;

const memMb = Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 10) / 10;

console.log(
  JSON.stringify(
    {
      scope: 'SYNTHETIC_IN_MEMORY_BENCHMARK_ONLY',
      storesSimulated: STORE_COUNT,
      masterHubProducts: SEED_PRODUCTS.length,
      totalStoreProductLinks: totalLinks,
      duplicationFactor: '1.0x (zero master product duplication)',
      seedBuildMs: Math.round(seedMs * 100) / 100,
      resolve500StoresMs: Math.round(resolveMs * 100) / 100,
      avgResolvePerStoreMs: Math.round((resolveMs / 500) * 1000) / 1000,
      resolvedItemsChecked: resolvedItems,
      districtSearch200QueriesMs: Math.round(searchMs * 100) / 100,
      districtHitsReturned: districtHits,
      processHeapUsedMb: memMb,
    },
    null,
    2,
  ),
);
