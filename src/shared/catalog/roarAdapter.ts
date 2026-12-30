import roarRaw from './roar-catalog.json' with { type: 'json' };
import type { Product, ProductSKU, RoarCatalogGroup } from '../types.ts';

interface RoarRawVariant {
  skuCode: string;
  barcode: string;
  labelVi: string;
  labelEn: string | null;
  weightGrams: number;
  referencePriceVnd: number;
  packCount: number | null;
  sourceImageKey: string | null;
  packagingNoteVi: string | null;
  packagingNoteEn: string | null;
  availability: 'UNVERIFIED' | 'IN_STOCK' | 'OUT_OF_STOCK';
  orderable: boolean;
}

interface RoarRawProduct {
  id: string;
  sourceProductId: number;
  sourceSlug: string;
  sourceProductCode: string;
  group: RoarCatalogGroup;
  nameVi: string;
  nameEn: string;
  subtitleVi: string;
  subtitleEn: string;
  sourceDescriptionVi: string;
  sourceDescriptionEn: string;
  originFromSource: string | null;
  sourceImageKey: string | null;
  variants: RoarRawVariant[];
}

interface RoarRawCatalog {
  schemaVersion: number;
  catalogId: string;
  source: {
    repository: string;
    commit: string;
    path: string;
    exportedAt: string;
    shopUrl: string;
    verification: string;
    liveWebsiteVerified: boolean;
  };
  brand: {
    id: string;
    name: string;
    slug: string;
  };
  publication: {
    catalogStatus: string;
    priceStatus: string;
    availabilityStatus: string;
    allowOrders: boolean;
    commercialActivated: boolean;
    realPaymentsEnabled: boolean;
    assetStatus: string;
    claimStatus: string;
  };
  exclusions: {
    categories: string[];
    otherProducts: number[];
    variants: string[];
    notes: string[];
  };
  products: RoarRawProduct[];
}

const RAW_ROAR = roarRaw as RoarRawCatalog;

export const ROAR_SOURCE_COMMIT = RAW_ROAR.source.commit;
export const ROAR_PR2_COMMIT = '381550f1c622a03d63ca2e8a0cd03e14960ba753';
export const ROAR_RAW_BASE_URL = `https://raw.githubusercontent.com/${RAW_ROAR.source.repository}/${RAW_ROAR.source.commit}/public`;

// Only these 5 source paths are confirmed HTTP 200 on the pinned source commit.
// The other 24 symbolic keys require official packaging assets before display.
const VERIFIED_IMAGE_PATHS = new Set<string>([
  '/assets/roasted-ground/robusta-house-blend.jpg',
  '/assets/roasted-ground/arabica-selection.jpg',
  '/assets/roasted-ground/roar-dam-bold.jpg',
  '/assets/roasted-ground/roar-phin-heritage.jpg',
  '/assets/roasted-ground/roar-espresso.jpg',
]);

export function resolveRoarImageUrl(sourceImageKey?: string | null): string | undefined {
  if (!sourceImageKey) return undefined;
  if (VERIFIED_IMAGE_PATHS.has(sourceImageKey)) {
    return `${ROAR_RAW_BASE_URL}${sourceImageKey}`;
  }
  return undefined;
}

const GROUP_META: Record<
  RoarCatalogGroup,
  { categorySlug: string; glyphType: Product['glyphType']; accentColor: string; labelVi: string; labelEn: string }
> = {
  'ground-coffee': {
    categorySlug: 'ca-phe-do-uong',
    glyphType: 'coffee',
    accentColor: '#5C341D',
    labelVi: 'Rang xay',
    labelEn: 'Ground Coffee',
  },
  'instant-coffee': {
    categorySlug: 'ca-phe-do-uong',
    glyphType: 'coffee',
    accentColor: '#7C4A27',
    labelVi: 'Hòa tan',
    labelEn: 'Instant Coffee',
  },
  'drip-bag': {
    categorySlug: 'ca-phe-do-uong',
    glyphType: 'coffee',
    accentColor: '#3D2518',
    labelVi: 'Phin giấy',
    labelEn: 'Drip Bag',
  },
  nuts: {
    categorySlug: 'hat-dinh-duong',
    glyphType: 'ocop',
    accentColor: '#92400E',
    labelVi: 'Hạt & chế phẩm',
    labelEn: 'Nuts & Snacks',
  },
  pepper: {
    categorySlug: 'gia-vi-duong',
    glyphType: 'sugar',
    accentColor: '#3F3F46',
    labelVi: 'Tiêu',
    labelEn: 'Pepper',
  },
};

export const ROAR_GROUP_META = GROUP_META;

export const ROAR_CATALOG_PRODUCTS: Product[] = RAW_ROAR.products.map((p) => {
  const meta = GROUP_META[p.group];
  const resolvedProductImage = resolveRoarImageUrl(p.sourceImageKey);

  const skus: ProductSKU[] = p.variants.map((v) => {
    const unitQtyKg = v.weightGrams > 0 ? Math.round((v.weightGrams / 1000) * 10000) / 10000 : 1;
    const resolvedVariantImage = resolveRoarImageUrl(v.sourceImageKey) || resolvedProductImage;
    return {
      id: v.skuCode,
      skuCode: v.skuCode,
      productId: p.id,
      label: v.labelVi,
      priceVnd: v.referencePriceVnd,
      referencePriceVnd: v.referencePriceVnd,
      unitType: 'kg',
      unitQuantity: unitQtyKg,
      stockQty: 0,
      reservedQty: 0,
      weightGrams: v.weightGrams,
      // Never fabricate costVnd or inventory for real catalog snapshots
      costVnd: 0,
      costUnverified: true,
      barcode: v.barcode,
      packCount: v.packCount,
      availability: v.availability,
      orderable: false,
      sourceImageKey: v.sourceImageKey || undefined,
      imageUrl: resolvedVariantImage,
      packagingNoteVi: v.packagingNoteVi,
      packagingNoteEn: v.packagingNoteEn,
    };
  });

  const origin = p.originFromSource?.trim() || 'Chờ xác nhận vùng nguyên liệu từ hồ sơ ROAR';

  return {
    id: p.id,
    slug: `roar-${p.sourceSlug}`,
    nameVi: p.nameVi,
    nameEn: p.nameEn,
    categorySlug: meta.categorySlug,
    brandId: RAW_ROAR.brand.id,
    supplierId: 'sup-roar-official',
    specSummary: p.subtitleVi || `${meta.labelVi} · Mã ${p.sourceProductCode}`,
    descriptionVi: p.sourceDescriptionVi,
    descriptionEn: p.sourceDescriptionEn,
    benefits: [
      'Giá tham khảo lấy nguyên trạng từ snapshot ROAR Coffee chính thức',
      'Hiển thị mã vạch (barcode) và quy đổi đơn giá theo 100g / 1kg',
      'Chưa mở đặt hàng cho đến khi xác nhận tồn kho và giá vốn thực tế',
    ],
    ingredients: 'Đang chờ xác nhận nhãn bao bì và bảng thành phần chính thức từ ROAR Coffee.',
    accentColor: meta.accentColor,
    glyphType: meta.glyphType,
    isFeatured: p.id === 'roar-1' || p.id === 'roar-2' || p.id === 'roar-4',
    isDemo: false,
    sourceProductCode: p.sourceProductCode,
    sourceSlug: p.sourceSlug,
    catalogGroup: p.group,
    priceStatus: RAW_ROAR.publication.priceStatus,
    availabilityStatus: RAW_ROAR.publication.availabilityStatus,
    sourceImageKey: p.sourceImageKey || undefined,
    imageUrl: resolvedProductImage,
    sourceRepo: `${RAW_ROAR.source.repository}@${RAW_ROAR.source.commit.slice(0, 8)}`,
    sourceUpdatedAt: RAW_ROAR.source.exportedAt,
    skus,
    passport: {
      verificationStatus: 'supplied_unverified',
      originRegion: origin,
      lotCode: 'Chờ đồng bộ lô hàng thực tế',
      shelfLife: 'Theo bao bì sản xuất chính thức',
      storageGuide: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
      usageGuide: 'Theo hướng dẫn trên bao bì chính thức của ROAR Coffee.',
      certifications: [],
      returnPolicy: 'Áp dụng chính sách đổi trả sau khi hoàn tất xác nhận tồn kho & kích hoạt bán hàng.',
      lastUpdatedAt: RAW_ROAR.source.exportedAt,
      revision: 1,
    },
  };
});

export const ROAR_GROUP_COUNTS: Record<RoarCatalogGroup, number> = {
  'ground-coffee': ROAR_CATALOG_PRODUCTS.filter((p) => p.catalogGroup === 'ground-coffee').length,
  'instant-coffee': ROAR_CATALOG_PRODUCTS.filter((p) => p.catalogGroup === 'instant-coffee').length,
  'drip-bag': ROAR_CATALOG_PRODUCTS.filter((p) => p.catalogGroup === 'drip-bag').length,
  nuts: ROAR_CATALOG_PRODUCTS.filter((p) => p.catalogGroup === 'nuts').length,
  pepper: ROAR_CATALOG_PRODUCTS.filter((p) => p.catalogGroup === 'pepper').length,
};

export const ROAR_CATALOG_META = {
  catalogId: RAW_ROAR.catalogId,
  brandId: RAW_ROAR.brand.id,
  brandName: RAW_ROAR.brand.name,
  brandSlug: RAW_ROAR.brand.slug,
  sourceRepository: RAW_ROAR.source.repository,
  sourceCommit: RAW_ROAR.source.commit,
  nexaPr2Commit: ROAR_PR2_COMMIT,
  exportedAt: RAW_ROAR.source.exportedAt,
  shopUrl: RAW_ROAR.source.shopUrl,
  verification: RAW_ROAR.source.verification,
  publication: RAW_ROAR.publication,
  exclusions: RAW_ROAR.exclusions,
  productCount: ROAR_CATALOG_PRODUCTS.length,
  skuCount: ROAR_CATALOG_PRODUCTS.reduce((acc, p) => acc + p.skus.length, 0),
  groupCounts: ROAR_GROUP_COUNTS,
  verifiedImageCount: VERIFIED_IMAGE_PATHS.size,
};

/**
 * Idempotent catalog import keyed by product.id and sku.skuCode.
 * Safe for repeated ROAR ↔ NEXA Shop ↔ NEXO ERP snapshot syncs without creating duplicates.
 */
export function importCatalogIdempotent(existingProducts: Product[], incomingProducts: Product[]): {
  products: Product[];
  insertedProducts: number;
  updatedProducts: number;
  insertedSkus: number;
  updatedSkus: number;
} {
  const byId = new Map<string, Product>();
  for (const p of existingProducts) {
    byId.set(p.id, { ...p, skus: p.skus.map((s) => ({ ...s })) });
  }

  let insertedProducts = 0;
  let updatedProducts = 0;
  let insertedSkus = 0;
  let updatedSkus = 0;

  for (const incoming of incomingProducts) {
    const existing = byId.get(incoming.id);
    if (!existing) {
      byId.set(incoming.id, { ...incoming, skus: incoming.skus.map((s) => ({ ...s })) });
      insertedProducts += 1;
      insertedSkus += incoming.skus.length;
      continue;
    }

    const skuMap = new Map<string, ProductSKU>();
    for (const s of existing.skus) {
      skuMap.set(s.skuCode, { ...s });
    }
    for (const s of incoming.skus) {
      if (skuMap.has(s.skuCode)) {
        updatedSkus += 1;
      } else {
        insertedSkus += 1;
      }
      skuMap.set(s.skuCode, { ...s });
    }

    byId.set(incoming.id, {
      ...existing,
      ...incoming,
      skus: Array.from(skuMap.values()),
    });
    updatedProducts += 1;
  }

  return {
    products: Array.from(byId.values()),
    insertedProducts,
    updatedProducts,
    insertedSkus,
    updatedSkus,
  };
}
