import type {
  AcademyCourse,
  Brand,
  Category,
  ComboCampaign,
  CommunicationPreferences,
  CommunityEvent,
  CommunityFundLedgerEntry,
  CommunityFundRequest,
  FaqItem,
  FeatureFlags,
  GrowthCampaign,
  GrowthMetricDef,
  InventoryMovement,
  LegalEntity,
  NexaShop,
  NotificationLogEntry,
  Order,
  PartnerApplication,
  Product,
  RewardLedgerEntry,
  RewardPolicyDraft,
  ServiceBooking,
  ServiceCategory,
  ServiceProvider,
  SupplierRecord,
  SupportTicket,
  TokenLabState,
  UserProfile,
  VoucherDef,
  WarehouseHub,
} from './types.ts';
import { ROAR_CATALOG_META, ROAR_CATALOG_PRODUCTS } from './catalog/roarAdapter.ts';
import { PURE_CATALOG_META, PURE_CATALOG_PRODUCTS } from './catalog/pureAdapter.ts';
import { ONLIN_CATALOG_META, ONLIN_CATALOG_PRODUCTS } from './catalog/onlinAdapter.ts';
import { DNF_CATALOG_META, DNF_CATALOG_PRODUCTS } from './catalog/dnfAdapter.ts';
import { enrichCatalogWithPim } from './catalog/pimEnricher.ts';

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  commercialActivated: false,
  realPaymentsEnabled: false,
  indexingEnabled: false,
  f1RewardEnabled: false,
  f2RewardEnabled: false,
  milestoneRewardEnabled: false,
  superVolumeEnabled: false,
  partnerSpecialSettlementEnabled: false,
  coinConversionEnabled: false,
  cashWithdrawalEnabled: false,
  tokenEnabled: false,
  publicIncomeClaimsEnabled: false,
  paidAIEnabled: false,
  externalAutomationsEnabled: false,
  publicMarketplaceActivated: false,
  localServicesActivated: false,
  serviceBookingsEnabled: false,
  selectedFoodOrdersEnabled: false,
  lpgDeliveryEnabled: false,
  mapLocationSharingEnabled: false,
  nexoIntegrationEnabled: false,
  crossEcosystemRewardsEnabled: false,
  tokenIssuanceEnabled: false,
  tokenTransferEnabled: false,
  tokenRedemptionEnabled: false,
  tokenExchangeEnabled: false,
  externalGrowthCampaignsEnabled: false,
  paidAcquisitionEnabled: false,
  communityFundAccrualEnabled: false,
  communityDisbursementEnabled: false,
  realCommunityEventPublishingEnabled: false,
  lifecycleOutboundEnabled: false,
  f2CommercialEnabled: false,
  legacyTransferEnabled: false,
};

export const SEED_LEGAL_ENTITIES: LegalEntity[] = [
  {
    id: 'le-ag-invest',
    legalName: 'Công ty Cổ phần Đầu tư AG',
    shortName: 'AG Invest',
    entityType: 'JOINT_STOCK_COMPANY',
    taxCode: null, // Strictly null until Owner verifies official tax registration
    addressLabel: '285 Cách Mạng Tháng 8, P.12, Q.10, TP.HCM',
    website: 'https://aginvest.vn',
    brandIds: ['br-roar', 'br-onlin'], // ROAR Coffee & ONLIN (incl. KITTDY, YURI) share the same legal entity
    supplierIds: ['sup-ag-invest', 'sup-roar-official'],
    verificationStatus: 'PENDING_VERIFICATION',
    sourceNoteVi: 'Pháp nhân duy nhất sở hữu/phân phối cả thương hiệu ROAR Coffee và ONLIN (gồm dòng KITTDY, YURI) theo xác nhận V3.9 — không tạo pháp nhân trùng lặp hay MST giả.',
  },
  {
    id: 'le-pure-global',
    legalName: 'Công ty Cổ phần Pure Global',
    shortName: 'Pure Global',
    entityType: 'JOINT_STOCK_COMPANY',
    taxCode: null,
    addressLabel: 'Tây Ninh / TP.HCM (chờ đối chiếu ĐKKD)',
    brandIds: ['br-pure'],
    supplierIds: ['sup-pure-global'],
    verificationStatus: 'PENDING_VERIFICATION',
    sourceNoteVi: 'Hồ sơ nguồn PDF 52 trang PURE Oils — chưa xác minh mã số thuế và hợp đồng thương mại.',
  },
  {
    id: 'le-dnf',
    legalName: 'Công ty Cổ phần Chế biến Thực phẩm Đà Lạt Tự Nhiên',
    shortName: 'Dalat Natural Food',
    entityType: 'JOINT_STOCK_COMPANY',
    taxCode: null,
    addressLabel: 'Đức Trọng, Lâm Đồng',
    website: 'https://dalatnaturalfood.vn/',
    brandIds: ['br-dnf'],
    supplierIds: ['sup-dnf'],
    verificationStatus: 'PENDING_VERIFICATION',
    sourceNoteVi: 'Hồ sơ tham chiếu từ website chính thức dalatnaturalfood.vn — không tự nhận phân phối độc quyền.',
  },
];

export const SEED_CATEGORIES: Category[] = [
  { id: 'cat-rice', slug: 'gao-ngu-coc', nameVi: 'Gạo & Ngũ cốc', nameEn: 'Rice & Grains', iconKey: 'Wheat', accentColor: '#168744', descriptionVi: 'Gạo thơm, gạo lứt, ngũ cốc gia đình đóng túi chuẩn quy cách.', descriptionEn: 'Fragrant rice, brown rice, and staple grains.' },
  { id: 'cat-coffee', slug: 'ca-phe-do-uong', nameVi: 'Cà phê & Đồ uống', nameEn: 'Coffee & Drinks', iconKey: 'Coffee', accentColor: '#7C4A27', descriptionVi: 'Cà phê phin, rang xay, hòa tan và thức uống hàng ngày.', descriptionEn: 'Phin coffee, roasted blends, and daily beverages.' },
  { id: 'cat-milk', slug: 'sua-dinh-duong', nameVi: 'Sữa & Dinh dưỡng', nameEn: 'Milk & Nutrition', iconKey: 'Milk', accentColor: '#174A91', descriptionVi: 'Sữa tươi, sữa hạt và thực phẩm bổ sung bữa sáng.', descriptionEn: 'Fresh milk, plant milk, and breakfast nutrition.' },
  { id: 'cat-sugar', slug: 'gia-vi-duong', nameVi: 'Đường & Gia vị', nameEn: 'Sugar & Pantry', iconKey: 'Utensils', accentColor: '#B87A14', descriptionVi: 'Đường mía, nước mắm, dầu ăn và gia vị bếp Việt.', descriptionEn: 'Cane sugar, sauces, cooking oil, and pantry staples.' },
  { id: 'cat-home', slug: 'cham-soc-gia-dinh', nameVi: 'Chăm sóc gia đình', nameEn: 'Home Care', iconKey: 'Sparkles', accentColor: '#0E7490', descriptionVi: 'Nước giặt, nước rửa chén, lau sàn và vệ sinh nhà cửa.', descriptionEn: 'Laundry, dishwashing, and surface care.' },
  { id: 'cat-personal', slug: 'cham-soc-ca-nhan', nameVi: 'Chăm sóc cá nhân', nameEn: 'Personal Care', iconKey: 'Heart', accentColor: '#ED2532', descriptionVi: 'Chăm sóc răng miệng, dầu gội, sữa tắm thiết yếu.', descriptionEn: 'Oral care, shampoo, and everyday personal care.' },
  { id: 'cat-combo', slug: 'combo-thiet-yeu', nameVi: 'Combo thiết yếu', nameEn: 'Essential Bundles', iconKey: 'Package', accentColor: '#0A1D4F', descriptionVi: 'Gói tiêu dùng định kỳ cho gia đình, văn phòng và khu trọ.', descriptionEn: 'Ready bundles for families, offices, and shared rooms.' },
  { id: 'cat-ocop', slug: 'ocop-vung-trong', nameVi: 'OCOP & Vùng trồng', nameEn: 'OCOP & Origin', iconKey: 'Leaf', accentColor: '#166534', descriptionVi: 'Sản phẩm địa phương có truy xuất nguồn gốc chờ xác minh.', descriptionEn: 'Regional specialties pending origin verification.' },
  { id: 'cat-nuts', slug: 'hat-dinh-duong', nameVi: 'Hạt dinh dưỡng', nameEn: 'Nuts & Snacks', iconKey: 'Sparkles', accentColor: '#92400E', descriptionVi: 'Hạt điều, mắc ca, hạnh nhân và chế phẩm từ hạt (snapshot ROAR Coffee).', descriptionEn: 'Cashew, macadamia, almond, and roasted nut snacks.' },
  { id: 'cat-essential-oils', slug: 'tinh-dau-thao-moc', nameVi: 'Tinh dầu & Thảo mộc', nameEn: 'Essential Oils & Herbal', iconKey: 'Leaf', accentColor: '#2D5A27', descriptionVi: 'Tinh dầu thiên nhiên và thảo mộc gia đình (hồ sơ nguồn PURE Oils).', descriptionEn: 'Natural essential oils and herbal products.' },
  { id: 'cat-b2b-raw', slug: 'nguyen-lieu-b2b', nameVi: 'Nguyên liệu B2B', nameEn: 'Industrial Ingredients', iconKey: 'Package', accentColor: '#1E3A5F', descriptionVi: 'Tinh dầu nguyên liệu 1.000ml phục vụ doanh nghiệp và gia công OEM/ODM.', descriptionEn: 'Bulk 1,000ml essential oil ingredients for B2B and OEM/ODM.' },
];

export const SEED_BRANDS: Brand[] = [
  { id: 'br-orya', slug: 'orya-rice', name: 'ORYA Rice', type: 'own_brand_draft', originLabel: 'Đồng bằng sông Cửu Long (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Thương hiệu gạo trong hồ sơ dự án — đang chờ xác minh pháp lý & quy cách.', summaryEn: 'Historical rice brand draft pending verification.', accentColor: '#168744' },
  { id: 'br-roar', slug: 'roar-coffee', name: 'ROAR Coffee', type: 'own_brand_draft', originLabel: 'CTCP Đầu tư AG · Tây Nguyên & Lâm Đồng (Source Snapshot)', verificationStatus: 'SOURCE_SNAPSHOT_PENDING_VERIFICATION', legalEntityId: 'le-ag-invest', summaryVi: `Thương hiệu trực thuộc Công ty Cổ phần Đầu tư AG (không phải pháp nhân độc lập) — ${ROAR_CATALOG_META.productCount} sản phẩm / ${ROAR_CATALOG_META.skuCount} SKU từ snapshot chính thức.`, summaryEn: `Brand under AG Investment JSC (not a standalone legal entity) — ${ROAR_CATALOG_META.productCount} products / ${ROAR_CATALOG_META.skuCount} SKUs staged from source snapshot.`, accentColor: '#5C341D' },
  { id: 'br-830', slug: '830-cafe', name: '830 Cafe', type: 'own_brand_draft', originLabel: 'Lâm Đồng (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Dòng cà phê tiện lợi văn phòng và quán nhỏ — mẫu DEMO.', summaryEn: 'Convenient coffee line for offices and kiosks.', accentColor: '#5C3A21' },
  { id: 'br-cora', slug: 'cora-milk', name: 'CORA Milk', type: 'own_brand_draft', originLabel: 'Mộc Châu (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Sữa dinh dưỡng gia đình trong hồ sơ NEXA — chờ phê duyệt.', summaryEn: 'Family dairy line pending commercial approval.', accentColor: '#174A91' },
  { id: 'br-suvi', slug: 'suvi-sugar', name: 'SUVI Sugar', type: 'own_brand_draft', originLabel: 'Tây Ninh (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Đường mía tinh luyện & đường phèn — dữ liệu DEMO.', summaryEn: 'Refined cane sugar brand draft.', accentColor: '#D6A532' },
  {
    id: 'br-onlin',
    slug: 'onlin',
    name: 'ONLIN',
    type: 'plus_brand_demo',
    originLabel: 'Việt Nam — CTCP Đầu tư AG (PDF tham chiếu 25/06/2025)',
    verificationStatus: 'SOURCE_SNAPSHOT_PENDING_VERIFICATION',
    legalEntityId: 'le-ag-invest',
    summaryVi: `Thương hiệu cấp cao gồm 3 dòng: ONLIN (${ONLIN_CATALOG_META.lineCounts['pl-onlin']} sp), KITTDY (${ONLIN_CATALOG_META.lineCounts['pl-kittdy']} sp) và YURI (${ONLIN_CATALOG_META.lineCounts['pl-yuri']} sp) — tổng ${ONLIN_CATALOG_META.totalCount} dòng PDF tham chiếu, chờ file Excel 05/07/2025.`,
    summaryEn: `Top-level brand with 3 product lines: ONLIN (${ONLIN_CATALOG_META.lineCounts['pl-onlin']}), KITTDY (${ONLIN_CATALOG_META.lineCounts['pl-kittdy']}), and YURI (${ONLIN_CATALOG_META.lineCounts['pl-yuri']}).`,
    accentColor: '#0E7490',
    productLines: [
      { id: 'pl-onlin', slug: 'onlin', name: 'ONLIN', descriptionVi: 'Giặt xả, rửa chén, lau sàn, rửa tay, tẩy rửa, dầu gội & sữa tắm.', accentColor: '#0E7490', itemCount: ONLIN_CATALOG_META.lineCounts['pl-onlin'] },
      { id: 'pl-kittdy', slug: 'kittdy', name: 'KITTDY', descriptionVi: 'Dòng xịt muỗi gia đình 600ml (Không mùi & Hương Chanh) thuộc ONLIN.', accentColor: '#168744', itemCount: ONLIN_CATALOG_META.lineCounts['pl-kittdy'] },
      { id: 'pl-yuri', slug: 'yuri', name: 'YURI', descriptionVi: 'Dòng xịt côn trùng Cam Chanh 600ml thuộc ONLIN.', accentColor: '#B45309', itemCount: ONLIN_CATALOG_META.lineCounts['pl-yuri'] },
    ],
  },
  { id: 'br-pure', slug: 'pure-oils', name: 'PURE Oils', type: 'plus_brand_demo', originLabel: 'Tây Ninh & TP.HCM (Hồ sơ PDF 52 trang)', verificationStatus: 'SOURCE_SNAPSHOT_PENDING_VERIFICATION', legalEntityId: 'le-pure-global', summaryVi: `Tinh dầu thiên nhiên, thảo mộc, PURE Fresh, nguyên liệu B2B & bộ quà (${PURE_CATALOG_META.productCount} SP / ${PURE_CATALOG_META.skuCount} biến thể; chờ ảnh tách nền & SKU gốc).`, summaryEn: `Natural essential oils, herbal care, PURE Fresh, B2B raw oils & gift sets (${PURE_CATALOG_META.productCount} products).`, accentColor: '#2D5A27' },
  {
    id: 'br-dnf',
    slug: 'dalat-natural-food',
    name: 'Dalat Natural Food',
    nameVi: 'Đà Lạt Tự Nhiên',
    code: 'DNF',
    legalEntityId: 'le-dnf',
    type: 'plus_brand_demo',
    originLabel: 'Đức Trọng, Lâm Đồng (dalatnaturalfood.vn)',
    website: 'https://dalatnaturalfood.vn/',
    logoUrl: '/images/dnf/logo-dnf.png',
    foundedYear: 2009,
    verificationStatus: 'SOURCE_SNAPSHOT_PENDING_VERIFICATION',
    summaryVi: `Nông sản sấy nội địa (${DNF_CATALOG_META.productCount} SP / ${DNF_CATALOG_META.skuCount} biến thể): sấy giòn, bánh quy khoai lang Nhật, trái cây sấy dẻo & hộp quà. Giá tham khảo website nguồn, chưa phải phân phối độc quyền.`,
    summaryEn: `Domestic dried agricultural snacks (${DNF_CATALOG_META.productCount} products / ${DNF_CATALOG_META.skuCount} variants) sourced from dalatnaturalfood.vn.`,
    accentColor: '#2F7A4A',
    companyCertifications: DNF_CATALOG_META.companyCertifications,
    productLines: [
      { id: 'pl-dnf-say-gion', slug: 'say-gion', name: 'Sấy giòn & Bánh quy', descriptionVi: 'Chuối Laba, mít, khoai lang, khoai môn, thập cẩm sấy giòn & bánh quy khoai lang Nhật.', accentColor: '#2F7A4A', itemCount: DNF_CATALOG_META.groupCounts.crispyAndCookie },
      { id: 'pl-dnf-say-deo', slug: 'say-deo', name: 'Sấy dẻo', descriptionVi: 'Khoai lang mật, xoài, chanh dây, cà chua, mận & mận nguyên trái sấy dẻo.', accentColor: '#C2410C', itemCount: DNF_CATALOG_META.groupCounts.chewyDried },
      { id: 'pl-dnf-gift', slug: 'combo-qua-tang', name: 'Combo quà tặng', descriptionVi: 'Hộp quà Đà Lạt Tự Nhiên 1.775g.', accentColor: '#B45309', itemCount: DNF_CATALOG_META.groupCounts.giftBox },
    ],
  },
  { id: 'br-neno', slug: 'neno', name: 'NENO', type: 'plus_brand_demo', originLabel: 'Việt Nam (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Nhóm sản phẩm tiêu dùng hàng ngày cho cửa hàng tiện lợi.', summaryEn: 'Everyday household essentials (demo).', accentColor: '#0A1D4F' },
  { id: 'br-yoro', slug: 'yoro', name: 'YORO', type: 'plus_brand_demo', originLabel: 'Việt Nam (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Chăm sóc cá nhân dịu nhẹ cho cả gia đình — mẫu DEMO.', summaryEn: 'Gentle personal care essentials (demo).', accentColor: '#ED2532' },
  { id: 'br-dento', slug: 'dento', name: 'DENTO', type: 'plus_brand_demo', originLabel: 'Việt Nam (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Chăm sóc răng miệng thiết yếu — dữ liệu hồ sơ.', summaryEn: 'Daily oral care products (demo).', accentColor: '#1D4ED8' },
  { id: 'br-ocop', slug: 'ocop-local-demo', name: 'HTX Vùng Trồng (DEMO)', type: 'ocop_demo', originLabel: 'Miền Trung & Mekong (DEMO)', verificationStatus: 'DEMO_PENDING_VERIFICATION', summaryVi: 'Tập hợp đặc sản vùng trồng giả lập để kiểm thử truy xuất Product Passport.', summaryEn: 'Synthetic regional cooperative items for traceability testing.', accentColor: '#166534' },
];

export const SEED_SUPPLIERS: SupplierRecord[] = [
  {
    id: 'sup-roar-official',
    name: 'ROAR Coffee (Source Snapshot)',
    type: 'own_brand_oem',
    region: 'Tây Nguyên / TP.HCM',
    status: 'PENDING_REVIEW',
    contractStatus: 'DRAFT',
    skuCount: ROAR_CATALOG_META.skuCount,
    legalEntity: 'Công ty Cổ phần Đầu tư AG',
    legalEntityId: 'le-ag-invest',
    brandIds: ['br-roar'],
    contactSummary: 'Chờ xác nhận đầu mối ký hợp đồng & bảng giá đại lý',
    moqNote: 'Chờ xác nhận MOQ chính thức từ nhà sản xuất',
    leadTimeNote: 'Chờ xác nhận thời gian giao hàng',
    returnPolicyNote: 'Chờ xác nhận chính sách đổi trả B2B',
    legalDocsStatus: 'PENDING_VERIFICATION',
    priceListStatus: 'WEBSITE_REF_ONLY',
    serviceRegions: ['TP.HCM', 'Toàn quốc (dự kiến)'],
  },
  {
    id: 'sup-pure-global',
    name: 'Công ty CP Pure Global (Hồ sơ PDF)',
    type: 'plus_brand',
    region: 'Tây Ninh / TP.HCM',
    status: 'PENDING_REVIEW',
    contractStatus: 'DRAFT',
    skuCount: PURE_CATALOG_META.skuCount,
    legalEntity: 'Công ty Cổ phần Pure Global',
    legalEntityId: 'le-pure-global',
    brandIds: ['br-pure'],
    contactSummary: 'Chờ xác nhận người liên hệ & email thương mại',
    moqNote: 'Chờ xác nhận MOQ (riêng dòng 1L B2B cần báo giá)',
    leadTimeNote: 'Chờ xác nhận thời gian giao hàng',
    returnPolicyNote: 'Chờ xác nhận chính sách đổi trả B2B',
    legalDocsStatus: 'PARTIAL_PROFILE_ONLY',
    priceListStatus: 'PDF_REF_ONLY',
    serviceRegions: ['Tây Ninh', 'TP.HCM', 'Toàn quốc (dự kiến)'],
  },
  {
    id: 'sup-ag-invest',
    name: 'Công ty CP Đầu tư AG — ONLIN (gồm KITTDY & YURI, PDF tham chiếu)',
    type: 'plus_brand',
    region: 'TP.HCM',
    status: 'PENDING_REVIEW',
    contractStatus: 'DRAFT',
    skuCount: ONLIN_CATALOG_META.totalCount,
    legalEntity: 'Công ty Cổ phần Đầu tư AG',
    legalEntityId: 'le-ag-invest',
    brandIds: ['br-onlin'],
    contactSummary: 'Chờ đối chiếu file Excel gốc BBG_HP_ONLIN_05072025.xlsx',
    moqNote: 'Theo PDF tham chiếu: tùy khu vực (chưa xác minh lại)',
    leadTimeNote: 'Theo PDF tham chiếu: 1–3 ngày làm việc tại TP.HCM (chờ xác nhận)',
    returnPolicyNote: 'Chờ xác nhận chính sách đổi trả B2B',
    legalDocsStatus: 'PARTIAL_PROFILE_ONLY',
    priceListStatus: 'PDF_REF_ONLY',
    serviceRegions: ['TP.HCM', 'Khu vực lân cận (theo thỏa thuận)'],
  },
  {
    id: 'sup-dnf',
    name: 'Công ty CP Chế biến Thực phẩm Đà Lạt Tự Nhiên (Website tham chiếu)',
    type: 'plus_brand',
    region: 'Đức Trọng, Lâm Đồng',
    status: 'PENDING_REVIEW',
    contractStatus: 'DRAFT',
    skuCount: DNF_CATALOG_META.skuCount,
    legalEntity: 'Công ty Cổ phần Chế biến Thực phẩm Đà Lạt Tự Nhiên',
    legalEntityId: 'le-dnf',
    brandIds: ['br-dnf'],
    website: 'https://dalatnaturalfood.vn/',
    contactSummary: 'Chờ xác nhận đầu mối B2B & bảng giá đại lý chính thức',
    moqNote: 'Chờ xác nhận MOQ chính thức từ nhà sản xuất',
    leadTimeNote: 'Chờ xác nhận thời gian giao hàng',
    returnPolicyNote: 'Chờ xác nhận chính sách đổi trả B2B',
    legalDocsStatus: 'PARTIAL_PROFILE_ONLY',
    priceListStatus: 'WEBSITE_REF_ONLY',
    serviceRegions: ['Lâm Đồng', 'TP.HCM', 'Toàn quốc (dự kiến)'],
  },
  { id: 'sup-01', name: 'Nhà máy Lúa Gạo Mekong (DEMO)', type: 'own_brand_oem', region: 'Cần Thơ', status: 'DEMO_ACTIVE', contractStatus: 'DRAFT', skuCount: 12, legalDocsStatus: 'DEMO', priceListStatus: 'DEMO' },
  { id: 'sup-02', name: 'Xưởng Rang Cà Phê Đắk Lắk (DEMO)', type: 'own_brand_oem', region: 'Đắk Lắk', status: 'DEMO_ACTIVE', contractStatus: 'DRAFT', skuCount: 4, legalDocsStatus: 'DEMO', priceListStatus: 'DEMO' },
  { id: 'sup-03', name: 'Đối tác Dinh Dưỡng Sữa Bắc (DEMO)', type: 'own_brand_oem', region: 'Sơn La', status: 'DEMO_ACTIVE', contractStatus: 'DRAFT', skuCount: 8, legalDocsStatus: 'DEMO', priceListStatus: 'DEMO' },
  { id: 'sup-04', name: 'Nhà máy Đường Mía Đông Nam (DEMO)', type: 'plus_brand', region: 'Tây Ninh', status: 'DEMO_ACTIVE', contractStatus: 'DRAFT', skuCount: 8, legalDocsStatus: 'DEMO', priceListStatus: 'DEMO' },
  { id: 'sup-05', name: 'Hóa Mỹ Phẩm Gia Dụng Nam (DEMO)', type: 'plus_brand', region: 'Bình Dương', status: 'DEMO_ACTIVE', contractStatus: 'DRAFT', skuCount: 18, legalDocsStatus: 'DEMO', priceListStatus: 'DEMO' },
  { id: 'sup-06', name: 'HTX Nông Sản OCOP Mẫu (DEMO)', type: 'ocop_coop', region: 'Lâm Đồng', status: 'PENDING_REVIEW', contractStatus: 'DRAFT', skuCount: 8, legalDocsStatus: 'DEMO', priceListStatus: 'DEMO' },
];

export const SEED_WAREHOUSES: WarehouseHub[] = [
  { id: 'wh-hcm', code: 'HUB-HCM-01', name: 'Kho trung tâm TP.HCM (DEMO)', city: 'TP.HCM', region: 'Miền Nam', type: 'central_hub', capacityPct: 68 },
  { id: 'wh-hn', code: 'HUB-HN-01', name: 'Kho vùng Hà Nội (DEMO)', city: 'Hà Nội', region: 'Miền Bắc', type: 'regional_hub', capacityPct: 54 },
  { id: 'wh-dn', code: 'HUB-DN-01', name: 'Trạm trung chuyển Đà Nẵng (DEMO)', city: 'Đà Nẵng', region: 'Miền Trung', type: 'micro_hub', capacityPct: 41 },
];

interface RawProductDef {
  id: string;
  nameVi: string;
  nameEn: string;
  cat: string;
  brand: string;
  sup: string;
  glyph: Product['glyphType'];
  accent: string;
  spec: string;
  unit: 'kg' | 'l' | 'goi' | 'chai' | 'hop' | 'thung' | 'combo';
  v1: { label: string; qty: number; price: number; stock: number };
  v2: { label: string; qty: number; price: number; stock: number };
  featured?: boolean;
  isCombo?: boolean;
  histLabel?: string;
  passportStatus: Product['passport']['verificationStatus'];
  origin: string;
}

const RAW_PRODUCTS: RawProductDef[] = [
  { id: 'p-orya-st25', nameVi: 'Gạo thơm ST25 ORYA (DEMO)', nameEn: 'ORYA ST25 Fragrant Rice (DEMO)', cat: 'gao-ngu-coc', brand: 'br-orya', sup: 'sup-01', glyph: 'rice', accent: '#168744', spec: 'Hạt dài, dẻo thơm tự nhiên', unit: 'kg', v1: { label: 'Túi 5kg', qty: 5, price: 145000, stock: 86 }, v2: { label: 'Túi 10kg', qty: 10, price: 279000, stock: 42 }, featured: true, passportStatus: 'verified_demo', origin: 'Sóc Trăng (DEMO)' },
  { id: 'p-orya-jasmine', nameVi: 'Gạo Jasmine dẻo nhẹ ORYA (DEMO)', nameEn: 'ORYA Jasmine Rice (DEMO)', cat: 'gao-ngu-coc', brand: 'br-orya', sup: 'sup-01', glyph: 'rice', accent: '#1B7F4B', spec: 'Phù hợp bữa cơm hàng ngày', unit: 'kg', v1: { label: 'Túi 5kg', qty: 5, price: 112000, stock: 120 }, v2: { label: 'Bao 25kg', qty: 25, price: 525000, stock: 19 }, passportStatus: 'supplied_unverified', origin: 'An Giang (DEMO)' },
  { id: 'p-orya-brown', nameVi: 'Gạo lứt huyết rồng ORYA (DEMO)', nameEn: 'ORYA Red Brown Rice (DEMO)', cat: 'gao-ngu-coc', brand: 'br-orya', sup: 'sup-01', glyph: 'rice', accent: '#8B3E2F', spec: 'Đóng túi hút chân không', unit: 'kg', v1: { label: 'Túi 2kg', qty: 2, price: 68000, stock: 64 }, v2: { label: 'Túi 5kg', qty: 5, price: 160000, stock: 28 }, passportStatus: 'supplied_unverified', origin: 'Đồng Tháp (DEMO)' },
  { id: 'p-orya-oats', nameVi: 'Yến mạch cán dẹt dinh dưỡng (DEMO)', nameEn: 'Rolled Oats Pantry Pack (DEMO)', cat: 'gao-ngu-coc', brand: 'br-orya', sup: 'sup-01', glyph: 'rice', accent: '#6B7280', spec: 'Bữa sáng nhanh trong 3 phút', unit: 'kg', v1: { label: 'Hộp 500g', qty: 0.5, price: 48000, stock: 75 }, v2: { label: 'Túi 1kg', qty: 1, price: 89000, stock: 40 }, passportStatus: 'unavailable', origin: 'Chờ cập nhật' },
  { id: 'p-830-instant', nameVi: 'Cà phê sữa hòa tan 830 Cafe (DEMO)', nameEn: '830 Cafe 3-in-1 Instant (DEMO)', cat: 'ca-phe-do-uong', brand: 'br-830', sup: 'sup-02', glyph: 'coffee', accent: '#8C5A32', spec: 'Pha nhanh 30 giây, vị cân bằng', unit: 'goi', v1: { label: 'Hộp 20 gói', qty: 20, price: 58000, stock: 130 }, v2: { label: 'Túi 50 gói', qty: 50, price: 135000, stock: 62 }, featured: true, passportStatus: 'verified_demo', origin: 'Lâm Đồng (DEMO)' },
  { id: 'p-830-black', nameVi: 'Cà phê đen đá không đường 830 (DEMO)', nameEn: '830 Black Iced Coffee (DEMO)', cat: 'ca-phe-do-uong', brand: 'br-830', sup: 'sup-02', glyph: 'coffee', accent: '#2D1B12', spec: 'Tiện mang theo đi làm', unit: 'goi', v1: { label: 'Hộp 15 gói', qty: 15, price: 52000, stock: 88 }, v2: { label: 'Combo 2 hộp', qty: 30, price: 99000, stock: 41 }, passportStatus: 'supplied_unverified', origin: 'Lâm Đồng (DEMO)' },
  { id: 'p-cora-uht', nameVi: 'Sữa tươi tiệt trùng CORA Milk (DEMO)', nameEn: 'CORA Fresh UHT Milk (DEMO)', cat: 'sua-dinh-duong', brand: 'br-cora', sup: 'sup-03', glyph: 'milk', accent: '#174A91', spec: 'Ít đường, hộp tiện dụng gia đình', unit: 'l', v1: { label: 'Lốc 4 hộp 1L', qty: 4, price: 142000, stock: 74 }, v2: { label: 'Thùng 12 hộp 1L', qty: 12, price: 412000, stock: 31 }, featured: true, passportStatus: 'verified_demo', origin: 'Mộc Châu (DEMO)' },
  { id: 'p-cora-kids', nameVi: 'Sữa hộp nhỏ CORA 180ml (DEMO)', nameEn: 'CORA 180ml Milk Pack (DEMO)', cat: 'sua-dinh-duong', brand: 'br-cora', sup: 'sup-03', glyph: 'milk', accent: '#2563EB', spec: 'Mang đi học & bữa phụ văn phòng', unit: 'hop', v1: { label: 'Lốc 4 hộp', qty: 4, price: 32000, stock: 210 }, v2: { label: 'Thùng 48 hộp', qty: 48, price: 365000, stock: 24 }, passportStatus: 'supplied_unverified', origin: 'Mộc Châu (DEMO)' },
  { id: 'p-cora-nut', nameVi: 'Sữa hạt hạnh nhân óc chó CORA (DEMO)', nameEn: 'CORA Almond Walnut Milk (DEMO)', cat: 'sua-dinh-duong', brand: 'br-cora', sup: 'sup-03', glyph: 'milk', accent: '#0F766E', spec: 'Ít ngọt, phù hợp ăn lành mạnh', unit: 'l', v1: { label: 'Hộp 1L', qty: 1, price: 49000, stock: 68 }, v2: { label: 'Lốc 4 hộp 1L', qty: 4, price: 186000, stock: 22 }, passportStatus: 'supplied_unverified', origin: 'TP.HCM (DEMO)' },
  { id: 'p-cora-yogurt', nameVi: 'Sữa chua uống lên men tự nhiên (DEMO)', nameEn: 'Drinking Yogurt Pack (DEMO)', cat: 'sua-dinh-duong', brand: 'br-cora', sup: 'sup-03', glyph: 'milk', accent: '#0284C7', spec: 'Vị dâu & nguyên bản', unit: 'chai', v1: { label: 'Lốc 5 chai', qty: 5, price: 29000, stock: 95 }, v2: { label: '2 Lốc 10 chai', qty: 10, price: 56000, stock: 45 }, passportStatus: 'unavailable', origin: 'Chờ cập nhật' },
  { id: 'p-suvi-white', nameVi: 'Đường mía tinh luyện SUVI (DEMO)', nameEn: 'SUVI Refined Cane Sugar (DEMO)', cat: 'gia-vi-duong', brand: 'br-suvi', sup: 'sup-04', glyph: 'sugar', accent: '#D6A532', spec: 'Hạt mịn dễ tan, nấu ăn & pha chế', unit: 'kg', v1: { label: 'Gói 1kg', qty: 1, price: 32000, stock: 165 }, v2: { label: 'Combo 2kg', qty: 2, price: 61000, stock: 79 }, featured: true, passportStatus: 'verified_demo', origin: 'Tây Ninh (DEMO)' },
  { id: 'p-suvi-rock', nameVi: 'Đường phèn vàng tự nhiên SUVI (DEMO)', nameEn: 'SUVI Golden Rock Sugar (DEMO)', cat: 'gia-vi-duong', brand: 'br-suvi', sup: 'sup-04', glyph: 'sugar', accent: '#B45309', spec: 'Ngọt thanh cho nấu chè, trà', unit: 'kg', v1: { label: 'Gói 500g', qty: 0.5, price: 26000, stock: 92 }, v2: { label: 'Gói 1kg', qty: 1, price: 49000, stock: 54 }, passportStatus: 'supplied_unverified', origin: 'Tây Ninh (DEMO)' },
  { id: 'p-suvi-oil', nameVi: 'Dầu ăn thực vật bếp Việt (DEMO)', nameEn: 'Vegetable Cooking Oil (DEMO)', cat: 'gia-vi-duong', brand: 'br-neno', sup: 'sup-04', glyph: 'sugar', accent: '#CA8A04', spec: 'Chiên xào nhẹ mùi, ít khói', unit: 'l', v1: { label: 'Chai 1L', qty: 1, price: 46000, stock: 112 }, v2: { label: 'Chai 2L', qty: 2, price: 89000, stock: 63 }, passportStatus: 'supplied_unverified', origin: 'Bình Dương (DEMO)' },
  { id: 'p-suvi-sauce', nameVi: 'Nước mắm truyền thống 30°N (DEMO)', nameEn: 'Traditional Fish Sauce (DEMO)', cat: 'gia-vi-duong', brand: 'br-ocop', sup: 'sup-06', glyph: 'ocop', accent: '#9A3412', spec: 'Chai thủy tinh giữ hương', unit: 'l', v1: { label: 'Chai 500ml', qty: 0.5, price: 54000, stock: 77 }, v2: { label: 'Cặp 2 chai', qty: 1, price: 102000, stock: 34 }, passportStatus: 'verified_demo', origin: 'Phan Thiết (DEMO)' },
  { id: 'p-onlin-laundry', nameVi: 'Nước giặt xả lưu hương ONLIN (DEMO)', nameEn: 'ONLIN Laundry Detergent (DEMO)', cat: 'cham-soc-gia-dinh', brand: 'br-onlin', sup: 'sup-05', glyph: 'homecare', accent: '#0E7490', spec: 'Dùng cho cả giặt máy cửa trước/trên', unit: 'l', v1: { label: 'Túi 2L', qty: 2, price: 98000, stock: 84 }, v2: { label: 'Can 3.6L', qty: 3.6, price: 162000, stock: 46 }, featured: true, passportStatus: 'verified_demo', origin: 'Bình Dương (DEMO)' },
  { id: 'p-onlin-dish', nameVi: 'Nước rửa chén sả chanh ONLIN (DEMO)', nameEn: 'ONLIN Lemongrass Dishwash (DEMO)', cat: 'cham-soc-gia-dinh', brand: 'br-onlin', sup: 'sup-05', glyph: 'homecare', accent: '#15803D', spec: 'Dịu tay, sạch dầu mỡ nhanh', unit: 'l', v1: { label: 'Chai 750ml', qty: 0.75, price: 34000, stock: 140 }, v2: { label: 'Can 3.2L', qty: 3.2, price: 118000, stock: 51 }, passportStatus: 'supplied_unverified', origin: 'Bình Dương (DEMO)' },
  { id: 'p-onlin-floor', nameVi: 'Nước lau sàn tinh dầu quế ONLIN (DEMO)', nameEn: 'ONLIN Cinnamon Floor Cleaner (DEMO)', cat: 'cham-soc-gia-dinh', brand: 'br-onlin', sup: 'sup-05', glyph: 'homecare', accent: '#0369A1', spec: 'Khô nhanh, hương ấm dịu', unit: 'l', v1: { label: 'Chai 1L', qty: 1, price: 39000, stock: 98 }, v2: { label: 'Can 3.8L', qty: 3.8, price: 119000, stock: 33 }, passportStatus: 'supplied_unverified', origin: 'Bình Dương (DEMO)' },
  { id: 'p-neno-tissue', nameVi: 'Khăn giấy rút NENO 3 lớp (DEMO)', nameEn: 'NENO 3-Ply Facial Tissue (DEMO)', cat: 'cham-soc-gia-dinh', brand: 'br-neno', sup: 'sup-05', glyph: 'homecare', accent: '#1E3A8A', spec: 'Bột giấy nguyên sinh mềm dai', unit: 'goi', v1: { label: 'Lốc 4 gói', qty: 4, price: 49000, stock: 155 }, v2: { label: 'Thùng 16 gói', qty: 16, price: 185000, stock: 29 }, passportStatus: 'verified_demo', origin: 'Long An (DEMO)' },
  { id: 'p-yoro-wash', nameVi: 'Sữa tắm thảo mộc YORO (DEMO)', nameEn: 'YORO Herbal Body Wash (DEMO)', cat: 'cham-soc-ca-nhan', brand: 'br-yoro', sup: 'sup-05', glyph: 'personal', accent: '#BE123C', spec: 'Không khô da, hương nhẹ nhàng', unit: 'l', v1: { label: 'Chai 500ml', qty: 0.5, price: 79000, stock: 81 }, v2: { label: 'Chai 1L', qty: 1, price: 139000, stock: 38 }, featured: true, passportStatus: 'supplied_unverified', origin: 'TP.HCM (DEMO)' },
  { id: 'p-yoro-shampoo', nameVi: 'Dầu gội bưởi & bồ kết YORO (DEMO)', nameEn: 'YORO Pomelo Shampoo (DEMO)', cat: 'cham-soc-ca-nhan', brand: 'br-yoro', sup: 'sup-05', glyph: 'personal', accent: '#9F1239', spec: 'Chăm sóc da đầu hàng ngày', unit: 'l', v1: { label: 'Chai 450ml', qty: 0.45, price: 86000, stock: 69 }, v2: { label: 'Chai 900ml', qty: 0.9, price: 158000, stock: 25 }, passportStatus: 'supplied_unverified', origin: 'TP.HCM (DEMO)' },
  { id: 'p-dento-paste', nameVi: 'Kem đánh răng bạc hà DENTO (DEMO)', nameEn: 'DENTO Mint Toothpaste (DEMO)', cat: 'cham-soc-ca-nhan', brand: 'br-dento', sup: 'sup-05', glyph: 'personal', accent: '#1D4ED8', spec: 'Bảo vệ men răng hàng ngày', unit: 'hop', v1: { label: 'Tuýp 180g', qty: 1, price: 32000, stock: 190 }, v2: { label: 'Bộ 3 tuýp', qty: 3, price: 89000, stock: 72 }, passportStatus: 'verified_demo', origin: 'Đồng Nai (DEMO)' },
  { id: 'p-dento-brush', nameVi: 'Bàn chải lông mềm DENTO (DEMO)', nameEn: 'DENTO Soft Toothbrush (DEMO)', cat: 'cham-soc-ca-nhan', brand: 'br-dento', sup: 'sup-05', glyph: 'personal', accent: '#2563EB', spec: 'Đầu bàn chải mảnh, dịu nướu', unit: 'goi', v1: { label: 'Vỉ 2 cây', qty: 2, price: 29000, stock: 145 }, v2: { label: 'Lốc 6 cây', qty: 6, price: 79000, stock: 58 }, passportStatus: 'unavailable', origin: 'Chờ cập nhật' },
  { id: 'p-ocop-honey', nameVi: 'Mật ong hoa cà phê nguyên chất (DEMO)', nameEn: 'Coffee Blossom Honey (DEMO)', cat: 'ocop-vung-trong', brand: 'br-ocop', sup: 'sup-06', glyph: 'ocop', accent: '#B45309', spec: 'Thu hoạch theo mùa Tây Nguyên', unit: 'l', v1: { label: 'Chai 350ml', qty: 0.35, price: 95000, stock: 52 }, v2: { label: 'Chai 700ml', qty: 0.7, price: 178000, stock: 21 }, passportStatus: 'supplied_unverified', origin: 'Gia Lai (DEMO)' },
  { id: 'p-ocop-tea', nameVi: 'Trà xanh hữu cơ đồi cao (DEMO)', nameEn: 'Highland Green Tea (DEMO)', cat: 'ocop-vung-trong', brand: 'br-ocop', sup: 'sup-06', glyph: 'ocop', accent: '#166534', spec: 'Hũ thiếc bảo quản hương thơm', unit: 'hop', v1: { label: 'Hộp 150g', qty: 1, price: 78000, stock: 64 }, v2: { label: 'Cặp 2 hộp', qty: 2, price: 149000, stock: 30 }, passportStatus: 'verified_demo', origin: 'Thái Nguyên (DEMO)' },
  { id: 'p-ocop-pepper', nameVi: 'Tiêu đen sọ nguyên hạt (DEMO)', nameEn: 'Whole Black Peppercorns (DEMO)', cat: 'ocop-vung-trong', brand: 'br-ocop', sup: 'sup-06', glyph: 'ocop', accent: '#3F3F46', spec: 'Hạt chắc, thơm nồng tự nhiên', unit: 'kg', v1: { label: 'Hũ 150g', qty: 0.15, price: 45000, stock: 74 }, v2: { label: 'Túi 500g', qty: 0.5, price: 129000, stock: 32 }, passportStatus: 'supplied_unverified', origin: 'Chư Sê (DEMO)' },
  { id: 'p-ocop-cashew', nameVi: 'Hạt điều rang muối vỏ lụa (DEMO)', nameEn: 'Roasted Cashew Nuts (DEMO)', cat: 'ocop-vung-trong', brand: 'br-ocop', sup: 'sup-06', glyph: 'ocop', accent: '#92400E', spec: 'Giòn thơm, ít muối', unit: 'kg', v1: { label: 'Hũ 250g', qty: 0.25, price: 79000, stock: 61 }, v2: { label: 'Hũ 500g', qty: 0.5, price: 149000, stock: 29 }, passportStatus: 'verified_demo', origin: 'Bình Phước (DEMO)' },
  { id: 'p-combo-family', nameVi: 'Combo Bếp Gia Đình 4 Người (DEMO)', nameEn: 'Family Pantry Bundle (DEMO)', cat: 'combo-thiet-yeu', brand: 'br-orya', sup: 'sup-01', glyph: 'combo', accent: '#0A1D4F', spec: 'Gạo 5kg + Sữa 4L + Đường 1kg + Nước rửa chén', unit: 'combo', v1: { label: 'Bộ cơ bản', qty: 1, price: 345000, stock: 35 }, v2: { label: 'Bộ tháng (x2 gạo)', qty: 1, price: 479000, stock: 20 }, featured: true, isCombo: true, passportStatus: 'verified_demo', origin: 'Đóng gói HUB-HCM-01 (DEMO)' },
  { id: 'p-combo-office', nameVi: 'Combo Pantry Văn Phòng (DEMO)', nameEn: 'Office Pantry Bundle (DEMO)', cat: 'combo-thiet-yeu', brand: 'br-830', sup: 'sup-02', glyph: 'combo', accent: '#174A91', spec: '830 Cafe + Khăn giấy NENO + Đường SUVI', unit: 'combo', v1: { label: '10-15 người', qty: 1, price: 239000, stock: 28 }, v2: { label: '25-40 người', qty: 1, price: 459000, stock: 16 }, isCombo: true, passportStatus: 'verified_demo', origin: 'Đóng gói HUB-HCM-01 (DEMO)' },
  { id: 'p-combo-room', nameVi: 'Combo Khu Trọ Tiết Kiệm (DEMO)', nameEn: 'Shared Room Essentials (DEMO)', cat: 'combo-thiet-yeu', brand: 'br-neno', sup: 'sup-05', glyph: 'combo', accent: '#168744', spec: 'Gạo 5kg + Giặt xả 2L + DENTO + Khăn giấy', unit: 'combo', v1: { label: 'Gói tiêu chuẩn', qty: 1, price: 289000, stock: 40 }, v2: { label: 'Gói thêm cà phê', qty: 1, price: 349000, stock: 22 }, isCombo: true, passportStatus: 'supplied_unverified', origin: 'Đóng gói HUB-HCM-01 (DEMO)' },
  { id: 'p-deal-hist-1k', nameVi: 'Mẫu chiến dịch dùng thử 1K/9K/19K (CHƯA KÍCH HOẠT)', nameEn: 'Historical 1K/9K/19K Campaign Draft', cat: 'combo-thiet-yeu', brand: 'br-neno', sup: 'sup-05', glyph: 'combo', accent: '#64748B', spec: 'Chỉ lưu hồ sơ tham khảo — không bán thật', unit: 'goi', v1: { label: 'Gói mẫu nghiên cứu', qty: 1, price: 19000, stock: 0 }, v2: { label: 'Gói khảo sát', qty: 1, price: 9000, stock: 0 }, isCombo: true, histLabel: 'HISTORICAL — CHƯA ACTIVE', passportStatus: 'unavailable', origin: 'Dữ liệu hồ sơ' },
];

export const SEED_PRODUCTS: Product[] = enrichCatalogWithPim([
  ...ROAR_CATALOG_PRODUCTS,
  ...PURE_CATALOG_PRODUCTS,
  ...ONLIN_CATALOG_PRODUCTS,
  ...DNF_CATALOG_PRODUCTS,
  ...RAW_PRODUCTS.map((r, idx): Product => ({
  id: r.id,
  slug: r.id.replace('p-', ''),
  nameVi: r.nameVi,
  nameEn: r.nameEn,
  categorySlug: r.cat,
  brandId: r.brand,
  supplierId: r.sup,
  specSummary: r.spec,
  descriptionVi: `${r.nameVi} — ${r.spec}. Dữ liệu sản phẩm phục vụ trải nghiệm PREVIEW DEMO của hệ điều hành tiêu dùng NEXA LIFE. Thông tin nguồn gốc và chứng nhận thực tế sẽ được cập nhật sau khi hoàn tất thẩm định nhà cung cấp.`,
  descriptionEn: `${r.nameEn} — ${r.spec}. Synthetic preview item for the NEXA LIFE S2B2C platform.`,
  benefits: [
    'Hiển thị giá theo đơn vị chuẩn để dễ so sánh',
    'Kiểm tra tồn kho và tổng tiền trực tiếp từ máy chủ',
    'Lưu trữ lịch sử lô hàng trong Product Passport',
  ],
  ingredients: 'Thông tin thành phần chi tiết sẽ hiển thị từ hồ sơ nhà cung cấp đã xác minh (hiện là dữ liệu DEMO).',
  accentColor: r.accent,
  glyphType: r.glyph,
  isCombo: r.isCombo,
  isFeatured: r.featured,
  isDemo: true,
  historicalCampaignLabel: r.histLabel,
  skus: [
    {
      id: `${r.id}-v1`,
      skuCode: `NX-${String(idx * 2 + 1).padStart(3, '0')}`,
      productId: r.id,
      label: r.v1.label,
      priceVnd: r.v1.price,
      unitType: r.unit,
      unitQuantity: r.v1.qty,
      stockQty: r.v1.stock,
      reservedQty: 0,
      weightGrams: 1000,
      costVnd: Math.round(r.v1.price * 0.72),
    },
    {
      id: `${r.id}-v2`,
      skuCode: `NX-${String(idx * 2 + 2).padStart(3, '0')}`,
      productId: r.id,
      label: r.v2.label,
      priceVnd: r.v2.price,
      unitType: r.unit,
      unitQuantity: r.v2.qty,
      stockQty: r.v2.stock,
      reservedQty: 0,
      weightGrams: 2000,
      costVnd: Math.round(r.v2.price * 0.7),
    },
  ],
  passport: {
    verificationStatus: r.passportStatus,
    originRegion: r.origin,
    lotCode: r.passportStatus === 'unavailable' ? 'Chưa có lô xác minh' : `DEMO-LOT-2612-${String(idx + 1).padStart(2, '0')}`,
    shelfLife: r.cat === 'sua-dinh-duong' ? '6–12 tháng kể từ NSX (mẫu)' : '12 tháng nơi khô thoáng (mẫu)',
    storageGuide: 'Bảo quản nơi khô ráo, tránh ánh nắng trực tiếp và độ ẩm cao.',
    usageGuide: 'Xem hướng dẫn trên bao bì chính thức trước khi sử dụng.',
    certifications: r.passportStatus === 'verified_demo' ? ['Hồ sơ thử nghiệm DEMO — không phải chứng nhận thật'] : [],
    returnPolicy: 'Hỗ trợ yêu cầu đổi/trả minh bạch trong vòng 7 ngày đối với lỗi quy cách (theo chính sách khi kích hoạt).',
    lastUpdatedAt: '2026-12-28T09:00:00Z',
    revision: 1,
  },
  })),
]);

export const SEED_COMBOS: ComboCampaign[] = [
  { id: 'cmb-nexa-coffee-break', slug: 'nexa-coffee-break', titleVi: 'NEXA Coffee Break (Nháp)', titleEn: 'NEXA Coffee Break (Draft)', audience: 'office', descriptionVi: 'Phối hợp ROAR Coffee và trái cây/rau củ sấy giòn Dalat Natural Food (tách biệt hoàn toàn hóa chất gia dụng).', status: 'DRAFT_INACTIVE', note: 'Combo đa thương hiệu nháp — chờ Owner duyệt giá & tồn kho thật', productIds: ['roar-1', 'dnf-1016', 'dnf-1023'], bundlePriceVnd: 0, peopleCount: 4 },
  { id: 'cmb-nexa-office-snack', slug: 'nexa-office-snack', titleVi: 'NEXA Office Snack (Nháp)', titleEn: 'NEXA Office Snack (Draft)', audience: 'office', descriptionVi: 'Set ăn nhẹ văn phòng từ Đà Lạt Tự Nhiên: chuối Laba, mít, khoai lang Nhật & thập cẩm sấy giòn.', status: 'DRAFT_INACTIVE', note: 'Combo đa thương hiệu nháp — chưa mở bán', productIds: ['dnf-1016', 'dnf-1017', 'dnf-1021', 'dnf-1023'], bundlePriceVnd: 0, peopleCount: 10 },
  { id: 'cmb-nexa-natural-gift', slug: 'nexa-natural-gift', titleVi: 'NEXA Natural Gift (Nháp)', titleEn: 'NEXA Natural Gift (Draft)', audience: 'personal', descriptionVi: 'Gợi ý quà tặng thiên nhiên kết hợp Hộp quà Đà Lạt Tự Nhiên và tinh dầu PURE Oils (đóng gói ngăn riêng).', status: 'DRAFT_INACTIVE', note: 'Combo quà tặng nháp — cần duyệt quy cách đóng gói an toàn', productIds: ['dnf-1030', 'pure-gift-an-gia'], bundlePriceVnd: 0, peopleCount: 2 },
  { id: 'cmb-nexa-family-snack', slug: 'nexa-family-snack', titleVi: 'NEXA Family Snack (Nháp)', titleEn: 'NEXA Family Snack (Draft)', audience: 'family', descriptionVi: 'Snack gia đình từ trái cây sấy giòn, bánh quy khoai lang Nhật và xoài sấy dẻo Dalat Natural Food.', status: 'DRAFT_INACTIVE', note: 'Combo nháp — chưa mở bán', productIds: ['dnf-1020', 'dnf-1028', 'dnf-1027', 'dnf-1023'], bundlePriceVnd: 0, peopleCount: 4 },
  { id: 'cmb-family-basic', slug: 'gia-dinh-co-ban', titleVi: 'Gia đình 3–4 người (Tuần)', titleEn: 'Family Essentials (Weekly)', audience: 'family', descriptionVi: 'Gạo thơm, sữa tươi, đường mía và nước rửa chén cho nhu cầu bếp hàng tuần.', status: 'DEMO_ACTIVE', note: 'Giá minh họa từ pricebook DEMO', productIds: ['p-orya-st25', 'p-cora-uht', 'p-suvi-white', 'p-onlin-dish'], bundlePriceVnd: 353000, peopleCount: 4 },
  { id: 'cmb-office-pantry', slug: 'van-phong-nho', titleVi: 'Văn phòng 10–20 người', titleEn: 'Small Office Pantry', audience: 'office', descriptionVi: 'Cà phê hòa tan, cà phê phin, khăn giấy rút và đường mía pha chế.', status: 'DEMO_ACTIVE', note: 'Phù hợp mô hình Văn phòng 0 đồng (chưa bao gồm tài trợ)', productIds: ['p-830-instant', 'roar-1', 'p-neno-tissue', 'p-suvi-white'], bundlePriceVnd: 208000, peopleCount: 15 },
  { id: 'cmb-room-student', slug: 'khu-tro-tiet-kiem', titleVi: 'Khu trọ 2–3 bạn', titleEn: 'Shared Room Pack', audience: 'student_room', descriptionVi: 'Đồ dùng thiết yếu gọn nhẹ, tối ưu giá theo đơn vị.', status: 'DEMO_ACTIVE', note: 'Không ép mua thêm, chỉnh sửa tự do', productIds: ['p-orya-jasmine', 'p-onlin-laundry', 'p-dento-paste', 'p-neno-tissue'], bundlePriceVnd: 291000, peopleCount: 2 },
  { id: 'cmb-personal-daily', slug: 'ca-nhan-toi-gian', titleVi: 'Cá nhân tối giản', titleEn: 'Minimal Personal Care', audience: 'personal', descriptionVi: 'Chăm sóc buổi sáng gọn nhẹ với cà phê, sữa hạt, sữa tắm và kem đánh răng.', status: 'DEMO_ACTIVE', note: 'Tùy chỉnh tần suất nhắc mua lại (opt-in)', productIds: ['p-830-black', 'p-cora-nut', 'p-yoro-wash', 'p-dento-paste'], bundlePriceVnd: 212000, peopleCount: 1 },
  { id: 'cmb-breakfast', slug: 'bua-sang-nhanh', titleVi: 'Bữa sáng lành mạnh', titleEn: 'Quick Healthy Breakfast', audience: 'family', descriptionVi: 'Yến mạch, sữa hạt và mật ong hoa cà phê.', status: 'DEMO_ACTIVE', note: 'Gợi ý theo nhu cầu dinh dưỡng cơ bản', productIds: ['p-orya-oats', 'p-cora-nut', 'p-ocop-honey'], bundlePriceVnd: 192000, peopleCount: 2 },
  { id: 'cmb-home-clean', slug: 've-sinh-nha-cua', titleVi: 'Vệ sinh nhà sạch thoáng', titleEn: 'Home Cleaning Trio', audience: 'family', descriptionVi: 'Nước giặt xả, nước rửa chén và lau sàn tinh dầu quế.', status: 'DEMO_ACTIVE', note: 'So sánh trực tiếp đ/lít trước khi chốt', productIds: ['p-onlin-laundry', 'p-onlin-dish', 'p-onlin-floor'], bundlePriceVnd: 171000, peopleCount: 4 },
  { id: 'cmb-ocop-gift', slug: 'qua-vung-trong', titleVi: 'Đặc sản vùng trồng mẫu', titleEn: 'Origin Gift Set (Demo)', audience: 'personal', descriptionVi: 'Trà xanh hữu cơ, hạt điều rang muối và mật ong.', status: 'DEMO_ACTIVE', note: 'Truy xuất vùng trồng mẫu Product Passport', productIds: ['p-ocop-tea', 'p-ocop-cashew', 'p-ocop-honey'], bundlePriceVnd: 252000, peopleCount: 1 },
  { id: 'cmb-hist-1k', slug: 'mau-1k-9k-19k', titleVi: 'Chiến dịch 1K / 9K / 19K (Hồ sơ)', titleEn: 'Historical 1K/9K/19K Draft', audience: 'historical_draft', descriptionVi: 'Ý tưởng dùng thử trong tài liệu lịch sử — hiện ở trạng thái nháp CHƯA KÍCH HOẠT.', status: 'DRAFT_INACTIVE', note: 'Không hiển thị giá khuyến mãi không có căn cứ', productIds: ['p-deal-hist-1k'], bundlePriceVnd: 19000, peopleCount: 1 },
];

export const SEED_VOUCHERS: VoucherDef[] = [
  { code: 'NEXADEMO20K', titleVi: 'Giảm 20.000đ cho đơn mẫu từ 250.000đ', minSubtotalVnd: 250000, discountVnd: 20000, isDemo: true, activeInDemo: true },
  { code: 'GIADINH40K', titleVi: 'Giảm 40.000đ cho đơn combo từ 450.000đ', minSubtotalVnd: 450000, discountVnd: 40000, isDemo: true, activeInDemo: true },
];

function makeSeedPrefs(overrides?: Partial<CommunicationPreferences['channels']> & { offers?: boolean; reorder?: boolean; rewards?: boolean; community?: boolean; cap?: number; updatedAt?: string }): CommunicationPreferences {
  const updatedAt = overrides?.updatedAt || '2026-12-20T08:00:00Z';
  return {
    channels: {
      inApp: overrides?.inApp ?? true,
      email: overrides?.email ?? false,
      zaloOa: overrides?.zaloOa ?? false,
    },
    topics: {
      welcome: true,
      orderUpdates: true,
      personalizedOffers: overrides?.offers ?? false,
      reorderReminders: overrides?.reorder ?? false,
      rewardsUpdates: overrides?.rewards ?? false,
      communityUpdates: overrides?.community ?? false,
    },
    maxMessagesPerWeek: overrides?.cap ?? 3,
    unsubscribedAll: false,
    zaloOaConsentAt: overrides?.zaloOa ? updatedAt : undefined,
    policyVersion: 'CONNECT-CONSENT-1.0',
    updatedAt,
  };
}

export const SEED_USERS: UserProfile[] = [
  {
    id: 'usr-customer-a',
    nexaId: 'NX-26A001',
    name: 'Nguyễn Minh An (DEMO)',
    email: 'khach.a@demo.nexalife.local',
    phone: '0900 000 101',
    roles: ['customer'],
    activeRole: 'customer',
    isDemo: true,
    isVerified: true,
    city: 'TP.HCM',
    district: 'Bình Thạnh',
    primaryNeed: 'family',
    preferredCategories: ['gao-ngu-coc', 'sua-dinh-duong', 'cham-soc-gia-dinh'],
    onboardingCompleted: true,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [
      { id: 'li-a1', provider: 'email_otp', verifiedLabel: 'khach.a@demo.nexalife.local (DEMO)', status: 'DEMO_ONLY', linkedAt: '2026-11-12T08:00:00Z' },
    ],
    referralCode: 'AN-DEMO01',
    consents: { marketing: false, referralAttribution: true, analytics: true, locationSharing: false, reorderReminders: true, updatedAt: '2026-12-20T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: true, zaloOa: false, reorder: true, rewards: true, cap: 3 }),
    createdAt: '2026-11-12T08:00:00Z',
  },
  {
    id: 'usr-customer-b',
    nexaId: 'NX-26A002',
    name: 'Trần Thu Hà (DEMO)',
    email: 'khach.b@demo.nexalife.local',
    phone: '0900 000 102',
    roles: ['customer', 'creator'],
    activeRole: 'customer',
    isDemo: true,
    isVerified: true,
    city: 'TP.HCM',
    district: 'Quận 3',
    primaryNeed: 'personal',
    preferredCategories: ['ca-phe-do-uong', 'ocop-vung-trong'],
    onboardingCompleted: false,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [],
    referralCode: 'HA-DEMO02',
    referredByUserId: 'usr-customer-a',
    consents: { marketing: false, referralAttribution: true, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: '2026-12-19T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, community: true, cap: 2, updatedAt: '2026-12-19T08:00:00Z' }),
    createdAt: '2026-11-18T08:00:00Z',
  },
  {
    id: 'usr-shop-01',
    nexaId: 'NX-26A003',
    name: 'Cô Ba — Tạp hóa Bình Minh (DEMO)',
    email: 'shop.01@demo.nexalife.local',
    phone: '0900 000 201',
    roles: ['customer', 'nexa_shop'],
    activeRole: 'nexa_shop',
    isDemo: true,
    isVerified: true,
    city: 'TP.HCM',
    district: 'Bình Thạnh',
    primaryNeed: 'family',
    onboardingCompleted: true,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [],
    referralCode: 'SHOP01',
    consents: { marketing: false, referralAttribution: true, analytics: true, locationSharing: true, reorderReminders: false, updatedAt: '2026-12-10T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 3, updatedAt: '2026-12-10T08:00:00Z' }),
    createdAt: '2026-10-05T08:00:00Z',
  },
  {
    id: 'usr-supplier-01',
    nexaId: 'NX-26A004',
    name: 'Đại diện Nhà máy Mekong (DEMO)',
    email: 'supplier.01@demo.nexalife.local',
    phone: '0900 000 301',
    roles: ['supplier'],
    activeRole: 'supplier',
    isDemo: true,
    isVerified: true,
    city: 'Cần Thơ',
    district: 'Ninh Kiều',
    onboardingCompleted: true,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [],
    referralCode: 'SUP01',
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: '2026-12-01T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 2, updatedAt: '2026-12-01T08:00:00Z' }),
    createdAt: '2026-09-20T08:00:00Z',
  },
  {
    id: 'usr-warehouse-01',
    nexaId: 'NX-26A005',
    name: 'Điều phối Kho HUB-HCM-01 (DEMO)',
    email: 'warehouse.01@demo.nexalife.local',
    phone: '0900 000 401',
    roles: ['warehouse'],
    activeRole: 'warehouse',
    isDemo: true,
    isVerified: true,
    city: 'TP.HCM',
    district: 'Thủ Đức',
    onboardingCompleted: true,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [],
    referralCode: 'WH01',
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: '2026-12-01T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 2, updatedAt: '2026-12-01T08:00:00Z' }),
    createdAt: '2026-09-21T08:00:00Z',
  },
  {
    id: 'usr-owner-preview',
    nexaId: 'NX-OWNER1',
    name: 'TIM — Owner Preview Persona (DEMO)',
    email: 'taminhnghia.com@gmail.com',
    phone: 'Ẩn trong bản preview',
    roles: ['superadmin', 'admin', 'finance', 'compliance', 'catalog_manager', 'community_manager', 'support'],
    activeRole: 'superadmin',
    isDemo: true,
    isVerified: false,
    isOwnerBootstrap: true,
    ownerVerificationStatus: 'PENDING_SERVER_AUTH_VERIFICATION',
    city: 'TP.HCM',
    district: 'Quận 1',
    onboardingCompleted: true,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [],
    referralCode: 'NEXA-OWNER',
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: '2026-12-28T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 5, updatedAt: '2026-12-28T08:00:00Z' }),
    createdAt: '2026-09-01T08:00:00Z',
  },
  {
    id: 'usr-finance-01',
    nexaId: 'NX-26A007',
    name: 'Kiểm soát Tài chính Checker (DEMO)',
    email: 'finance.checker@demo.nexalife.local',
    phone: '0900 000 501',
    roles: ['finance', 'compliance'],
    activeRole: 'finance',
    isDemo: true,
    isVerified: true,
    city: 'TP.HCM',
    district: 'Quận 1',
    onboardingCompleted: true,
    lastLoginMethod: 'demo_persona',
    linkedIdentities: [],
    referralCode: 'FIN01',
    consents: { marketing: false, referralAttribution: false, analytics: true, locationSharing: false, reorderReminders: false, updatedAt: '2026-12-01T08:00:00Z' },
    communicationPrefs: makeSeedPrefs({ inApp: true, email: false, zaloOa: false, cap: 2, updatedAt: '2026-12-01T08:00:00Z' }),
    createdAt: '2026-09-22T08:00:00Z',
  },
];

export const SEED_SHOPS: NexaShop[] = [
  { id: 'sh-01', slug: 'tap-hoa-binh-minh-demo', ownerUserId: 'usr-shop-01', name: 'Tạp hóa Bình Minh (DEMO)', shopType: 'grocery', district: 'Bình Thạnh', city: 'TP.HCM', ward: 'Phường 14', lat: 10.8035, lng: 106.7012, addressLabel: '124 đường mẫu Nơ Trang Long, Bình Thạnh (Tọa độ tổng hợp)', status: 'APPROVED_DEMO', categories: ['gao-ngu-coc', 'sua-dinh-duong', 'gia-vi-duong', 'cham-soc-gia-dinh'], featuredProductIds: ['p-orya-st25', 'p-cora-uht', 'p-onlin-laundry'], phoneMask: '0900 *** 201', openingHours: '06:30 – 21:30', ordersCountDemo: 42, returningRatePctDemo: 58, createdAt: '2026-10-12T08:00:00Z', isDemo: true },
  { id: 'sh-02', slug: 'van-phong-an-phu-demo', ownerUserId: 'usr-customer-b', name: 'Văn phòng 0đ An Phú (DEMO)', shopType: 'office', district: 'Thủ Đức', city: 'TP.HCM', ward: 'An Phú', lat: 10.7991, lng: 106.7438, addressLabel: 'Khu văn phòng mẫu An Phú, Thủ Đức (Tọa độ tổng hợp)', status: 'APPROVED_DEMO', categories: ['ca-phe-do-uong', 'combo-thiet-yeu'], featuredProductIds: ['p-830-instant', 'p-combo-office'], phoneMask: '0900 *** 202', openingHours: '08:00 – 18:00', ordersCountDemo: 19, returningRatePctDemo: 63, createdAt: '2026-11-01T08:00:00Z', isDemo: true },
  { id: 'sh-03', slug: 'gian-hang-xanh-q3-demo', ownerUserId: 'usr-customer-a', name: 'Góc Xanh Quận 3 (DEMO)', shopType: 'community', district: 'Quận 3', city: 'TP.HCM', ward: 'Phường 7', lat: 10.7812, lng: 106.6884, addressLabel: 'Điểm cộng đồng mẫu Quận 3 (Tọa độ tổng hợp)', status: 'APPROVED_DEMO', categories: ['ocop-vung-trong', 'cham-soc-ca-nhan'], featuredProductIds: ['p-ocop-honey', 'p-ocop-tea', 'p-yoro-wash'], phoneMask: '0900 *** 203', openingHours: '08:00 – 20:00', ordersCountDemo: 27, returningRatePctDemo: 44, createdAt: '2026-11-09T08:00:00Z', isDemo: true },
  { id: 'sh-04', slug: 'tap-hoa-co-tu-draft', ownerUserId: 'usr-customer-a', name: 'Tạp hóa Cô Tư (Bản nháp)', shopType: 'grocery', district: 'Gò Vấp', city: 'TP.HCM', ward: 'Phường 5', lat: 10.8312, lng: 106.6812, addressLabel: 'Đang chờ duyệt địa chỉ (DEMO)', status: 'PENDING_REVIEW', categories: ['gao-ngu-coc', 'gia-vi-duong'], featuredProductIds: ['p-orya-jasmine'], phoneMask: '0900 *** 204', ordersCountDemo: 0, returningRatePctDemo: null, createdAt: '2026-12-26T08:00:00Z', isDemo: true },
  { id: 'sh-05', slug: 'nexa-shop-phu-nhuan-demo', ownerUserId: 'usr-shop-01', name: 'Điểm tiện lợi Phú Nhuận (DEMO)', shopType: 'grocery', district: 'Phú Nhuận', city: 'TP.HCM', ward: 'Phường 9', lat: 10.7995, lng: 106.6789, addressLabel: 'Điểm mẫu đường Hoàng Văn Thụ (Tọa độ tổng hợp)', status: 'APPROVED_DEMO', categories: ['sua-dinh-duong', 'ca-phe-do-uong'], featuredProductIds: ['p-cora-kids', 'roar-1'], phoneMask: '0900 *** 205', openingHours: '07:00 – 22:00', ordersCountDemo: 31, returningRatePctDemo: 52, createdAt: '2026-11-15T08:00:00Z', isDemo: true },
];

export const SEED_PARTNER_APPS: PartnerApplication[] = [
  { id: 'pa-01', applicantUserId: 'usr-customer-a', applicantName: 'Tạp hóa Cô Tư (DEMO)', partnerType: 'nexa_shop_grocery', organizationName: 'Tạp hóa Cô Tư', district: 'Gò Vấp', city: 'TP.HCM', note: 'Có mặt bằng gia đình, muốn đặt QR thử nghiệm.', consentGiven: true, status: 'PENDING_REVIEW', createdAt: '2026-12-26T09:00:00Z' },
  { id: 'pa-02', applicantUserId: 'usr-customer-b', applicantName: 'Trần Thu Hà (DEMO)', partnerType: 'creator_ctv', organizationName: 'Bếp Nhà Hà', district: 'Quận 3', city: 'TP.HCM', note: 'Chia sẻ công thức nấu ăn và trải nghiệm sản phẩm thiết yếu.', consentGiven: true, status: 'PENDING_REVIEW', createdAt: '2026-12-27T11:30:00Z' },
  { id: 'pa-03', applicantUserId: 'usr-supplier-01', applicantName: 'HTX Trà Xanh Lâm Đồng (DEMO)', partnerType: 'supplier', organizationName: 'HTX Trà Xanh mẫu', district: 'Bảo Lộc', city: 'Lâm Đồng', note: 'Đề xuất cung ứng trà xanh đóng hộp và thông tin vùng trồng.', consentGiven: true, status: 'APPROVED_DEMO', reviewReason: 'Duyệt hồ sơ mẫu DEMO', createdAt: '2026-12-10T08:00:00Z', reviewedAt: '2026-12-12T10:00:00Z' },
];

export const SEED_SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'sc-food', slug: 'do-an', nameVi: 'Đồ ăn chọn lọc', nameEn: 'Selected Food', iconKey: 'UtensilsCrossed', txnType: 'SELECTED_FOOD_ORDER', accentColor: '#ED2532' },
  { id: 'sc-barber', slug: 'cat-toc', nameVi: 'Cắt tóc / Barber', nameEn: 'Haircut & Barber', iconKey: 'Scissors', txnType: 'BOOK_APPOINTMENT', accentColor: '#0A1D4F' },
  { id: 'sc-beauty', slug: 'lam-dep', nameVi: 'Làm đẹp & Spa', nameEn: 'Beauty & Spa', iconKey: 'Flower2', txnType: 'BOOK_APPOINTMENT', accentColor: '#BE185D' },
  { id: 'sc-gas', slug: 'goi-gas', nameVi: 'Gọi gas tận nơi', nameEn: 'LPG Gas Delivery', iconKey: 'Flame', txnType: 'REQUEST_DELIVERY', riskNotice: 'Chỉ kết nối đại lý gas có hồ sơ hợp lệ. Trong tình huống rò rỉ khẩn cấp, hãy mở thoáng cửa và gọi hỗ trợ khẩn cấp địa phương.', accentColor: '#EA580C' },
  { id: 'sc-repair', slug: 'sua-chua', nameVi: 'Sửa chữa / Điện lạnh', nameEn: 'Home Repair & AC', iconKey: 'Wrench', txnType: 'REQUEST_QUOTE', riskNotice: 'Báo giá cuối cần được bạn duyệt trước khi thực hiện. Không tự xử lý sự cố điện nguy hiểm.', accentColor: '#174A91' },
  { id: 'sc-clean', slug: 've-sinh-nha', nameVi: 'Vệ sinh nhà cửa', nameEn: 'Home Cleaning', iconKey: 'SprayCan', txnType: 'REQUEST_QUOTE', accentColor: '#0E7490' },
  { id: 'sc-laundry', slug: 'giat-ui', nameVi: 'Giặt ủi địa phương', nameEn: 'Laundry Service', iconKey: 'Shirt', txnType: 'REQUEST_DELIVERY', accentColor: '#168744' },
  { id: 'sc-car', slug: 'cham-soc-xe', nameVi: 'Rửa & Chăm sóc xe', nameEn: 'Vehicle Care', iconKey: 'Car', txnType: 'BOOK_APPOINTMENT', accentColor: '#475569' },
];

export const SEED_SERVICE_PROVIDERS: ServiceProvider[] = [
  {
    id: 'sp-barber-01', slug: 'barber-minh-duc-demo', name: 'Tiệm tóc Minh Đức (DEMO)', categorySlug: 'cat-toc',
    district: 'Bình Thạnh', city: 'TP.HCM', ward: 'Phường 14', lat: 10.8051, lng: 106.7052,
    addressLabel: 'Số mẫu 48 Phan Đăng Lưu, Bình Thạnh (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: true, openingHours: '09:00 – 20:30', ratingDemo: 4.8, reviewsCountDemo: 14, responseSlaLabel: 'Phản hồi ~15 phút (mẫu)',
    descriptionVi: 'Tiệm cắt tóc nam cơ bản, sạch sẽ. Dữ liệu giả lập để trải nghiệm quy trình đặt lịch Phase 2.',
    offerings: [
      { id: 'off-b1', providerId: 'sp-barber-01', titleVi: 'Cắt tóc nam & gội sạch', txnType: 'BOOK_APPOINTMENT', pricingMode: 'FIXED', priceVnd: 90000, durationMinutes: 35, cancelRule: 'Hủy miễn phí trước 2 giờ', availableSlots: ['Hôm nay 14:30', 'Hôm nay 16:00', 'Hôm nay 18:00', 'Ngày mai 10:00'] },
      { id: 'off-b2', providerId: 'sp-barber-01', titleVi: 'Combo cắt + cạo mặt thư giãn', txnType: 'BOOK_APPOINTMENT', pricingMode: 'FIXED', priceVnd: 130000, durationMinutes: 50, cancelRule: 'Hủy miễn phí trước 2 giờ', availableSlots: ['Hôm nay 15:00', 'Hôm nay 17:30', 'Ngày mai 14:00'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-gas-01', slug: 'dai-ly-gas-an-tam-demo', name: 'Đại lý Gas An Tâm (DEMO)', categorySlug: 'goi-gas',
    district: 'Bình Thạnh', city: 'TP.HCM', ward: 'Phường 17', lat: 10.7994, lng: 106.7091,
    addressLabel: 'Điểm giao Gas mẫu Bình Thạnh (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: true, openingHours: '06:30 – 21:00', ratingDemo: 4.7, reviewsCountDemo: 22, responseSlaLabel: 'Kiểm tra an toàn khi lắp đặt (mẫu)',
    safetyNote: 'Chỉ là mô phỏng luồng đặt giao gas. Không phải đại lý khẩn cấp thật.',
    descriptionVi: 'Giao đổi bình gas dân dụng 12kg kèm kiểm tra van/dây theo quy trình mẫu.',
    offerings: [
      { id: 'off-g1', providerId: 'sp-gas-01', titleVi: 'Đổi bình gas gia đình 12kg', txnType: 'REQUEST_DELIVERY', pricingMode: 'FROM', priceVnd: 430000, cancelRule: 'Hủy trước khi tài xế xuất phát', availableSlots: ['Giao trong khung 30–60 phút (chờ xác nhận)', 'Chiều nay 17:00–19:00'] },
      { id: 'off-g2', providerId: 'sp-gas-01', titleVi: 'Kiểm tra dây & van gas định kỳ', txnType: 'REQUEST_QUOTE', pricingMode: 'QUOTE_REQUIRED', cancelRule: 'Chấp thuận báo giá trước khi thay linh kiện', availableSlots: ['Ngày mai 09:00–11:00', 'Ngày mai 14:00–16:00'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-ac-01', slug: 'dien-lanh-tuan-kiet-demo', name: 'Kỹ thuật Điện lạnh Tuấn Kiệt (DEMO)', categorySlug: 'sua-chua',
    district: 'Quận 3', city: 'TP.HCM', ward: 'Phường 6', lat: 10.7834, lng: 106.6915,
    addressLabel: 'Khu vực phục vụ mẫu Quận 3 / Phú Nhuận (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: true, openingHours: '08:00 – 19:00', ratingDemo: null, reviewsCountDemo: 0, responseSlaLabel: 'Báo giá minh bạch trước khi sửa',
    safetyNote: 'Khách luôn kiểm tra và chấp thuận phiên bản báo giá cuối trước khi tiến hành.',
    descriptionVi: 'Vệ sinh, bảo dưỡng và kiểm tra máy lạnh gia đình/văn phòng (dữ liệu mô phỏng).',
    offerings: [
      { id: 'off-r1', providerId: 'sp-ac-01', titleVi: 'Vệ sinh máy lạnh treo tường', txnType: 'REQUEST_QUOTE', pricingMode: 'FROM', priceVnd: 180000, durationMinutes: 45, cancelRule: 'Hủy miễn phí trước khi thợ di chuyển', availableSlots: ['Chiều nay 15:00', 'Ngày mai 09:30', 'Ngày mai 14:00'] },
      { id: 'off-r2', providerId: 'sp-ac-01', titleVi: 'Khảo sát & báo giá sửa máy lạnh', txnType: 'REQUEST_QUOTE', pricingMode: 'QUOTE_REQUIRED', cancelRule: 'Không thu tiền nếu không đồng ý báo giá (mẫu)', availableSlots: ['Hôm nay 16:30', 'Ngày mai 10:30'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-food-01', slug: 'bep-com-nha-demo', name: 'Bếp Cơm Nhà Lành Mạnh (DEMO)', categorySlug: 'do-an',
    district: 'Phú Nhuận', city: 'TP.HCM', ward: 'Phường 9', lat: 10.7978, lng: 106.6782,
    addressLabel: 'Đường mẫu Hoa Sứ, Phú Nhuận (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: true, openingHours: '10:00 – 20:00', ratingDemo: 4.9, reviewsCountDemo: 19, responseSlaLabel: 'Chuẩn bị 20–30 phút (mẫu)',
    descriptionVi: 'Suất ăn gia đình & văn phòng thực đơn rõ calo/thành phần (dữ liệu DEMO).',
    offerings: [
      { id: 'off-f1', providerId: 'sp-food-01', titleVi: 'Suất cơm trưa văn phòng chọn món', txnType: 'SELECTED_FOOD_ORDER', pricingMode: 'FIXED', priceVnd: 55000, cancelRule: 'Hủy trước khi bếp xác nhận', availableSlots: ['Giao trưa 11:30–12:30', 'Giao tối 18:00–19:00'] },
      { id: 'off-f2', providerId: 'sp-food-01', titleVi: 'Mâm cơm gia đình 3–4 người', txnType: 'SELECTED_FOOD_ORDER', pricingMode: 'FIXED', priceVnd: 195000, cancelRule: 'Hủy trước 60 phút', availableSlots: ['Chiều nay 17:30–18:30', 'Ngày mai 11:30–12:30'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-beauty-01', slug: 'moc-spa-demo', name: 'Mộc Spa Gội đầu dưỡng sinh (DEMO)', categorySlug: 'lam-dep',
    district: 'Quận 1', city: 'TP.HCM', ward: 'Đa Kao', lat: 10.7911, lng: 106.6989,
    addressLabel: 'Địa điểm mẫu Quận 1 (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: null, openingHours: 'Kiểm tra với đối tác', ratingDemo: 4.6, reviewsCountDemo: 8, responseSlaLabel: 'Phản hồi ~30 phút (mẫu)',
    descriptionVi: 'Dịch vụ thư giãn thông thường — không thuộc nhóm điều trị y tế.',
    offerings: [
      { id: 'off-bt1', providerId: 'sp-beauty-01', titleVi: 'Gội đầu thảo mộc 60 phút', txnType: 'BOOK_APPOINTMENT', pricingMode: 'FIXED', priceVnd: 165000, durationMinutes: 60, cancelRule: 'Đổi lịch miễn phí trước 3 giờ', availableSlots: ['Hôm nay 16:00', 'Ngày mai 13:30', 'Ngày mai 15:30'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-clean-01', slug: 'sach-nha-demo', name: 'Dịch vụ Vệ sinh Nhà Sạch (DEMO)', categorySlug: 've-sinh-nha',
    district: 'Thủ Đức', city: 'TP.HCM', ward: 'An Phú', lat: 10.8022, lng: 106.741,
    addressLabel: 'Đội vệ sinh mẫu Thủ Đức (Tọa độ tổng hợp)', verificationStatus: 'PENDING_REVIEW',
    isOpenNow: true, openingHours: '07:30 – 18:00', ratingDemo: null, reviewsCountDemo: 0, responseSlaLabel: 'Báo giá theo diện tích',
    descriptionVi: 'Vệ sinh căn hộ theo giờ hoặc tổng vệ sinh cuối tuần.',
    offerings: [
      { id: 'off-c1', providerId: 'sp-clean-01', titleVi: 'Dọn dẹp nhà cơ bản 3 giờ', txnType: 'REQUEST_QUOTE', pricingMode: 'FROM', priceVnd: 240000, durationMinutes: 180, cancelRule: 'Hủy trước 4 giờ', availableSlots: ['Thứ 7 08:30', 'Chủ nhật 09:00'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-laundry-01', slug: 'giat-ui-xanh-demo', name: 'Tiệm Giặt ủi Xanh (DEMO)', categorySlug: 'giat-ui',
    district: 'Bình Thạnh', city: 'TP.HCM', ward: 'Phường 25', lat: 10.8005, lng: 106.7165,
    addressLabel: 'Điểm mẫu đường D2 cũ (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: true, openingHours: '07:00 – 21:00', ratingDemo: 4.5, reviewsCountDemo: 11, responseSlaLabel: 'Nhận trả trong 24h (mẫu)',
    descriptionVi: 'Giặt sấy theo kg, nhận và giao tận cửa khu vực Bình Thạnh.',
    offerings: [
      { id: 'off-l1', providerId: 'sp-laundry-01', titleVi: 'Giặt sấy gấp gọn (tính theo kg)', txnType: 'REQUEST_DELIVERY', pricingMode: 'FROM', priceVnd: 25000, cancelRule: 'Hủy trước khi cân nhận đồ', availableSlots: ['Nhận hôm nay 17:00', 'Nhận sáng mai 08:30'] },
    ],
    isDemo: true,
  },
  {
    id: 'sp-car-01', slug: 'cham-soc-xe-an-binh-demo', name: 'Rửa xe & Chăm sóc An Bình (DEMO)', categorySlug: 'cham-soc-xe',
    district: 'Quận 7', city: 'TP.HCM', ward: 'Tân Phong', lat: 10.7324, lng: 106.7062,
    addressLabel: 'Khu mẫu Quận 7 (Tọa độ tổng hợp)', verificationStatus: 'DEMO_SYNTHETIC',
    isOpenNow: true, openingHours: '07:30 – 19:30', ratingDemo: 4.7, reviewsCountDemo: 9, responseSlaLabel: 'Giữ slot khi đối tác duyệt',
    descriptionVi: 'Rửa xe máy, ô tô và vệ sinh nội thất cơ bản.',
    offerings: [
      { id: 'off-car1', providerId: 'sp-car-01', titleVi: 'Rửa xe & hút bụi nội thất', txnType: 'BOOK_APPOINTMENT', pricingMode: 'FIXED', priceVnd: 120000, durationMinutes: 45, cancelRule: 'Hủy trước 1 giờ', availableSlots: ['Hôm nay 15:30', 'Ngày mai 09:00', 'Ngày mai 14:30'] },
    ],
    isDemo: true,
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord-1001', orderCode: 'NX2612-1001', customerId: 'usr-customer-a', customerName: 'Nguyễn Minh An (DEMO)', shopSlug: 'tap-hoa-binh-minh-demo',
    items: [
      { skuId: 'p-orya-st25-v1', productId: 'p-orya-st25', productName: 'Gạo thơm ST25 ORYA (DEMO)', skuLabel: 'Túi 5kg', quantity: 1, unitPriceVnd: 145000, costVnd: 104400, lineTotalVnd: 145000 },
      { skuId: 'p-cora-uht-v1', productId: 'p-cora-uht', productName: 'Sữa tươi tiệt trùng CORA Milk (DEMO)', skuLabel: 'Lốc 4 hộp 1L', quantity: 1, unitPriceVnd: 142000, costVnd: 102240, lineTotalVnd: 142000 },
    ],
    subtotalVnd: 287000, voucherCode: 'NEXADEMO20K', voucherDiscountVnd: 20000, shippingFeeVnd: 25000, totalVnd: 292000,
    status: 'COMPLETED', paymentStatus: 'PAID_SIMULATED', paymentIdempotencyKeys: ['pay-seed-1001'],
    shippingAddress: { recipient: 'Nguyễn Minh An', phone: '0900 000 101', street: '45 đường mẫu Điện Biên Phủ', ward: 'Phường 15', district: 'Bình Thạnh', city: 'TP.HCM' },
    trackingCode: '3PL-DEMO-1001', carrierAdapter: 'manual_demo', createdAt: '2026-12-18T09:15:00Z', updatedAt: '2026-12-20T16:40:00Z',
    events: [
      { at: '2026-12-18T09:15:00Z', status: 'PENDING_PAYMENT', note: 'Tạo đơn DEMO từ giỏ hàng', actor: 'usr-customer-a' },
      { at: '2026-12-18T09:16:00Z', status: 'PAID_SIMULATED', note: 'Thanh toán mô phỏng thành công', actor: 'payment_simulator' },
      { at: '2026-12-19T08:00:00Z', status: 'SHIPPED', note: 'Bàn giao vận chuyển thủ công DEMO', actor: 'usr-warehouse-01' },
      { at: '2026-12-20T16:40:00Z', status: 'COMPLETED', note: 'Hoàn tất giao nhận mô phỏng', actor: 'system_demo' },
    ],
    isDemo: true,
  },
  {
    id: 'ord-1002', orderCode: 'NX2612-1002', customerId: 'usr-customer-a', customerName: 'Nguyễn Minh An (DEMO)',
    items: [
      { skuId: 'p-roar-phin-v2', productId: 'p-roar-phin', productName: 'Cà phê phin truyền thống ROAR (DEMO)', skuLabel: 'Gói 500g', quantity: 1, unitPriceVnd: 129000, costVnd: 90300, lineTotalVnd: 129000 },
      { skuId: 'p-onlin-laundry-v1', productId: 'p-onlin-laundry', productName: 'Nước giặt xả lưu hương ONLIN (DEMO)', skuLabel: 'Túi 2L', quantity: 1, unitPriceVnd: 98000, costVnd: 70560, lineTotalVnd: 98000 },
    ],
    subtotalVnd: 227000, voucherDiscountVnd: 0, shippingFeeVnd: 25000, totalVnd: 252000,
    status: 'SHIPPED', paymentStatus: 'PAID_SIMULATED', paymentIdempotencyKeys: ['pay-seed-1002'],
    shippingAddress: { recipient: 'Nguyễn Minh An', phone: '0900 000 101', street: '45 đường mẫu Điện Biên Phủ', ward: 'Phường 15', district: 'Bình Thạnh', city: 'TP.HCM' },
    trackingCode: '3PL-DEMO-1002', carrierAdapter: 'nexa_3pl_sim', createdAt: '2026-12-27T10:00:00Z', updatedAt: '2026-12-28T07:30:00Z',
    events: [
      { at: '2026-12-27T10:00:00Z', status: 'PENDING_PAYMENT', note: 'Tạo đơn DEMO', actor: 'usr-customer-a' },
      { at: '2026-12-27T10:01:00Z', status: 'PAID_SIMULATED', note: 'Thanh toán mô phỏng', actor: 'payment_simulator' },
      { at: '2026-12-28T07:30:00Z', status: 'SHIPPED', note: 'Đang giao (mô phỏng)', actor: 'usr-warehouse-01' },
    ],
    isDemo: true,
  },
  {
    id: 'ord-1003', orderCode: 'NX2612-1003', customerId: 'usr-customer-b', customerName: 'Trần Thu Hà (DEMO)', shopSlug: 'gian-hang-xanh-q3-demo',
    items: [
      { skuId: 'p-combo-family-v1', productId: 'p-combo-family', productName: 'Combo Bếp Gia Đình 4 Người (DEMO)', skuLabel: 'Bộ cơ bản', quantity: 1, unitPriceVnd: 345000, costVnd: 248400, lineTotalVnd: 345000 },
    ],
    subtotalVnd: 345000, voucherDiscountVnd: 0, shippingFeeVnd: 0, totalVnd: 345000,
    status: 'PREPARING', paymentStatus: 'PAID_SIMULATED', paymentIdempotencyKeys: ['pay-seed-1003'],
    shippingAddress: { recipient: 'Trần Thu Hà', phone: '0900 000 102', street: '18 đường mẫu Võ Văn Tần', ward: 'Phường 6', district: 'Quận 3', city: 'TP.HCM' },
    carrierAdapter: 'manual_demo', createdAt: '2026-12-28T14:20:00Z', updatedAt: '2026-12-28T15:00:00Z',
    events: [
      { at: '2026-12-28T14:20:00Z', status: 'PENDING_PAYMENT', note: 'Tạo đơn DEMO', actor: 'usr-customer-b' },
      { at: '2026-12-28T14:21:00Z', status: 'PAID_SIMULATED', note: 'Thanh toán mô phỏng', actor: 'payment_simulator' },
      { at: '2026-12-28T15:00:00Z', status: 'PREPARING', note: 'Kho giữ hàng & đóng gói', actor: 'usr-warehouse-01' },
    ],
    isDemo: true,
  },
];

export const SEED_REWARD_LEDGER: RewardLedgerEntry[] = [
  { id: 'rl-01', eventId: 'evt-rw-1001', idempotencyKey: 'rw:ord-1001:consumer', userId: 'usr-customer-a', unit: 'POINT', direction: 'CREDIT', amount: 287, status: 'AVAILABLE', sourceType: 'PURCHASE_SIM', sourceRef: 'NX2612-1001', policyVersion: 'DRAFT-SIM-0.1', reasonVi: 'Điểm mô phỏng từ đơn hàng hoàn tất (chưa có giá trị tiền tệ).', reasonEn: 'Simulated points from completed order (no cash value).', createdAt: '2026-12-20T16:41:00Z' },
  { id: 'rl-02', eventId: 'evt-rw-1002', idempotencyKey: 'rw:ord-1002:consumer', userId: 'usr-customer-a', unit: 'POINT', direction: 'CREDIT', amount: 227, status: 'PENDING', sourceType: 'PURCHASE_SIM', sourceRef: 'NX2612-1002', policyVersion: 'DRAFT-SIM-0.1', reasonVi: 'Đang chờ giao hàng & hết kỳ hoàn trả (mô phỏng).', reasonEn: 'Pending delivery & return window (simulated).', eligibleAt: '2027-01-04', createdAt: '2026-12-27T10:02:00Z' },
  { id: 'rl-03', eventId: 'evt-rw-rev-1', idempotencyKey: 'rw:ord-0998:rev', userId: 'usr-customer-a', unit: 'POINT', direction: 'DEBIT', amount: 40, status: 'REVERSED', sourceType: 'REVERSAL', sourceRef: 'NX2612-0998', policyVersion: 'DRAFT-SIM-0.1', reasonVi: 'Thu hồi điểm do hoàn trả một phần đơn mẫu.', reasonEn: 'Reversed due to partial demo return.', createdAt: '2026-12-15T11:00:00Z' },
  { id: 'rl-04', eventId: 'evt-rw-1003', idempotencyKey: 'rw:ord-1003:consumer', userId: 'usr-customer-b', unit: 'POINT', direction: 'CREDIT', amount: 345, status: 'PENDING', sourceType: 'PURCHASE_SIM', sourceRef: 'NX2612-1003', policyVersion: 'DRAFT-SIM-0.1', reasonVi: 'Chờ hoàn tất giao nhận (mô phỏng).', reasonEn: 'Awaiting completed delivery (simulated).', createdAt: '2026-12-28T14:22:00Z' },
];

export const SEED_REWARD_POLICIES: RewardPolicyDraft[] = [
  { id: 'pol-draft-01', version: 'DRAFT-SIM-0.1', title: 'Chính sách điểm tiêu dùng cơ bản (NHÁP)', status: 'DRAFT_SIMULATION', governance: 'PENDING_APPROVAL', f1RatePct: 0, f2RatePct: 0, consumerPointPct: 1, budgetCapVnd: 50000000, authorId: 'usr-owner-preview', note: 'Chỉ dùng mô phỏng sandbox. Tỷ lệ thật chưa được TIM phê duyệt.', createdAt: '2026-12-01T08:00:00Z' },
  { id: 'pol-hist-6-2', version: 'HISTORICAL-6-2', title: 'Phương án lịch sử F1 6% / F2 2% (KHÔNG HIỆU LỰC)', status: 'HISTORICAL_REFERENCE', governance: 'HISTORICAL', f1RatePct: 6, f2RatePct: 2, consumerPointPct: 0, budgetCapVnd: 0, authorId: 'usr-owner-preview', note: 'Lưu trữ hồ sơ cũ để tham khảo. Tuyệt đối KHÔNG cộng dồn hoặc tự động kích hoạt.', createdAt: '2026-10-01T08:00:00Z' },
  { id: 'pol-hist-35', version: 'HISTORICAL-35-24M', title: 'Điều khoản đối tác riêng 35%/24 tháng (TÁCH BIỆT)', status: 'HISTORICAL_REFERENCE', governance: 'HISTORICAL', f1RatePct: 0, f2RatePct: 0, consumerPointPct: 0, budgetCapVnd: 0, authorId: 'usr-owner-preview', note: 'Thỏa thuận đối tác riêng cần hợp đồng và kiểm toán; KHÔNG phải chính sách tiêu dùng đại trà.', createdAt: '2026-10-02T08:00:00Z' },
];

export const SEED_BOOKINGS: ServiceBooking[] = [
  {
    id: 'bk-01', bookingCode: 'SV2612-01', customerId: 'usr-customer-a', customerName: 'Nguyễn Minh An (DEMO)',
    providerId: 'sp-ac-01', providerName: 'Kỹ thuật Điện lạnh Tuấn Kiệt (DEMO)', offeringId: 'off-r2', offeringTitle: 'Khảo sát & báo giá sửa máy lạnh',
    txnType: 'REQUEST_QUOTE', status: 'QUOTE_SENT', requestedSlot: 'Ngày mai 10:30', areaLabel: 'Bình Thạnh, TP.HCM',
    note: 'Máy lạnh phòng khách kém lạnh, cần kiểm tra và báo giá trước.', consentShared: true,
    quoteVersions: [{ version: 1, amountVnd: 320000, note: 'Kiểm tra + vệ sinh dàn nóng/lạnh & nạp bổ sung gas cơ bản (mẫu)', createdAt: '2026-12-28T10:15:00Z' }],
    createdAt: '2026-12-28T09:30:00Z', updatedAt: '2026-12-28T10:15:00Z', isDemo: true,
  },
  {
    id: 'bk-02', bookingCode: 'SV2612-02', customerId: 'usr-customer-a', customerName: 'Nguyễn Minh An (DEMO)',
    providerId: 'sp-barber-01', providerName: 'Tiệm tóc Minh Đức (DEMO)', offeringId: 'off-b1', offeringTitle: 'Cắt tóc nam & gội sạch',
    txnType: 'BOOK_APPOINTMENT', status: 'CONFIRMED_DEMO', requestedSlot: 'Hôm nay 16:00', areaLabel: 'Bình Thạnh, TP.HCM',
    note: 'Cắt gọn kiểu công sở', consentShared: true,
    quoteVersions: [{ version: 1, amountVnd: 90000, note: 'Giá niêm yết DEMO', createdAt: '2026-12-28T08:00:00Z', acceptedAt: '2026-12-28T08:00:00Z' }],
    createdAt: '2026-12-28T08:00:00Z', updatedAt: '2026-12-28T08:05:00Z', isDemo: true,
  },
];

export const SEED_MOVEMENTS: InventoryMovement[] = [
  { id: 'mv-01', skuId: 'p-orya-st25-v1', skuCode: 'NX-001', hubCode: 'HUB-HCM-01', type: 'INBOUND', qtyDelta: 100, ref: 'PO-DEMO-01', actor: 'usr-supplier-01', createdAt: '2026-12-10T08:00:00Z' },
  { id: 'mv-02', skuId: 'p-orya-st25-v1', skuCode: 'NX-001', hubCode: 'HUB-HCM-01', type: 'SHIPPED', qtyDelta: -14, ref: 'NX2612-1001', actor: 'usr-warehouse-01', createdAt: '2026-12-19T08:00:00Z' },
  { id: 'mv-03', skuId: 'p-cora-uht-v1', skuCode: 'NX-017', hubCode: 'HUB-HCM-01', type: 'INBOUND', qtyDelta: 90, ref: 'PO-DEMO-02', actor: 'usr-warehouse-01', createdAt: '2026-12-12T08:00:00Z' },
];

export const SEED_ACADEMY: AcademyCourse[] = [
  {
    id: 'ac-01', slug: 'nexa-s2b2c-basics', titleVi: 'Hiểu đúng mô hình NEXA S2B2C trong 5 phút', titleEn: 'Understanding NEXA S2B2C in 5 Minutes',
    audience: 'customer', durationMinutes: 5,
    lessons: [
      { id: 'l1', titleVi: '1. S - B - C là gì?', bodyVi: 'S (NEXA) tổ chức nguồn cung, nền tảng và đối soát. B là điểm bán/đối tác (tạp hóa, văn phòng, CTV, nhà cung cấp). C là người tiêu dùng.' },
      { id: 'l2', titleVi: '2. Không ép mua hay tuyển người', bodyVi: 'NEXA ưu tiên giá trị tiêu dùng hàng hóa thực tế. Người mua có thể chia sẻ tự nguyện, không bao giờ bị buộc đặt cọc hay mua hàng để nhận quyền lợi.' },
    ],
    quiz: { questionVi: 'Nguồn hình thành quyền lợi hợp lệ trong NEXA đến từ đâu?', options: ['Tiền đăng ký tài khoản mới', 'Giao dịch hàng hóa/dịch vụ thực tế đủ điều kiện theo ngân sách', 'Cam kết sinh lời cố định'], correctIndex: 1 },
  },
  {
    id: 'ac-02', slug: 'nexa-shop-launch', titleVi: 'Vận hành gian hàng số NEXA Shop & QR minh bạch', titleEn: 'Launching Your NEXA Shop & QR',
    audience: 'nexa_shop', durationMinutes: 8,
    lessons: [
      { id: 'l1', titleVi: '1. Tạo bản nháp và chờ duyệt', bodyVi: 'Điểm bán tạo nháp gian hàng, xem trước QR DEMO. Chỉ sau khi được phê duyệt, gian hàng mới hiển thị công khai.' },
      { id: 'l2', titleVi: '2. Chia sẻ có sự đồng ý', bodyVi: 'Dùng nút chia sẻ hoặc đặt QR tại quầy; không spam tin nhắn hoặc hứa hẹn thu nhập cho khách.' },
    ],
    quiz: { questionVi: 'Gian hàng nháp NEXA Shop có hiển thị công khai ngay lập tức không?', options: ['Có, tự động duyệt ngay', 'Không, phải được kiểm duyệt trước khi publish'], correctIndex: 1 },
  },
  {
    id: 'ac-03', slug: 'product-passport-guide', titleVi: 'Đọc hiểu Product Passport & so sánh giá theo đơn vị', titleEn: 'Reading Product Passport & Unit Prices',
    audience: 'customer', durationMinutes: 4,
    lessons: [
      { id: 'l1', titleVi: '1. Phân biệt trạng thái xác minh', bodyVi: 'Hồ sơ phân biệt rõ: xác minh DEMO, nhà cung cấp tự khai chưa kiểm chứng, và chưa có dữ liệu.' },
      { id: 'l2', titleVi: '2. So sánh theo đ/kg và đ/lít', bodyVi: 'Dùng tính năng So sánh để xem chi phí thực tế trên cùng một đơn vị đo lường thay vì chỉ nhìn giá gói.' },
    ],
    quiz: { questionVi: 'Khi một sản phẩm chưa có chứng nhận xác thực, NEXA hiển thị thế nào?', options: ['Tự gắn huy hiệu xanh để dễ bán', 'Ghi trung thực trạng thái chưa có hoặc chờ xác minh'], correctIndex: 1 },
  },
];

export const SEED_COMMUNITY_EVENTS: CommunityEvent[] = [
  { id: 'ev-01', slug: 'workshop-tieu-dung-thong-minh', titleVi: 'Workshop: Lập giỏ hàng gia đình tối ưu theo đơn vị giá', category: 'workshop', dateLabel: '18/01/2027 · 09:00–11:00', locationLabel: 'TP.HCM (Địa điểm mẫu DEMO)', capacity: 40, registeredCountDemo: 18, estimatedBudgetVnd: 4500000, status: 'DEMO_OPEN', descriptionVi: 'Buổi chia sẻ thực hành cách đọc nhãn thành phần, tính giá đ/kg, đ/lít và hạn chế lãng phí thực phẩm. Hoàn toàn miễn phí, không yêu cầu mua hàng.', isFreeToJoin: true },
  { id: 'ev-02', slug: 'tap-huan-nexa-shop-0d', titleVi: 'Tập huấn đặt QR & chăm sóc khách quay lại cho tạp hóa', category: 'shop_training', dateLabel: '25/01/2027 · 14:00–16:00', locationLabel: 'Online / TP.HCM (DEMO)', capacity: 60, registeredCountDemo: 26, estimatedBudgetVnd: 3200000, status: 'DEMO_OPEN', descriptionVi: 'Hướng dẫn chủ điểm bán cách tư vấn nhẹ nhàng, quản lý đơn hàng số và hỗ trợ khách quay lại.', isFreeToJoin: true },
  { id: 'ev-03', slug: 'cuoi-tuan-xanh-binh-thanh', titleVi: 'Ngày cuối tuần xanh: Thu gom vỏ bao bì tái chế', category: 'environment', dateLabel: '02/02/2027 · 07:30–10:00', locationLabel: 'Công viên mẫu Bình Thạnh (DEMO)', capacity: 80, registeredCountDemo: 34, estimatedBudgetVnd: 6000000, status: 'DEMO_OPEN', descriptionVi: 'Hoạt động cộng đồng tự nguyện, đo kết quả bằng khối lượng bao bì thu gom có biên nhận.', isFreeToJoin: true, evidenceNote: 'Dữ liệu sự kiện mẫu DEMO' },
  { id: 'ev-04', slug: 'trai-nghiem-ocop-demo', titleVi: 'Trải nghiệm sản phẩm OCOP vùng trồng', category: 'product_tasting', dateLabel: '15/02/2027 · 09:00–12:00', locationLabel: 'Quận 3 (DEMO)', capacity: 50, registeredCountDemo: 12, estimatedBudgetVnd: 5000000, status: 'DRAFT', descriptionVi: 'Gặp gỡ đại diện hợp tác xã và tìm hiểu quy trình truy xuất Product Passport.', isFreeToJoin: true },
];

export const SEED_FUND_LEDGER: CommunityFundLedgerEntry[] = [
  { id: 'fl-01', eventId: 'fund-init-q4', period: '2026-Q4', type: 'ALLOCATION_SIM', amountVnd: 25000000, policyVersion: 'DRAFT-FUND-0.1', actor: 'usr-finance-01', approver: 'usr-owner-preview', reason: 'Mô phỏng ngân sách quỹ từ lợi nhuận thương mại ròng đủ điều kiện (không phải tiền thật).', createdAt: '2026-12-01T09:00:00Z' },
  { id: 'fl-02', eventId: 'fund-ev-01', period: '2026-Q4', type: 'COMMITMENT_SIM', amountVnd: 4500000, policyVersion: 'DRAFT-FUND-0.1', actor: 'usr-owner-preview', approver: 'usr-finance-01', reason: 'Tạm giữ ngân sách cho Workshop tiêu dùng thông minh (DEMO).', createdAt: '2026-12-12T10:00:00Z' },
  { id: 'fl-03', eventId: 'fund-neg-lock', period: '2026-Q3-NEG', type: 'REJECTED_LOCK', amountVnd: 0, policyVersion: 'DRAFT-FUND-0.1', actor: 'system_guard', reason: 'Khóa trích lập vì lợi nhuận thương mại kỳ thử nghiệm <= 0 (Nguyên tắc không trích từ GMV hay tiền đăng ký).', createdAt: '2026-11-15T15:00:00Z' },
];

export const SEED_FUND_REQUESTS: CommunityFundRequest[] = [
  { id: 'fr-01', title: 'Ngày cuối tuần xanh: Thu gom tái chế', programType: 'environment', requestedVnd: 6000000, period: '2027-Q1', makerId: 'usr-owner-preview', makerName: 'Quản lý cộng đồng (DEMO)', status: 'PENDING_CHECKER', note: 'Chờ Finance Checker đối chiếu quỹ khả dụng và duyệt.', createdAt: '2026-12-27T08:30:00Z' },
  { id: 'fr-02', title: 'Đề xuất vượt trần ngân sách (Test case)', programType: 'workshop', requestedVnd: 99000000, period: '2027-Q1', makerId: 'usr-owner-preview', makerName: 'Quản lý cộng đồng (DEMO)', status: 'REJECTED', checkerId: 'usr-finance-01', note: 'Từ chối tự động: vượt ngân sách khả dụng của quỹ mô phỏng.', createdAt: '2026-12-20T09:00:00Z' },
];

export const SEED_TICKETS: SupportTicket[] = [
  { id: 'tk-01', code: 'CS-2612-01', userId: 'usr-customer-a', userName: 'Nguyễn Minh An (DEMO)', category: 'reward', refCode: 'NX2612-0998', subject: 'Thắc mắc vì sao điểm đơn hàng NX2612-0998 bị thu hồi', status: 'RESOLVED', priority: 'normal', messages: [{ sender: 'Nguyễn Minh An (DEMO)', role: 'customer', text: 'Mình thấy bị trừ 40 điểm trên lịch sử.', at: '2026-12-15T14:00:00Z' }, { sender: 'CSKH NEXA (DEMO)', role: 'support', text: 'Điểm được điều chỉnh tự động theo bút toán đảo khi đơn hàng hoàn trả 1 sản phẩm (ledger bất biến, không sửa tay số dư).', at: '2026-12-15T15:20:00Z' }], createdAt: '2026-12-15T14:00:00Z' },
  { id: 'tk-02', code: 'CS-2612-02', userId: 'usr-customer-b', userName: 'Trần Thu Hà (DEMO)', category: 'passport', refCode: 'p-orya-st25', subject: 'Đề nghị xác minh thêm số lô vụ mới cho gạo ST25', status: 'OPEN', priority: 'normal', messages: [{ sender: 'Trần Thu Hà (DEMO)', role: 'customer', text: 'Tôi muốn xem thêm ngày xay xát mới nhất.', at: '2026-12-28T08:00:00Z' }], createdAt: '2026-12-28T08:00:00Z' },
];

export const SEED_GROWTH_METRICS: GrowthMetricDef[] = [
  { id: 'm-01', key: 'signup_success_rate', group: 'acquisition', labelVi: 'Tỷ lệ đăng ký thành công', formulaVi: 'COUNT(đăng ký xác minh thành công) / COUNT(bắt đầu đăng ký One-Touch)', unit: 'pct', demoValue: 74.5, targetValue: 82, source: 'auth_identities (DEMO)', owner: 'Product', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-02', key: 'first_purchase_rate', group: 'activation', labelVi: 'Tỷ lệ mua hàng đầu tiên', formulaVi: 'Khách có đơn đầu tiên COMPLETED trong 14 ngày / Tổng khách mới', unit: 'pct', demoValue: 38.4, targetValue: 45, source: 'orders + users (DEMO)', owner: 'Growth', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-03', key: 'repeat_purchase_rate', group: 'retention', labelVi: 'Tỷ lệ khách quay lại', formulaVi: 'Khách có ≥ 2 đơn COMPLETED / Tổng khách eligible', unit: 'pct', demoValue: 34.2, targetValue: 40, source: 'orders (DEMO)', owner: 'Retention', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-04', key: 'message_open_reply_rate', group: 'retention', labelVi: 'Tỷ lệ mở & phản hồi tin nhắn', formulaVi: 'COUNT(OPENED + REPLIED) / COUNT(tin gửi hợp lệ có opt-in)', unit: 'pct', demoValue: 46.8, targetValue: 55, source: 'notification_log (DEMO)', owner: 'CRM / Connect', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-05', key: 'zalo_conversion_rate', group: 'activation', labelVi: 'Tỷ lệ chuyển đổi từ Zalo', formulaVi: 'Đơn hàng phát sinh từ Zalo Login / OA opt-in ÷ Tổng phiên Zalo', unit: 'pct', demoValue: 18.6, targetValue: 25, source: 'zalo_oauth + notification_log (DEMO)', owner: 'CRM / Connect', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-06', key: 'referral_rate', group: 'advocacy', labelVi: 'Tỷ lệ giới thiệu bạn bè', formulaVi: 'Khách chia sẻ mã có ≥ 1 người mới hợp lệ / Tổng khách hoạt động', unit: 'pct', demoValue: 22.0, targetValue: 30, source: 'referral_edges (DEMO)', owner: 'Community', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-07', key: 'cac_full_cost', group: 'unit_economics', labelVi: 'Chi phí thu hút khách hàng (CAC)', formulaVi: 'Tổng chi phí acquisition attributable / Khách mới giao dịch hoàn tất', unit: 'vnd', demoValue: 48500, targetValue: 45000, source: 'campaign_spends / orders (DEMO)', owner: 'Finance', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-08', key: 'customer_ltv', group: 'unit_economics', labelVi: 'Giá trị vòng đời khách hàng (LTV)', formulaVi: 'Biên đóng góp TB/đơn × Tần suất mua/năm × Thời gian gắn bó dự kiến', unit: 'vnd', demoValue: 642000, targetValue: 850000, source: 'finance ledger (DEMO)', owner: 'Finance', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-09', key: 'gmv_demo', group: 'commerce', labelVi: 'GMV (không phải lợi nhuận)', formulaVi: 'SUM(total_vnd các đơn chưa hủy/hoàn)', unit: 'vnd', demoValue: 18420000, targetValue: 30000000, source: 'orders (DEMO)', owner: 'Commerce', freshness: 'Cập nhật demo', realValueNote: 'Chưa kết nối dữ liệu thật' },
  { id: 'm-10', key: 'community_available_budget', group: 'community', labelVi: 'Quỹ cộng đồng khả dụng (mô phỏng)', formulaVi: 'ALLOCATION_SIM - COMMITMENT_SIM - DISBURSEMENT_SIM + RELEASE_SIM', unit: 'vnd', demoValue: 20500000, targetValue: null, source: 'fund_ledger (DEMO)', owner: 'Finance', freshness: 'Cập nhật demo', realValueNote: '0 ₫ (chính sách chưa duyệt)' },
];

export const SEED_NOTIFICATION_LOGS: NotificationLogEntry[] = [
  {
    id: 'ntf-001',
    idempotencyKey: 'ntf:seed:welcome-a',
    userId: 'usr-customer-a',
    channel: 'in_app',
    topic: 'welcome',
    title: 'Chào mừng đến với NEXA LIFE',
    previewBody: 'NEXA ID của bạn là NX-26A001. Bạn có thể quản lý thông báo và đồng ý nhận tin bất kỳ lúc nào.',
    deliveryStatus: 'OPENED',
    reason: 'Người dùng đã bật thông báo In-App cho chủ đề welcome.',
    createdAt: '2026-12-20T08:05:00Z',
  },
  {
    id: 'ntf-002',
    idempotencyKey: 'ntf:seed:order-1002',
    userId: 'usr-customer-a',
    channel: 'in_app',
    topic: 'orderUpdates',
    title: 'Cập nhật đơn NX2612-1002 (DEMO)',
    previewBody: 'Đơn hàng đang trên đường giao (mô phỏng).',
    deliveryStatus: 'SIMULATED_IN_APP',
    reason: 'Thông báo trong ứng dụng mô phỏng — không gọi dịch vụ gửi tin bên ngoài.',
    createdAt: '2026-12-28T07:31:00Z',
  },
  {
    id: 'ntf-003',
    idempotencyKey: 'ntf:seed:zalo-promo-blocked',
    userId: 'usr-customer-a',
    channel: 'zalo_oa',
    topic: 'personalizedOffers',
    zaloTemplateTag: 'PROMOTION',
    title: 'Ưu đãi định kỳ gia đình (BỊ CHẶN)',
    previewBody: 'Đã chặn gửi qua Zalo OA vì chưa có sự đồng ý quảng cáo Zalo rõ ràng.',
    deliveryStatus: 'BLOCKED_NO_CONSENT',
    reason: 'Cung cấp email/SĐT không đồng nghĩa với đồng ý nhận tin khuyến mãi trên Zalo OA.',
    createdAt: '2026-12-28T10:12:00Z',
  },
  {
    id: 'ntf-004',
    idempotencyKey: 'ntf:seed:email-gate-locked',
    userId: 'usr-customer-a',
    channel: 'email',
    topic: 'reorderReminders',
    title: 'Nhắc mua lại gạo ST25 (CỔNG KHÓA)',
    previewBody: 'Mô phỏng kiểm tra trước khi gửi email thật.',
    deliveryStatus: 'BLOCKED_GATE_LOCKED',
    reason: 'Cổng gửi tin thật (lifecycleOutboundEnabled) đang tắt chờ TIM phê duyệt.',
    createdAt: '2026-12-28T14:00:00Z',
  },
];

export const SEED_GROWTH_CAMPAIGNS: GrowthCampaign[] = [
  { id: 'gc-01', name: 'QR quầy tạp hóa Bình Thạnh (Pilot mẫu)', channel: 'qr_packaging', status: 'SIMULATED_ACTIVE', budgetVnd: 2000000, spentDemoVnd: 680000, attributedOrdersDemo: 14, owner: 'Partner Ops', note: 'Theo dõi lượt quét QR hợp lệ, không auto opt-in.' },
  { id: 'gc-02', name: 'Bộ nội dung nấu ăn từ gạo ST25', channel: 'social_content', status: 'DRAFT', budgetVnd: 1500000, spentDemoVnd: 0, attributedOrdersDemo: 0, owner: 'Content', note: 'Chờ duyệt quyền hình ảnh trước khi đăng.' },
  { id: 'gc-03', name: 'Workshop tiêu dùng thông minh tháng 1', channel: 'community', status: 'BUDGET_REVIEW', budgetVnd: 4500000, spentDemoVnd: 0, attributedOrdersDemo: 0, owner: 'Community', note: 'Đợi Finance Checker xác nhận nguồn lợi nhuận hợp lệ.' },
  { id: 'gc-04', name: 'Organic SEO trang sản phẩm (KHÓA)', channel: 'organic_seo', status: 'PAUSED', budgetVnd: 0, spentDemoVnd: 0, attributedOrdersDemo: 0, owner: 'Growth', note: 'Khóa do cờ indexingEnabled = false trong giai đoạn pilot.' },
];

export const SEED_TOKEN_LAB: TokenLabState = {
  status: 'RESEARCH_LOCKED',
  maxSupply: 100000000,
  allocatedTotal: 0,
  cumulativeMinted: 0,
  circulatingSupply: 0,
  burnedTotal: 0,
  pools: [
    { name: 'Community & Consumer Study Pool (DEMO)', allocated: 0, minted: 0, note: 'Chưa chốt tỷ lệ phân bổ — PENDING_APPROVAL' },
    { name: 'Ecosystem Reserve Study Pool (DEMO)', allocated: 0, minted: 0, note: 'Không tự pre-mint cho Owner hay bất kỳ ví nào' },
  ],
  ledger: [],
};

export const SEED_FAQS: FaqItem[] = [
  { id: 'faq-1', category: 'shopping', questionVi: 'Tôi có cần đăng nhập để xem giá và sản phẩm không?', answerVi: 'Không. Bạn có thể duyệt toàn bộ cửa hàng, so sánh giá theo đơn vị, xây dựng giỏ nhu cầu và xem gian hàng mẫu ngay lập tức mà không cần tài khoản.', questionEn: 'Do I need to sign in to browse prices?', answerEn: 'No. Guests can browse the full catalog, compare unit prices, build Smart Baskets, and preview shops without signing in.' },
  { id: 'faq-2', category: 'shop', questionVi: 'Mở NEXA Shop có bắt buộc nhập kho hay mua gói không?', answerVi: 'Theo định hướng đã xác nhận, NEXA Shop tạp hóa/văn phòng không ép nhập hàng và không yêu cầu mua gói đầu vào. Bản nháp gian hàng cần được duyệt trước khi hiển thị công khai.', questionEn: 'Does opening a NEXA Shop require inventory purchase?', answerEn: 'No mandatory inventory purchase or upfront fee is required. Draft shops require approval before going public.' },
  { id: 'faq-3', category: 'rewards', questionVi: 'Điểm Point trong NEXA có rút thành tiền mặt được không?', answerVi: 'Không. Trong bản preview, điểm chỉ là mô phỏng minh bạch theo sổ cái bất biến. Chuyển đổi Coin, rút tiền mặt và các chính sách thưởng F1/F2 đều đang ở trạng thái chờ phê duyệt.', questionEn: 'Can Points be withdrawn as cash?', answerEn: 'No. Points are transparent simulated records. Coin conversion, cash withdrawal, and F1/F2 active reward rules remain locked pending approval.' },
  { id: 'faq-4', category: 'token', questionVi: 'NEXA Token 100.000.000 đã phát hành chưa?', answerVi: 'Chưa. Đây chỉ là định hướng trần tổng cung tối đa trong nghiên cứu Giai đoạn 3 (RESEARCH_LOCKED). Chưa phát hành, chưa mở chuyển đổi và không có cam kết giá trị hay thanh khoản.', questionEn: 'Has the 100,000,000 NEXA Token been issued?', answerEn: 'No. It is strictly a maximum supply cap study for Phase 3 (RESEARCH_LOCKED), with zero issued tokens.' },
  { id: 'faq-5', category: 'services', questionVi: 'Các tiệm dịch vụ trong mục Xung quanh có phải đối tác thật không?', answerVi: 'Hiện tại toàn bộ tiệm cắt tóc, gas, sửa chữa, đồ ăn trên bản preview là dữ liệu DEMO tổng hợp để kiểm thử quy trình đặt lịch và báo giá.', questionEn: 'Are local service providers live?', answerEn: 'Currently all local providers in Preview are synthetic demo entries used to validate booking and quote workflows.' },
  { id: 'faq-6', category: 'community', questionVi: 'Quỹ cộng đồng NEXA lấy tiền từ đâu?', answerVi: 'Quỹ được thiết kế để trích từ một phần lợi nhuận thương mại thực tế đủ điều kiện sau đối soát (tỷ lệ chưa chốt). Tuyệt đối không lấy từ tiền đăng ký tài khoản, tuyển người hay token sale.', questionEn: 'How is the Community Impact Fund funded?', answerEn: 'It is designed to draw solely from reconciled eligible commercial profit (percentage pending approval), never from sign-up fees or recruitment.' },
];

export const SEED_OWNER_MATRIX = [
  { layer: 'App RBAC (Super Admin)', target: 'taminhnghia.com@gmail.com', status: 'PENDING_VERIFICATION', evidence: 'Cần bootstrap gắn với Supabase Auth User ID đã xác minh trên server.' },
  { layer: 'GitHub Repository', target: 'Owner / Admin', status: 'NOT_CHECKED', evidence: 'Chưa kết nối repo từ môi trường preview này.' },
  { layer: 'Vercel Team / Project', target: 'Owner', status: 'NOT_CHECKED', evidence: 'Chưa có token/quyền truy cập Vercel trong sandbox.' },
  { layer: 'Supabase Org / Project', target: 'Owner (Free tier, Singapore)', status: 'NOT_CHECKED', evidence: 'Chưa cấu hình SUPABASE_URL & service role.' },
  { layer: 'PayOS Merchant', target: 'Đúng chủ thể pháp lý hợp lệ', status: 'LOCKED', evidence: 'Chờ hợp đồng & kiểm thử sandbox hợp lệ.' },
];
