import dnfRaw from './dnf-catalog.json' with { type: 'json' };
import type { Product, ProductSKU } from '../types.ts';

interface DnfRawVariant {
  variantId: string;
  nexaInternalCode: string;
  sourceSku: string;
  label: string;
  packagingType: string;
  weightGrams: number;
  priceVnd: number;
  sourceImageUrl: string;
  localImageUrl: string | null;
}

interface DnfRawProduct {
  id: string;
  slug: string;
  sourceSku: string;
  sourceUrl: string;
  nameVi: string;
  category: string;
  descriptionVi: string;
  sourceImageUrl: string;
  localImageUrl: string | null;
  imageBytes: number;
  variants: DnfRawVariant[];
}

const RAW = dnfRaw as {
  schemaVersion: number;
  catalogId: string;
  source: {
    website: string;
    legalEntity: string;
    address: string;
    foundedYear: number;
    sourceRegions: string[];
    fetchedAt: string;
    companyCertifications: string[];
    verification: string;
  };
  brand: { id: string; slug: string; name: string; nameVi: string; code: string };
  publication: Record<string, boolean>;
  excludedNonRetail: Array<{ sourceSku: string; slug: string; nameVi: string; category: string; reason: string }>;
  excludedScopeNotes: string[];
  products: DnfRawProduct[];
};

export const DNF_CATALOG_PRODUCTS: Product[] = RAW.products.map((p) => {
  const isGift = p.category === 'Combo quà tặng';
  const isChewy = p.category === 'Sấy dẻo';
  const productLineId = isGift ? 'pl-dnf-gift' : isChewy ? 'pl-dnf-say-deo' : 'pl-dnf-say-gion';

  const skus: ProductSKU[] = p.variants.map((v) => ({
    id: v.nexaInternalCode,
    variantId: v.variantId,
    skuCode: v.nexaInternalCode,
    nexaInternalCode: v.nexaInternalCode,
    productId: p.id,
    label: `${v.packagingType} ${v.label}`.replace(/^Hũ Hũ /, 'Hũ ').replace(/^Hộp quà /, 'Hộp quà '),
    priceVnd: v.priceVnd,
    referencePriceVnd: v.priceVnd,
    supplierReferencePriceVnd: v.priceVnd,
    unitType: isGift ? 'combo' : 'kg',
    unitQuantity: v.weightGrams > 0 ? Math.round((v.weightGrams / 1000) * 10000) / 10000 : 1,
    weightGrams: v.weightGrams,
    packagingType: v.packagingType,
    stockQty: 0,
    reservedQty: 0,
    costVnd: 0,
    costUnverified: true,
    isInternalCode: true,
    skuVerificationStatus: 'WEBSITE_REF_PENDING_SUPPLIER_MASTER',
    lifecycleStatus: 'REAL_PENDING_REVIEW',
    availability: 'UNVERIFIED',
    orderable: false,
    imageUrl: v.localImageUrl || undefined,
    sourceUrl: p.sourceUrl,
  }));

  const minPrice = p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.priceVnd)) : 0;

  return {
    id: p.id,
    slug: p.slug,
    nameVi: p.nameVi,
    nameEn: p.nameVi,
    categorySlug: isGift ? 'combo-thiet-yeu' : 'hat-dinh-duong',
    brandId: RAW.brand.id,
    productLineId,
    productLineName: p.category,
    supplierId: 'sup-dnf',
    specSummary: `${p.category} · ${p.variants.map((v) => v.label).join(' / ')} · Mã nguồn ${p.sourceSku}`,
    descriptionVi: p.descriptionVi || `${p.nameVi} — nguồn dalatnaturalfood.vn (đang chờ bổ sung hồ sơ công bố & thành phần chi tiết).`,
    descriptionEn: p.nameVi,
    benefits: [
      `Nhóm: ${p.category} — Đà Lạt Tự Nhiên (Dalat Natural Food)`,
      `Mã sản phẩm tham chiếu trên website nguồn: ${p.sourceSku}`,
      `Giá tham khảo website nguồn từ ${minPrice.toLocaleString('vi-VN')} ₫ (chờ Owner duyệt giá bán NEXA)`,
    ],
    ingredients: 'Đang chờ nhãn bao bì / hồ sơ công bố chính thức để liệt kê thành phần chi tiết theo từng SKU.',
    accentColor: isGift ? '#B45309' : isChewy ? '#C2410C' : '#2F7A4A',
    glyphType: isGift ? 'combo' : 'ocop',
    isCombo: isGift,
    isFeatured: p.sourceSku === '1016' || p.sourceSku === '1023' || p.sourceSku === '1030',
    isDemo: false,
    sourceProductCode: p.sourceSku,
    sourceUrl: p.sourceUrl,
    subCategory: p.category,
    imageUrl: p.localImageUrl || undefined,
    lifecycleStatus: 'REAL_PENDING_REVIEW',
    skuVerificationStatus: 'WEBSITE_REF_PENDING_SUPPLIER_MASTER',
    priceStatus: 'SUPPLIER_WEBSITE_REFERENCE_ONLY',
    availabilityStatus: 'UNVERIFIED_LIVE_INVENTORY',
    texture: isGift ? 'Tổng hợp nhiều dòng' : isChewy ? 'Dẻo mềm' : 'Giòn rụm',
    dryingTechnology: isGift ? 'Tổng hợp' : isChewy ? 'Sấy dẻo nhiệt độ thấp (theo mô tả nguồn)' : 'Sấy giòn (chờ xác nhận chi tiết kỹ thuật từng SKU)',
    manufacturer: RAW.source.legalEntity,
    origin: 'Đức Trọng, Lâm Đồng (vùng nguyên liệu Lâm Đồng & Đắk Lắk theo website nguồn)',
    sourceRepo: `WEB:dalatnaturalfood.vn@${RAW.source.fetchedAt}`,
    sourceUpdatedAt: RAW.source.fetchedAt,
    complianceNote:
      'Giá hiển thị là giá tham khảo trên website dalatnaturalfood.vn. Không tự gắn chứng nhận doanh nghiệp cho từng SKU khi chưa có hồ sơ công bố; không tuyên bố lợi ích sức khỏe/ăn kiêng/tiểu đường.',
    skus,
    passport: {
      verificationStatus: 'supplied_unverified',
      originRegion: 'Đức Trọng, Lâm Đồng (theo website dalatnaturalfood.vn)',
      lotCode: 'Chờ đồng bộ lô hàng thực tế',
      shelfLife: 'Chờ xác nhận theo bao bì chính thức từng SKU',
      storageGuide: 'Bảo quản nơi khô ráo, thoáng mát, đậy kín sau khi mở bao bì để giữ độ giòn/dẻo.',
      usageGuide: 'Dùng trực tiếp sau khi mở bao bì. Không sử dụng khi bao bì rách hoặc hết hạn.',
      certifications: [], // Do NOT auto-attach company-level certs to every individual SKU
      returnPolicy: 'Áp dụng khi kích hoạt bán hàng và xác nhận chính sách đổi trả nhà cung cấp.',
      lastUpdatedAt: RAW.source.fetchedAt,
      revision: 1,
    },
  };
});

export const DNF_CATALOG_META = {
  schemaVersion: RAW.schemaVersion,
  catalogId: RAW.catalogId,
  brandId: RAW.brand.id,
  brandName: RAW.brand.name,
  brandNameVi: RAW.brand.nameVi,
  brandSlug: RAW.brand.slug,
  brandCode: RAW.brand.code,
  sourceWebsite: RAW.source.website,
  legalEntity: RAW.source.legalEntity,
  address: RAW.source.address,
  foundedYear: RAW.source.foundedYear,
  sourceRegions: RAW.source.sourceRegions,
  fetchedAt: RAW.source.fetchedAt,
  companyCertifications: RAW.source.companyCertifications,
  publication: RAW.publication,
  excludedNonRetail: RAW.excludedNonRetail,
  excludedScopeNotes: RAW.excludedScopeNotes,
  productCount: DNF_CATALOG_PRODUCTS.length,
  skuCount: DNF_CATALOG_PRODUCTS.reduce((a, p) => a + p.skus.length, 0),
  verifiedImageCount: DNF_CATALOG_PRODUCTS.filter((p) => Boolean(p.imageUrl)).length,
  unresolvedImageCount: DNF_CATALOG_PRODUCTS.filter((p) => !p.imageUrl).length,
  groupCounts: {
    crispyAndCookie: DNF_CATALOG_PRODUCTS.filter((p) => p.subCategory === 'Sấy giòn').length,
    chewyDried: DNF_CATALOG_PRODUCTS.filter((p) => p.subCategory === 'Sấy dẻo').length,
    giftBox: DNF_CATALOG_PRODUCTS.filter((p) => p.subCategory === 'Combo quà tặng').length,
  },
};
