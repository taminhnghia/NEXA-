import pureRaw from './pure-catalog.json' with { type: 'json' };
import type { Product, ProductSKU } from '../types.ts';

interface PureRawVariant {
  internalCode: string;
  label: string;
  volumeMl?: number;
  packCount?: number;
  scentOrFlavor?: string;
  priceVnd: number;
  lifecycleStatus?: 'REAL_PENDING_REVIEW' | 'COMING_SOON';
}

interface PureRawProduct {
  id: string;
  line: string;
  nameVi: string;
  nameEn: string;
  categorySlug: string;
  subCategory: string;
  sourcePages: string;
  isCombo?: boolean;
  lifecycleStatus: 'REAL_PENDING_REVIEW' | 'COMING_SOON';
  descriptionVi: string;
  ingredients: string;
  complianceNote?: string;
  sourceDiscrepancyNote?: string;
  giftItems?: string[];
  variants: PureRawVariant[];
}

const RAW = pureRaw as {
  schemaVersion: number;
  catalogId: string;
  source: { document: string; pagesReviewed: string; websiteRef: string; legalEntityFromSource: string; verification: string };
  brand: { id: string; name: string; slug: string };
  publication: Record<string, string | boolean>;
  complianceNotes: string[];
  products: PureRawProduct[];
};

export const PURE_CATALOG_PRODUCTS: Product[] = RAW.products.map((p) => {
  const isComingSoon = p.lifecycleStatus === 'COMING_SOON';
  const skus: ProductSKU[] = p.variants.map((v) => {
    const vComingSoon = v.lifecycleStatus === 'COMING_SOON' || isComingSoon;
    return {
      id: v.internalCode,
      variantId: `${p.id}:${v.internalCode}`,
      skuCode: v.internalCode,
      productId: p.id,
      label: v.label,
      priceVnd: v.priceVnd,
      referencePriceVnd: v.priceVnd,
      unitType: v.volumeMl ? 'l' : 'hop',
      unitQuantity: v.volumeMl ? Math.round((v.volumeMl / 1000) * 10000) / 10000 : 1,
      volumeMl: v.volumeMl ?? null,
      weightGrams: 0,
      stockQty: 0,
      reservedQty: 0,
      costVnd: 0,
      costUnverified: true,
      isInternalCode: true,
      skuVerificationStatus: 'INTERNAL_CODE_PENDING_SUPPLIER_SKU',
      packCount: v.packCount ?? null,
      scentOrFlavor: v.scentOrFlavor ?? null,
      lifecycleStatus: vComingSoon ? 'COMING_SOON' : 'REAL_PENDING_REVIEW',
      availability: vComingSoon ? 'COMING_SOON' : 'UNVERIFIED',
      orderable: false,
    };
  });

  const glyphType: Product['glyphType'] = p.isCombo
    ? 'combo'
    : p.categorySlug === 'cham-soc-gia-dinh'
      ? 'homecare'
      : p.categorySlug === 'cham-soc-ca-nhan'
        ? 'personal'
        : 'ocop';

  return {
    id: p.id,
    slug: p.id,
    nameVi: p.nameVi,
    nameEn: p.nameEn,
    categorySlug: p.categorySlug,
    brandId: RAW.brand.id,
    supplierId: 'sup-pure-global',
    specSummary: `${p.line} · Hồ sơ tr. ${p.sourcePages}${isComingSoon ? ' · Sắp ra mắt' : ''}`,
    descriptionVi: p.descriptionVi,
    descriptionEn: p.nameEn,
    benefits: p.giftItems
      ? p.giftItems.map((item, idx) => `${idx + 1}. ${item}`)
      : [
          `Phân nhóm: ${p.line}`,
          'Giá tham khảo trích trực tiếp từ Profile PURE VN V1 - 0512',
          'Chờ xác nhận mã SKU chính thức, mã vạch, VAT và ảnh sản phẩm tách nền',
        ],
    ingredients: p.ingredients,
    accentColor: p.line === 'PURE Fresh' ? '#0E7490' : '#2D5A27',
    glyphType,
    isCombo: Boolean(p.isCombo),
    isFeatured: p.id === 'pure-hrb-tram-con-yeu' || p.id === 'pure-gift-an-gia' || p.id === 'pure-fresh-floor-3in1',
    isDemo: false,
    sourceProductCode: p.variants[0]?.internalCode,
    subCategory: p.subCategory,
    lifecycleStatus: p.lifecycleStatus,
    skuVerificationStatus: 'INTERNAL_CODE_PENDING_SUPPLIER_SKU',
    priceStatus: 'SOURCE_REFERENCE_ONLY_VAT_UNCONFIRMED',
    availabilityStatus: isComingSoon ? 'COMING_SOON' : 'UNVERIFIED_LIVE_INVENTORY',
    sourceDiscrepancyNote: p.sourceDiscrepancyNote ?? null,
    complianceNote: p.complianceNote ?? null,
    giftItems: p.giftItems,
    sourceRepo: `PDF:Profile_PURE_VN_V1_0512 (tr.${p.sourcePages})`,
    sourceUpdatedAt: '2026-12-30',
    skus,
    passport: {
      verificationStatus: 'supplied_unverified',
      originRegion: 'Tây Ninh / TP.HCM (theo hồ sơ Pure Global)',
      lotCode: 'Chờ đồng bộ lô hàng thực tế',
      shelfLife: 'Theo bao bì sản xuất chính thức',
      storageGuide: 'Bảo quản nơi khô ráo, thoáng mát, đậy kín nắp sau khi dùng và để xa tầm tay trẻ em.',
      usageGuide: 'Tuân thủ hướng dẫn sử dụng in trên bao bì gốc của nhà sản xuất.',
      certifications: p.id === 'pure-hrb-tram-con-yeu' ? ['OCOP 4 sao Tây Ninh (theo hồ sơ tr.18)'] : [],
      returnPolicy: 'Áp dụng khi kích hoạt bán hàng và xác nhận pháp lý từng nhóm sản phẩm.',
      lastUpdatedAt: '2026-12-30',
      revision: 1,
    },
  };
});

export const PURE_CATALOG_META = {
  schemaVersion: RAW.schemaVersion,
  catalogId: RAW.catalogId,
  brandId: RAW.brand.id,
  brandName: RAW.brand.name,
  brandSlug: RAW.brand.slug,
  sourceDocument: RAW.source.document,
  websiteRef: RAW.source.websiteRef,
  verification: RAW.source.verification,
  publication: RAW.publication,
  complianceNotes: RAW.complianceNotes,
  productCount: PURE_CATALOG_PRODUCTS.length,
  skuCount: PURE_CATALOG_PRODUCTS.reduce((a, p) => a + p.skus.length, 0),
  comingSoonCount: PURE_CATALOG_PRODUCTS.filter((p) => p.lifecycleStatus === 'COMING_SOON').length,
  discrepancyCount: PURE_CATALOG_PRODUCTS.filter((p) => Boolean(p.sourceDiscrepancyNote)).length,
  verifiedImageCount: 0,
  unresolvedImageCount: PURE_CATALOG_PRODUCTS.length,
  lines: {
    essentialOils: PURE_CATALOG_PRODUCTS.filter((p) => p.subCategory === 'Tinh dầu thiên nhiên').length,
    herbal: PURE_CATALOG_PRODUCTS.filter((p) => p.subCategory?.startsWith('PURE Herbal')).length,
    fresh: PURE_CATALOG_PRODUCTS.filter((p) => p.subCategory === 'PURE Fresh').length,
    industrialB2b: PURE_CATALOG_PRODUCTS.filter((p) => p.subCategory === 'Nguyên liệu công nghiệp').length,
    gifts: PURE_CATALOG_PRODUCTS.filter((p) => Boolean(p.isCombo)).length,
  },
};
