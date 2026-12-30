import type { Product, StoreTemplate, StoreTemplateId } from './types.ts';

export const STORE_TEMPLATES: StoreTemplate[] = [
  {
    id: 'general_grocery',
    nameVi: 'Tạp hóa tổng hợp',
    descriptionVi: 'Cửa hàng nhu yếu phẩm hằng ngày kết hợp đồ uống, chăm sóc gia đình và đồ ăn nhẹ.',
    mappedShopType: 'grocery',
    defaultCategories: ['ca-phe-do-uong', 'cham-soc-gia-dinh', 'hat-dinh-duong', 'gao-ngu-coc', 'gia-vi-dau-an'],
    preferredBrandIds: ['br-roar', 'br-onlin', 'br-dnf', 'br-pure'],
    layoutStyle: 'grid_compact',
    featuredGroupLabel: 'Nhu yếu phẩm & sản phẩm hệ sinh thái gợi ý',
    defaultFilters: ['Thương hiệu', 'Ngành hàng', 'Khoảng giá'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
  {
    id: 'apartment_grocery',
    nameVi: 'Tạp hóa chung cư',
    descriptionVi: 'Phục vụ cư dân tòa nhà: giặt xả, rửa chén, cà phê tiện lợi, trái cây sấy và đồ gia đình.',
    mappedShopType: 'grocery',
    defaultCategories: ['cham-soc-gia-dinh', 'ca-phe-do-uong', 'hat-dinh-duong', 'cham-soc-ca-nhan'],
    preferredBrandIds: ['br-onlin', 'br-roar', 'br-dnf', 'br-pure'],
    layoutStyle: 'quick_list',
    featuredGroupLabel: 'Tiện ích cư dân & dùng hằng ngày',
    defaultFilters: ['Thương hiệu', 'Quy cách', 'Tình trạng'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
  {
    id: 'online_grocery',
    nameVi: 'Tạp hóa online',
    descriptionVi: 'Tập trung sản phẩm đóng gói gọn nhẹ, dễ giao vận và thông tin rõ ràng cho khách đặt qua link/QR.',
    mappedShopType: 'personal',
    defaultCategories: ['ca-phe-do-uong', 'hat-dinh-duong', 'cham-soc-ca-nhan', 'combo-thiet-yeu'],
    preferredBrandIds: ['br-roar', 'br-dnf', 'br-pure', 'br-onlin'],
    layoutStyle: 'showcase_featured',
    featuredGroupLabel: 'Dễ chia sẻ & giao hàng gọn nhẹ',
    defaultFilters: ['Thương hiệu', 'Giá tham khảo', 'Có ảnh thật'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
  {
    id: 'office_store',
    nameVi: 'Gian hàng văn phòng',
    descriptionVi: 'Phục vụ pantry công ty: cà phê rang xay/phin, đồ ăn nhẹ sấy Đà Lạt và vệ sinh không gian.',
    mappedShopType: 'office',
    defaultCategories: ['ca-phe-do-uong', 'hat-dinh-duong', 'combo-thiet-yeu', 'cham-soc-gia-dinh'],
    preferredBrandIds: ['br-roar', 'br-dnf', 'br-onlin'],
    preferredSubCategories: ['Sấy giòn', 'Sấy dẻo', 'Combo quà tặng'],
    layoutStyle: 'grid_compact',
    featuredGroupLabel: 'Gợi ý Pantry & Coffee Break',
    defaultFilters: ['Thương hiệu', 'Quy cách lớn', 'Hộp quà'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
  {
    id: 'mom_baby_store',
    nameVi: 'Gian hàng mẹ và bé',
    descriptionVi: 'Ưu tiên dòng chăm sóc gia đình dịu nhẹ, tinh dầu PURE và thực phẩm sấy tự nhiên tham khảo.',
    mappedShopType: 'personal',
    defaultCategories: ['cham-soc-ca-nhan', 'hat-dinh-duong', 'cham-soc-gia-dinh'],
    preferredBrandIds: ['br-pure', 'br-dnf', 'br-onlin'],
    layoutStyle: 'showcase_featured',
    featuredGroupLabel: 'Chăm sóc dịu nhẹ & gia đình nhỏ',
    defaultFilters: ['Thương hiệu', 'Dòng sản phẩm', 'Lưu ý an toàn'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
    complianceNote: 'Không tự gắn tuyên bố y tế hoặc phù hợp tuyệt đối cho trẻ sơ sinh nếu hồ sơ nhà cung cấp chưa xác nhận.',
  },
  {
    id: 'food_store',
    nameVi: 'Gian hàng thực phẩm',
    descriptionVi: 'Tách biệt nhóm thực phẩm & đồ uống (ROAR Coffee, Dalat Natural Food), không trộn hóa mỹ phẩm.',
    mappedShopType: 'grocery',
    defaultCategories: ['ca-phe-do-uong', 'hat-dinh-duong', 'combo-thiet-yeu'],
    preferredBrandIds: ['br-roar', 'br-dnf'],
    layoutStyle: 'showcase_featured',
    featuredGroupLabel: 'Đồ uống & Thực phẩm khô',
    defaultFilters: ['Thương hiệu', 'Kết cấu', 'Quy cách'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
    complianceNote: 'Tuân thủ an toàn thực phẩm: không trộn hóa chất gia dụng trong cùng nhóm thực phẩm/combo ăn uống.',
  },
  {
    id: 'home_care_store',
    nameVi: 'Gian hàng chăm sóc gia đình',
    descriptionVi: 'Chuyên nước giặt xả, rửa chén, lau sàn, tẩy rửa ONLIN (gồm KITTDY & YURI) và tinh dầu không gian PURE.',
    mappedShopType: 'grocery',
    defaultCategories: ['cham-soc-gia-dinh', 'cham-soc-ca-nhan'],
    preferredBrandIds: ['br-onlin', 'br-pure'],
    preferredProductLineIds: ['pl-onlin', 'pl-kittdy', 'pl-yuri'],
    layoutStyle: 'grid_compact',
    featuredGroupLabel: 'Chăm sóc nhà cửa & hương thơm',
    defaultFilters: ['Dòng sản phẩm', 'Hương thơm', 'Dung tích'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
  {
    id: 'gift_store',
    nameVi: 'Gian hàng quà tặng',
    descriptionVi: 'Hộp quà Dalat Natural Food, set quà tinh dầu PURE và cà phê biếu tặng ROAR Coffee.',
    mappedShopType: 'community',
    defaultCategories: ['combo-thiet-yeu', 'ca-phe-do-uong', 'cham-soc-ca-nhan', 'hat-dinh-duong'],
    preferredBrandIds: ['br-dnf', 'br-pure', 'br-roar'],
    preferredSubCategories: ['Combo quà tặng', 'Hộp quà', 'Quà tặng'],
    layoutStyle: 'showcase_featured',
    featuredGroupLabel: 'Set quà & Hộp quà chọn lọc',
    defaultFilters: ['Thương hiệu', 'Mức giá', 'Nhóm quà'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
  {
    id: 'collaborator_store',
    nameVi: 'Gian hàng cộng tác viên',
    descriptionVi: 'Dành cho CTV/Creator chia sẻ bộ sản phẩm yêu thích qua link/QR cá nhân không cần giữ kho.',
    mappedShopType: 'personal',
    defaultCategories: ['ca-phe-do-uong', 'hat-dinh-duong', 'cham-soc-ca-nhan'],
    preferredBrandIds: ['br-roar', 'br-dnf', 'br-pure'],
    layoutStyle: 'showcase_featured',
    featuredGroupLabel: 'Bộ sản phẩm chọn lọc chia sẻ',
    defaultFilters: ['Thương hiệu', 'Khoảng giá', 'Có ảnh thật'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
    complianceNote: 'Chính sách hoa hồng CTV/F1/F2 đang khóa chờ Owner phê duyệt — chưa tính hoa hồng thật.',
  },
  {
    id: 'custom_store',
    nameVi: 'Gian hàng tự thiết kế',
    descriptionVi: 'Tự chọn sản phẩm từ Ecosystem Product Hub và bổ sung sản phẩm riêng của gian hàng.',
    mappedShopType: 'community',
    defaultCategories: [],
    preferredBrandIds: ['br-roar', 'br-onlin', 'br-pure', 'br-dnf'],
    layoutStyle: 'grid_compact',
    featuredGroupLabel: 'Danh mục tự chọn',
    defaultFilters: ['Thương hiệu', 'Ngành hàng', 'Nguồn sản phẩm'],
    recommendedEcosystemPct: 80,
    recommendedCustomPct: 20,
  },
];

export function getStoreTemplateById(id?: string | null): StoreTemplate {
  return STORE_TEMPLATES.find((t) => t.id === id) || STORE_TEMPLATES[0];
}

export function recommendEcosystemProductsForTemplate(
  templateId: StoreTemplateId,
  allProducts: Product[],
  limit = 16,
): Product[] {
  const tpl = getStoreTemplateById(templateId);
  if (templateId === 'custom_store') {
    return allProducts.filter((p) => p.isDemo === false && p.lifecycleStatus !== 'COMING_SOON').slice(0, 8);
  }

  const realCandidates = allProducts.filter(
    (p) => p.isDemo === false && p.lifecycleStatus !== 'COMING_SOON',
  );

  const scored = realCandidates
    .map((p) => {
      let score = 0;
      if (tpl.preferredBrandIds.includes(p.brandId)) {
        score += 4 + Math.max(0, tpl.preferredBrandIds.length - tpl.preferredBrandIds.indexOf(p.brandId));
      }
      if (tpl.preferredProductLineIds && p.productLineId && tpl.preferredProductLineIds.includes(p.productLineId)) {
        score += 3;
      }
      if (tpl.defaultCategories.includes(p.categorySlug)) score += 3;
      if (tpl.preferredSubCategories && p.subCategory && tpl.preferredSubCategories.some((sc) => p.subCategory?.toLowerCase().includes(sc.toLowerCase()))) {
        score += 5;
      }
      if (p.imageUrl) score += 2; // Prioritize real photography
      if (p.isFeatured) score += 1;
      // Strict food/chemical separation for food_store
      if (templateId === 'food_store' && p.brandId === 'br-onlin') score = -100;
      if (templateId === 'home_care_store' && (p.brandId === 'br-roar' || p.brandId === 'br-dnf')) score = -100;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  // Interleave brands evenly for balanced storefront starter mix
  const byBrand = new Map<string, Product[]>();
  for (const { p } of scored) {
    const arr = byBrand.get(p.brandId) || [];
    arr.push(p);
    byBrand.set(p.brandId, arr);
  }
  const picked: Product[] = [];
  let added = true;
  while (picked.length < limit && added) {
    added = false;
    for (const brandId of tpl.preferredBrandIds) {
      const arr = byBrand.get(brandId);
      if (arr && arr.length > 0 && picked.length < limit) {
        picked.push(arr.shift()!);
        added = true;
      }
    }
  }
  return picked;
}
