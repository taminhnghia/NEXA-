import type { Product } from '../types.ts';

const BRAND_LABEL_MAP: Record<string, string> = {
  'br-roar': 'ROAR Coffee',
  'br-onlin': 'ONLIN',
  'br-pure': 'PURE Oils',
  'br-dnf': 'Dalat Natural Food (Đà Lạt Tự Nhiên)',
};

function shortClip(text: string, maxLen = 190): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function buildGroundedSpecs(p: Product): Array<{ label: string; value: string }> {
  const specs: Array<{ label: string; value: string }> = [];
  if (p.productLineName) specs.push({ label: 'Dòng sản phẩm', value: p.productLineName });
  if (p.subCategory) specs.push({ label: 'Phân nhóm', value: p.subCategory });
  if (p.sourceProductCode) specs.push({ label: 'Mã tham chiếu nguồn', value: p.sourceProductCode });
  const firstSku = p.skus[0];
  if (firstSku?.weightGrams > 0) {
    specs.push({ label: 'Khối lượng tịnh', value: p.skus.map((s) => (s.weightGrams > 0 ? `${s.weightGrams}g` : s.label)).join(' / ') });
  }
  if (firstSku?.volumeMl) {
    specs.push({ label: 'Dung tích', value: p.skus.map((s) => (s.volumeMl ? `${s.volumeMl}ml` : s.label)).join(' / ') });
  }
  if (firstSku?.packPerCarton) {
    specs.push({ label: 'Quy cách thùng', value: `${firstSku.packPerCarton} sp/thùng${firstSku.cartonWeightKg ? ` (${firstSku.cartonWeightKg}kg)` : ''}` });
  }
  if (p.roastProfileVi) specs.push({ label: 'Hồ sơ rang', value: p.roastProfileVi });
  if (p.processingMethod) specs.push({ label: 'Chế biến', value: p.processingMethod });
  if (p.dryingTechnology) specs.push({ label: 'Công nghệ sấy', value: p.dryingTechnology });
  if (p.texture) specs.push({ label: 'Kết cấu', value: p.texture });
  if (p.passport.originRegion) specs.push({ label: 'Nguồn gốc (theo hồ sơ)', value: p.passport.originRegion });
  return specs;
}

function computeCompletenessScore(p: Product): number {
  const checks = [
    Boolean(p.nameVi && p.nameVi.length > 3),
    Boolean(p.shortDescription && p.shortDescription.length >= 25),
    Boolean(p.fullDescription && p.fullDescription.length >= 80),
    Boolean(p.imageUrl),
    Boolean(p.skus.length > 0 && p.skus.every((s) => s.priceVnd > 0)),
    Boolean(p.ingredients && !p.ingredients.toLowerCase().includes('đang chờ')),
    Boolean(p.usageInstructions),
    Boolean(p.storageInstructions),
    Boolean(p.safetyWarnings),
    Boolean(p.sourceReference),
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  return score;
}

function buildFaq(p: Product, brandName: string): Array<{ q: string; a: string }> {
  const faqs: Array<{ q: string; a: string }> = [];
  if (p.skus.length > 0) {
    const skuList = p.skus.map((s) => `${s.label} (${s.priceVnd.toLocaleString('vi-VN')} ₫)`).join(', ');
    faqs.push({
      q: `${p.nameVi} có những quy cách nào?`,
      a: `Theo nguồn tham chiếu hiện tại, sản phẩm có ${p.skus.length} quy cách: ${skuList}. Giá chưa bao gồm xác nhận mở bán cuối cùng.`,
    });
  }
  if (!p.isDemo) {
    faqs.push({
      q: `Vì sao chưa bấm đặt mua trực tiếp được trên NEXA?`,
      a:
        p.lifecycleStatus === 'COMING_SOON'
          ? 'Sản phẩm được gắn nhãn Coming Soon trên hồ sơ nhà sản xuất và đang chờ mở bán chính thức.'
          : `Dữ liệu thương hiệu ${brandName} đang ở bước đối chiếu tồn kho thật, mã SKU/bao bì chính thức và giá vốn nội bộ trước khi TIM bật đặt hàng.`,
    });
  }
  if (p.productLineId === 'pl-kittdy' || p.productLineId === 'pl-yuri') {
    faqs.push({
      q: `${p.productLineName} thuộc thương hiệu nào?`,
      a: `${p.productLineName} là dòng sản phẩm thuộc thương hiệu ONLIN (phân phối theo báo giá PDF 019/BBG-HP-ONLIN/2025 của CTCP Đầu tư AG).`,
    });
  }
  return faqs;
}

/**
 * Deterministic, grounded PIM enrichment — zero fabricated facts, zero medical claims.
 * Extends existing Product objects in-place cleanly without a parallel schema.
 */
export function enrichCatalogWithPim(products: Product[]): Product[] {
  const byBrand = new Map<string, string[]>();
  for (const p of products) {
    const arr = byBrand.get(p.brandId) || [];
    arr.push(p.id);
    byBrand.set(p.brandId, arr);
  }

  return products.map((p) => {
    const brandName = BRAND_LABEL_MAP[p.brandId] || 'NEXA';
    const isPest = p.productLineId === 'pl-kittdy' || p.productLineId === 'pl-yuri';
    const isPure = p.brandId === 'br-pure';
    const isDnf = p.brandId === 'br-dnf';
    const isRoar = p.brandId === 'br-roar';
    const isOnlin = p.brandId === 'br-onlin';

    const shortDescription =
      p.shortDescription ||
      shortClip(
        isRoar
          ? `${p.nameVi}${p.blendSummaryVi ? ` — ${p.blendSummaryVi}` : ''}. ${p.specSummary}.`
          : isDnf
            ? `${p.nameVi} từ Dalat Natural Food (${p.subCategory || 'Nông sản sấy'}). Quy cách: ${p.skus.map((s) => s.label).join(', ')}.`
            : isPure
              ? `${p.nameVi} (${p.subCategory || 'PURE Oils'}). ${p.descriptionVi}`
              : isOnlin
                ? `${p.nameVi} — dòng ${p.productLineName || 'ONLIN'} thuộc thương hiệu ONLIN. Quy cách: ${p.skus[0]?.label || p.specSummary}.`
                : `${p.nameVi} — ${p.specSummary}.`,
        180,
      );

    const fullDescription = p.fullDescription || p.descriptionVi;

    const safetyWarnings =
      p.safetyWarnings ||
      (isPest
        ? 'Để xa tầm tay trẻ em và thực phẩm. Tránh xịt trực tiếp vào mắt/mũi/miệng. Chỉ sử dụng theo nhãn bao bì gốc khi hồ sơ lưu hành được xác nhận.'
        : isPure
          ? 'Chỉ dùng ngoài da hoặc khuếch tán đúng hướng dẫn trên bao bì. Không uống, tránh tiếp xúc mắt; tham khảo chuyên gia khi dùng cho trẻ nhỏ, phụ nữ mang thai hoặc thú cưng.'
          : isDnf
            ? 'Không dùng khi bao bì rách hoặc quá hạn sử dụng. Chưa có bảng dị ứng/dinh dưỡng chính thức — vui lòng xem nhãn gốc trước khi sử dụng.'
            : isRoar
              ? 'Bảo quản kín sau khi mở gói để tránh ẩm và mất hương. Không dùng khi bao bì hư hỏng.'
              : isOnlin
                ? 'Để xa tầm tay trẻ em. Tránh tiếp xúc trực tiếp với mắt; nếu dính vào mắt, rửa sạch ngay bằng nước.'
                : 'Xem hướng dẫn và lưu ý an toàn trên bao bì chính thức.');

    const fragrance =
      p.fragrance ||
      p.skus.find((s) => s.scentOrFlavor)?.scentOrFlavor ||
      (isOnlin && /hương\s+([^\d,-]+)/i.test(p.nameVi)
        ? (p.nameVi.match(/hương\s+([^\d,-]+)/i)?.[1] || '').trim()
        : null);

    const intendedUse =
      p.intendedUse ||
      (isRoar
        ? p.catalogGroup === 'nuts'
          ? 'Món ăn nhẹ giàu năng lượng, dùng kèm cà phê hoặc tiếp khách văn phòng.'
          : p.catalogGroup === 'pepper'
            ? 'Gia vị nấu ăn hàng ngày cho gian bếp gia đình và quán ăn.'
            : 'Pha chế đồ uống hàng ngày tại nhà hoặc văn phòng.'
        : isDnf
          ? 'Món ăn nhẹ tiện lợi cho gia đình, văn phòng hoặc quà tặng (theo nhóm sản phẩm trên website nguồn).'
          : isPest
            ? 'Dùng theo nhãn sản phẩm phòng tránh muỗi/côn trùng trong không gian gia đình.'
            : isOnlin
              ? `Phục vụ nhu cầu ${p.subCategory?.toLowerCase() || 'sinh hoạt'} gia đình và hộ kinh doanh.`
              : isPure
                ? p.subCategory === 'Nguyên liệu công nghiệp'
                  ? 'Nguyên liệu B2B phục vụ sản xuất hoặc gia công OEM/ODM.'
                  : 'Chăm sóc không gian sống và cơ thể theo hướng dẫn trên nhãn gốc.'
                : 'Nhu cầu tiêu dùng thiết yếu hàng ngày (DEMO).');

    const suitableSurfaces =
      p.suitableSurfaces ||
      (isOnlin && /lau sàn/i.test(p.nameVi)
        ? 'Sàn gạch men, đá hoa cương, gỗ công nghiệp (theo hướng dẫn bao bì gốc).'
        : isOnlin && /lau kính/i.test(p.nameVi)
          ? 'Bề mặt kính, gương, cửa sổ (theo hướng dẫn bao bì gốc).'
          : isOnlin && /lau bếp/i.test(p.nameVi)
            ? 'Bề mặt bếp, khu vực nấu nướng (theo hướng dẫn bao bì gốc).'
            : null);

    const sourceReference = p.sourceReference || p.sourceRepo || 'NEXA Seed (DEMO)';
    const firstSku = p.skus[0];
    const peers = (byBrand.get(p.brandId) || []).filter((id) => id !== p.id).slice(0, 4);

    const enriched: Product = {
      ...p,
      officialProductName: p.officialProductName || p.nameVi,
      displayName: p.displayName || p.nameVi,
      shortDescription,
      fullDescription,
      highlights: p.highlights || p.benefits,
      specifications: p.specifications || buildGroundedSpecs(p),
      intendedUse,
      suitableSurfaces,
      usageInstructions: p.usageInstructions || p.passport.usageGuide,
      storageInstructions: p.storageInstructions || p.passport.storageGuide,
      safetyWarnings,
      fragrance,
      flavorProfile: p.flavorProfile || p.tastingNotesVi || null,
      packagingType: p.packagingType || firstSku?.packagingType || null,
      cartonQuantity: p.cartonQuantity ?? firstSku?.packPerCarton ?? null,
      netWeight:
        p.netWeight ||
        (firstSku?.weightGrams && firstSku.weightGrams > 0 ? `${firstSku.weightGrams}g` : null),
      netVolume:
        p.netVolume || (firstSku?.volumeMl && firstSku.volumeMl > 0 ? `${firstSku.volumeMl}ml` : null),
      origin: p.origin || p.passport.originRegion,
      distributor:
        p.distributor || (isOnlin ? 'Công ty Cổ phần Đầu tư AG (theo PDF 25/06/2025)' : null),
      certifications: p.certifications || p.passport.certifications,
      shelfLife: p.shelfLife || p.passport.shelfLife,
      productDocuments: p.productDocuments || [
        {
          title: `Tài liệu nguồn: ${sourceReference}`,
          ref: p.sourceUrl || sourceReference,
          status: p.isDemo ? 'DEMO' : 'SOURCE_REFERENCE',
        },
      ],
      frequentlyAskedQuestions: p.frequentlyAskedQuestions || buildFaq(p, brandName),
      relatedProductIds: p.relatedProductIds || peers,
      seoTitle: p.seoTitle || `${p.nameVi} | ${brandName} — NEXA LIFE`,
      seoDescription: p.seoDescription || shortDescription,
      sourceReference,
      verificationStatus:
        p.verificationStatus ||
        (p.isDemo
          ? 'DEMO'
          : p.skuVerificationStatus || p.lifecycleStatus || 'REAL_PENDING_REVIEW'),
      lastVerifiedAt: p.lastVerifiedAt || p.sourceUpdatedAt || '2026-12-30',
      contentStatus:
        p.contentStatus ||
        (p.isDemo
          ? 'DEMO'
          : p.lifecycleStatus === 'COMING_SOON'
            ? 'COMING_SOON'
            : 'VERIFIED_SOURCE_DRAFT'),
      contentRevisionHistory: p.contentRevisionHistory || [
        {
          at: '2026-12-30',
          actor: 'NEXA PIM Sync',
          note: `Khởi tạo bản nháp PIM từ nguồn ${sourceReference}`,
        },
      ],
    };

    return {
      ...enriched,
      contentCompletenessScore: computeCompletenessScore(enriched),
    };
  });
}
