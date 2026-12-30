import roarRaw from './roar-catalog.json' with { type: 'json' };
import type {
  Product,
  ProductGallerySlide,
  ProductPromoReference,
  ProductSKU,
  RoarCatalogGroup,
} from '../types.ts';
import { runCatalogSync } from './syncEngine.ts';

interface RoarRawGallerySlide {
  imageKey: string;
  imagePath?: string | null;
  imageUrl: string;
  angleId?: string;
  angleBadgeVi?: string;
  angleBadgeEn?: string;
  imageClass?: string;
  captionVi?: string;
  captionEn?: string;
}

interface RoarRawVariant {
  variantId?: string;
  skuCode: string;
  barcode: string;
  labelVi: string;
  labelEn: string | null;
  weightGrams: number;
  referencePriceVnd: number;
  referencePriceUsd?: number | null;
  packCount: number | null;
  grindOrForm?: string | null;
  packagingOption?: string | null;
  sourceImageKey: string | null;
  sourceImagePath?: string | null;
  sourceImageUrl?: string | null;
  packagingNoteVi: string | null;
  packagingNoteEn: string | null;
  sourceStock?: number | null;
  sourceStatus?: string | null;
  availability: 'UNVERIFIED' | 'IN_STOCK' | 'OUT_OF_STOCK';
  orderable: boolean;
}

interface RoarRawProduct {
  id: string;
  sourceProductId: number;
  sourceSlug: string;
  sourceProductCode: string;
  sourceCategory?: string;
  subCategory?: string | null;
  mascotSlug?: string | null;
  group: RoarCatalogGroup;
  nameVi: string;
  nameEn: string;
  subtitleVi: string;
  subtitleEn: string;
  sourceDescriptionVi: string;
  sourceDescriptionEn: string;
  coffeeType?: string | null;
  blendSummaryVi?: string | null;
  blendSummaryEn?: string | null;
  blendPublic?: boolean;
  roastProfileVi?: string | null;
  roastProfileEn?: string | null;
  tastingNotesVi?: string | null;
  tastingNotesEn?: string | null;
  brewingMethods?: string[];
  processingMethod?: string | null;
  screenSize?: string | null;
  originFromSource: string | null;
  harvestYear?: string | null;
  packagingOptions?: string[];
  sourceInventorySnapshot?: number | null;
  sourceStatus?: string | null;
  sourceImageKey: string | null;
  sourceImagePath?: string | null;
  sourceImageUrl?: string | null;
  galleryImages?: RoarRawGallerySlide[];
  applicablePromotions?: ProductPromoReference[];
  variants: RoarRawVariant[];
}

interface RoarRawCatalog {
  schemaVersion: number;
  catalogId: string;
  source: {
    repository: string;
    commit: string;
    path: string;
    mediaMapPath?: string;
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
  mediaSummary?: {
    resolvedImageKeys: number;
    unresolvedImageKeys: number;
    unresolvedList: string[];
  };
  exclusions: {
    categories: string[];
    otherProducts: number[];
    variants: string[];
    excludedProductCount?: number;
    excludedVariantCount?: number;
    notes: string[];
  };
  products: RoarRawProduct[];
}

const RAW_ROAR = roarRaw as RoarRawCatalog;

export const ROAR_SOURCE_COMMIT = RAW_ROAR.source.commit;
export const ROAR_PR2_COMMIT = '381550f1c622a03d63ca2e8a0cd03e14960ba753';
export const ROAR_RAW_BASE_URL = `https://raw.githubusercontent.com/${RAW_ROAR.source.repository}/${RAW_ROAR.source.commit}`;

const PRODUCT_IMAGE_BY_KEY = new Map<string, string>();
for (const p of RAW_ROAR.products) {
  if (p.sourceImageKey && p.sourceImageUrl) {
    PRODUCT_IMAGE_BY_KEY.set(p.sourceImageKey, p.sourceImageUrl);
  }
  for (const g of p.galleryImages || []) {
    if (g.imageKey && g.imageUrl) PRODUCT_IMAGE_BY_KEY.set(g.imageKey, g.imageUrl);
  }
  for (const v of p.variants) {
    if (v.sourceImageKey && v.sourceImageUrl) {
      PRODUCT_IMAGE_BY_KEY.set(v.sourceImageKey, v.sourceImageUrl);
    }
  }
}

export function resolveRoarImageUrl(sourceImageKey?: string | null): string | undefined {
  if (!sourceImageKey) return undefined;
  return PRODUCT_IMAGE_BY_KEY.get(sourceImageKey);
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
  const resolvedProductImage = p.sourceImageUrl || resolveRoarImageUrl(p.sourceImageKey);

  const skus: ProductSKU[] = p.variants.map((v) => {
    const unitQtyKg = v.weightGrams > 0 ? Math.round((v.weightGrams / 1000) * 10000) / 10000 : 1;
    const resolvedVariantImage = v.sourceImageUrl || resolveRoarImageUrl(v.sourceImageKey) || resolvedProductImage;
    return {
      id: v.skuCode,
      variantId: v.variantId || `${p.sourceProductId}:${v.skuCode}`,
      skuCode: v.skuCode,
      productId: p.id,
      label: v.labelVi,
      labelEn: v.labelEn,
      priceVnd: v.referencePriceVnd,
      referencePriceVnd: v.referencePriceVnd,
      priceUsd: v.referencePriceUsd ?? null,
      unitType: 'kg',
      unitQuantity: unitQtyKg,
      stockQty: 0,
      reservedQty: 0,
      weightGrams: v.weightGrams,
      // Never fabricate costVnd or live warehouse inventory for real catalog snapshots
      costVnd: 0,
      costUnverified: true,
      barcode: v.barcode,
      packCount: v.packCount,
      grindOrForm: v.grindOrForm ?? null,
      packagingOption: v.packagingOption ?? v.labelVi,
      sourceStock: v.sourceStock ?? null,
      sourceStatus: v.sourceStatus ?? null,
      availability: v.availability,
      orderable: false,
      sourceImageKey: v.sourceImageKey || undefined,
      imageUrl: resolvedVariantImage,
      packagingNoteVi: v.packagingNoteVi,
      packagingNoteEn: v.packagingNoteEn,
    };
  });

  const origin = p.originFromSource?.trim() || 'Chờ xác nhận vùng nguyên liệu từ hồ sơ ROAR';
  const galleryImages: ProductGallerySlide[] = (p.galleryImages || [])
    .filter((g) => Boolean(g.imageUrl))
    .map((g) => ({
      imageKey: g.imageKey,
      imageUrl: g.imageUrl,
      angleId: g.angleId,
      angleBadgeVi: g.angleBadgeVi,
      angleBadgeEn: g.angleBadgeEn,
      imageClass: g.imageClass,
      captionVi: g.captionVi,
      captionEn: g.captionEn,
    }));

  const benefits: string[] = [];
  if (p.roastProfileVi) benefits.push(`Hồ sơ rang / chế biến: ${p.roastProfileVi}`);
  if (p.tastingNotesVi) benefits.push(`Ghi chú hương vị: ${p.tastingNotesVi}`);
  if (p.processingMethod) benefits.push(`Phương pháp: ${p.processingMethod}`);
  if (benefits.length === 0) {
    benefits.push(
      'Giá tham khảo và quy cách lấy nguyên trạng từ ROAR Coffee V3',
      'Hiển thị mã vạch (barcode) và quy đổi đơn giá theo 100g / 1kg',
    );
  }

  const ingredients = p.blendSummaryVi?.trim()
    ? p.blendSummaryVi.trim()
    : 'Đang chờ xác nhận nhãn bao bì và bảng thành phần chính thức từ ROAR Coffee.';

  const storageGuide =
    p.group === 'nuts'
      ? 'Đóng kín túi zip sau khi mở. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.'
      : p.group === 'pepper'
        ? 'Đậy kín nắp hũ sau khi sử dụng để giữ tinh dầu tiêu. Tránh nơi ẩm ướt.'
        : 'Đóng kín bao bì sau khi mở. Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và mùi lạ.';

  const usageGuide =
    p.brewingMethods && p.brewingMethods.length > 0
      ? `Phù hợp pha: ${p.brewingMethods.join(' · ')}. Xem chi tiết định lượng trên bao bì chính thức.`
      : p.group === 'nuts'
        ? 'Dùng trực tiếp hoặc kết hợp cùng cà phê, sữa chua, salad.'
        : p.group === 'pepper'
          ? 'Xay/rắc trực tiếp lên món ăn nóng để giữ hương tinh dầu tự nhiên.'
          : 'Theo hướng dẫn trên bao bì chính thức của ROAR Coffee.';

  return {
    id: p.id,
    slug: `roar-${p.sourceSlug}`,
    nameVi: p.nameVi,
    nameEn: p.nameEn,
    categorySlug: meta.categorySlug,
    brandId: RAW_ROAR.brand.id,
    supplierId: 'sup-roar-official',
    specSummary: p.subtitleVi || `${meta.labelVi} · Mã ${p.sourceProductCode}`,
    subtitleEn: p.subtitleEn || undefined,
    descriptionVi: p.sourceDescriptionVi,
    descriptionEn: p.sourceDescriptionEn,
    benefits,
    ingredients,
    accentColor: meta.accentColor,
    glyphType: meta.glyphType,
    isFeatured: p.id === 'roar-1' || p.id === 'roar-2' || p.id === 'roar-4' || p.id === 'roar-557',
    isDemo: false,
    sourceProductId: p.sourceProductId,
    sourceProductCode: p.sourceProductCode,
    sourceSlug: p.sourceSlug,
    sourceCategory: p.sourceCategory,
    subCategory: p.subCategory ?? null,
    mascotSlug: p.mascotSlug ?? null,
    catalogGroup: p.group,
    coffeeType: p.coffeeType ?? null,
    blendSummaryVi: p.blendSummaryVi ?? null,
    blendSummaryEn: p.blendSummaryEn ?? null,
    blendPublic: p.blendPublic ?? false,
    roastProfileVi: p.roastProfileVi ?? null,
    roastProfileEn: p.roastProfileEn ?? null,
    tastingNotesVi: p.tastingNotesVi ?? null,
    tastingNotesEn: p.tastingNotesEn ?? null,
    brewingMethods: p.brewingMethods || [],
    processingMethod: p.processingMethod ?? null,
    screenSize: p.screenSize ?? null,
    harvestYear: p.harvestYear ?? null,
    packagingOptions: p.packagingOptions || [],
    galleryImages,
    applicablePromotions: p.applicablePromotions || [],
    sourceInventorySnapshot: p.sourceInventorySnapshot ?? null,
    sourceStatus: p.sourceStatus ?? null,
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
      lotCode: p.harvestYear || 'Chờ đồng bộ lô hàng thực tế',
      shelfLife: 'Theo bao bì sản xuất chính thức',
      storageGuide,
      usageGuide,
      certifications: [],
      returnPolicy: 'Áp dụng chính sách đổi trả sau khi hoàn tất xác nhận tồn kho & kích hoạt bán hàng.',
      lastUpdatedAt: RAW_ROAR.source.exportedAt,
      revision: RAW_ROAR.schemaVersion || 2,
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
  schemaVersion: RAW_ROAR.schemaVersion,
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
  verifiedImageCount: RAW_ROAR.mediaSummary?.resolvedImageKeys ?? PRODUCT_IMAGE_BY_KEY.size,
  unresolvedImageCount: RAW_ROAR.mediaSummary?.unresolvedImageKeys ?? 0,
  galleryProductsCount: ROAR_CATALOG_PRODUCTS.filter((p) => (p.galleryImages?.length || 0) > 0).length,
};

/**
 * Idempotent catalog import keyed by product.id and sku.skuCode.
 * Delegates to the reusable brand-agnostic syncEngine.
 */
export function importCatalogIdempotent(existingProducts: Product[], incomingProducts: Product[]) {
  return runCatalogSync(existingProducts, incomingProducts, { brandId: RAW_ROAR.brand.id, dryRun: false });
}
