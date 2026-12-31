import onlinRaw from './onlin-catalog.json' with { type: 'json' };
import type { Product } from '../types.ts';

interface OnlinRawItem {
  stt: number;
  pdfCode: string;
  brandId: 'br-onlin' | 'br-kittdy' | 'br-yuri'; // Legacy source tag mapped into productLineId under br-onlin
  group: string;
  name: string;
  sizeLabel: string;
  unit: string;
  weightGrams: number;
  volumeMl: number | null;
  packPerCarton: number;
  cartonWeightKg: number;
  priceVnd: number;
}

const RAW = onlinRaw as {
  schemaVersion: number;
  catalogId: string;
  source: {
    document: string;
    quoteNumber: string;
    quoteDate: string;
    supplierFromSource: string;
    skuGovernanceNote: string;
    vatNote: string;
    verification: string;
  };
  publication: Record<string, string | boolean>;
  items: OnlinRawItem[];
};

const PERSONAL_GROUPS = new Set(['Dầu gội', 'Sữa tắm']);

export const ONLIN_CATALOG_PRODUCTS: Product[] = RAW.items.map((item) => {
  const isPersonal = PERSONAL_GROUPS.has(item.group);
  const categorySlug = isPersonal ? 'cham-soc-ca-nhan' : 'cham-soc-gia-dinh';
  const refSku = `REF-${item.pdfCode}`;
  const isWeight = item.weightGrams > 0;
  const isVolume = (item.volumeMl ?? 0) > 0;
  const unitType = isWeight ? 'kg' : isVolume ? 'l' : 'chai';
  const unitQuantity = isWeight
    ? Math.round((item.weightGrams / 1000) * 10000) / 10000
    : isVolume
      ? Math.round(((item.volumeMl as number) / 1000) * 10000) / 10000
      : 1;

  const accent =
    item.brandId === 'br-kittdy'
      ? '#168744'
      : item.brandId === 'br-yuri'
        ? '#B45309'
        : isPersonal
          ? '#BE123C'
          : '#0E7490';

  const productLineId =
    item.brandId === 'br-kittdy'
      ? 'pl-kittdy'
      : item.brandId === 'br-yuri'
        ? 'pl-yuri'
        : 'pl-onlin';
  const productLineName =
    item.brandId === 'br-kittdy'
      ? 'KITTDY'
      : item.brandId === 'br-yuri'
        ? 'YURI'
        : 'ONLIN';
  const isPestSpray = productLineId === 'pl-kittdy' || productLineId === 'pl-yuri';

  return {
    id: `onlin-ref-${item.pdfCode.toLowerCase()}`,
    slug: `onlin-ref-${item.pdfCode.toLowerCase()}`,
    nameVi: item.name,
    nameEn: item.name,
    categorySlug,
    brandId: 'br-onlin',
    productLineId,
    productLineName,
    supplierId: 'sup-ag-invest',
    specSummary: `${productLineName} · ${item.group} · ${item.sizeLabel} · Thùng ${item.packPerCarton} ${item.unit.toLowerCase()} (${item.cartonWeightKg}kg)`,
    descriptionVi: `${item.name} (dòng sản phẩm ${productLineName} thuộc thương hiệu ONLIN). Trích từ báo giá PDF tham chiếu số ${RAW.source.quoteNumber} ngày ${RAW.source.quoteDate} (Công ty Cổ phần Đầu tư AG). Chờ đối chiếu file Excel chính thức BBG_HP_ONLIN_05072025.xlsx để khóa mã SKU cuối cùng và ảnh sản phẩm nhúng.`,
    descriptionEn: item.name,
    benefits: [
      `Dòng sản phẩm: ${productLineName} (thuộc thương hiệu ONLIN)`,
      `Quy cách: ${item.unit} ${item.sizeLabel} · Thùng ${item.packPerCarton} sản phẩm (${item.cartonWeightKg}kg)`,
      `Mã tham chiếu PDF: ${item.pdfCode} (chờ SKU Excel 05/07/2025)`,
      'Giá PDF tháng 06/2025 (đã VAT theo nguồn) — chờ xác nhận hiệu lực trước khi mở bán',
    ],
    ingredients: isPestSpray
      ? 'Chưa có bảng hoạt chất chính thức trong PDF báo giá. Không tự bổ sung công dụng diệt côn trùng hay tuyên bố an toàn khi chưa có hồ sơ công bố.'
      : 'Đang chờ xác nhận nhãn bao bì chính thức và ảnh nhúng từ Excel 05/07/2025.',
    complianceNote: isPestSpray
      ? 'Sản phẩm dòng xịt muỗi/côn trùng: không tự tuyên bố hiệu quả bảo vệ hoặc an toàn tuyệt đối. Chỉ mở bán khi có đầy đủ hồ sơ lưu hành theo quy định.'
      : null,
    accentColor: accent,
    glyphType: isPersonal ? 'personal' : 'homecare',
    isFeatured: item.pdfCode === 'ONL-01' || item.pdfCode === 'ONL-76' || item.pdfCode === 'ONL-80',
    isDemo: false,
    sourceProductCode: refSku,
    subCategory: item.group,
    lifecycleStatus: 'REAL_PENDING_REVIEW',
    skuVerificationStatus: 'PDF_REF_PENDING_EXCEL_05072025',
    priceStatus: 'PDF_2025_VAT_PENDING_REVIEW',
    availabilityStatus: 'UNVERIFIED_LIVE_INVENTORY',
    sourceDiscrepancyNote:
      'Mã PDF chỉ dùng để tham chiếu. Theo quyết định Owner, cần file BBG_HP_ONLIN_05072025.xlsx để gán SKU chính thức và trích xuất ảnh sản phẩm.',
    sourceRepo: `PDF:${RAW.source.quoteNumber}@${RAW.source.quoteDate}`,
    sourceUpdatedAt: RAW.source.quoteDate,
    skus: [
      {
        id: refSku,
        variantId: `${item.brandId}:${refSku}`, // Preserve original variantId unchanged
        skuCode: refSku,
        productId: `onlin-ref-${item.pdfCode.toLowerCase()}`,
        label: `${item.unit} ${item.sizeLabel}`,
        priceVnd: item.priceVnd,
        referencePriceVnd: item.priceVnd,
        historicalPriceVnd: item.priceVnd,
        historicalQuoteRef: RAW.source.quoteNumber,
        historicalQuoteDate: RAW.source.quoteDate,
        currentCommercialPriceVnd: null, // Never auto-activate historical PDF quote prices!
        unitType,
        unitQuantity,
        weightGrams: item.weightGrams,
        volumeMl: item.volumeMl,
        packPerCarton: item.packPerCarton,
        cartonWeightKg: item.cartonWeightKg,
        stockQty: 0,
        reservedQty: 0,
        costVnd: 0,
        costUnverified: true,
        isInternalCode: true,
        sourcePdfCode: item.pdfCode,
        skuVerificationStatus: 'PDF_REF_PENDING_EXCEL_05072025',
        lifecycleStatus: 'REAL_PENDING_REVIEW',
        availability: 'UNVERIFIED',
        orderable: false,
      },
    ],
    passport: {
      verificationStatus: 'supplied_unverified',
      originRegion: 'Việt Nam — Công ty CP Đầu tư AG (theo PDF 25/06/2025)',
      lotCode: 'Chờ đồng bộ lô hàng thực tế',
      shelfLife: 'Theo bao bì sản xuất chính thức',
      storageGuide: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và tầm tay trẻ em.',
      usageGuide: 'Xem hướng dẫn trên bao bì sản phẩm chính thức.',
      certifications: [],
      returnPolicy: 'Áp dụng sau khi xác nhận hiệu lực bảng giá Excel 05/07/2025 và tồn kho thật.',
      lastUpdatedAt: RAW.source.quoteDate,
      revision: 1,
    },
  };
});

export const ONLIN_CATALOG_META = {
  schemaVersion: RAW.schemaVersion,
  catalogId: RAW.catalogId,
  sourceDocument: RAW.source.document,
  quoteNumber: RAW.source.quoteNumber,
  quoteDate: RAW.source.quoteDate,
  supplierFromSource: RAW.source.supplierFromSource,
  verification: RAW.source.verification,
  publication: RAW.publication,
  skuGovernanceNote: RAW.source.skuGovernanceNote,
  totalCount: ONLIN_CATALOG_PRODUCTS.length,
  brandCounts: {
    onlin: ONLIN_CATALOG_PRODUCTS.filter((p) => p.productLineId === 'pl-onlin').length,
    kittdy: ONLIN_CATALOG_PRODUCTS.filter((p) => p.productLineId === 'pl-kittdy').length,
    yuri: ONLIN_CATALOG_PRODUCTS.filter((p) => p.productLineId === 'pl-yuri').length,
  },
  lineCounts: {
    'pl-onlin': ONLIN_CATALOG_PRODUCTS.filter((p) => p.productLineId === 'pl-onlin').length,
    'pl-kittdy': ONLIN_CATALOG_PRODUCTS.filter((p) => p.productLineId === 'pl-kittdy').length,
    'pl-yuri': ONLIN_CATALOG_PRODUCTS.filter((p) => p.productLineId === 'pl-yuri').length,
  },
  verifiedImageCount: 0,
  unresolvedImageCount: ONLIN_CATALOG_PRODUCTS.length,
  pendingExcelBlocker: true,
};
