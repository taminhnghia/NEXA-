export type AppMode = 'PREVIEW_DEMO' | 'LIVE_PILOT' | 'COMMERCIAL_LIVE';

export type Locale = 'vi' | 'en';

export type GovernanceStatus =
  | 'CONFIRMED'
  | 'HISTORICAL'
  | 'PENDING_APPROVAL'
  | 'PROPOSED';

export type ModuleStatus =
  | 'WORKING'
  | 'DEMO_ONLY'
  | 'LOCKED'
  | 'PARTIAL'
  | 'NOT_IMPLEMENTED';

export type RoadmapStatus =
  | 'DEMO_READY'
  | 'LIVE_PILOT'
  | 'AWAITING_POLICY'
  | 'LOCKED'
  | 'COMMERCIAL_ACTIVE';

export type UserRole =
  | 'customer'
  | 'creator'
  | 'nexa_shop'
  | 'sr'
  | 'leader'
  | 'supplier'
  | 'warehouse'
  | 'support'
  | 'finance'
  | 'compliance'
  | 'catalog_manager'
  | 'community_manager'
  | 'admin'
  | 'superadmin';

export type AuthProviderId = 'google' | 'zalo' | 'phone_otp' | 'email_otp' | 'guest';

export interface LinkedIdentity {
  id: string;
  provider: Exclude<AuthProviderId, 'guest'>;
  verifiedLabel: string;
  status: 'VERIFIED' | 'DEMO_ONLY';
  linkedAt: string;
}

export type ConnectChannel = 'in_app' | 'email' | 'zalo_oa';

export type ConnectTopic =
  | 'welcome'
  | 'orderUpdates'
  | 'personalizedOffers'
  | 'reorderReminders'
  | 'rewardsUpdates'
  | 'communityUpdates';

export type ZaloTemplateTag = 'TRANSACTION' | 'CUSTOMER_CARE' | 'PROMOTION';

export interface CommunicationPreferences {
  channels: {
    inApp: boolean;
    email: boolean;
    zaloOa: boolean; // Explicit opt-in required; never inferred from email/phone
  };
  topics: Record<ConnectTopic, boolean>;
  maxMessagesPerWeek: number; // 0..7 frequency cap
  unsubscribedAll: boolean;
  zaloOaConsentAt?: string;
  policyVersion: string;
  updatedAt: string;
}

export interface NotificationLogEntry {
  id: string;
  idempotencyKey: string;
  userId: string;
  channel: ConnectChannel;
  topic: ConnectTopic;
  zaloTemplateTag?: ZaloTemplateTag;
  title: string;
  previewBody: string;
  deliveryStatus:
    | 'SIMULATED_IN_APP'
    | 'BLOCKED_NO_CONSENT'
    | 'BLOCKED_UNSUBSCRIBED'
    | 'BLOCKED_FREQ_CAP'
    | 'BLOCKED_GATE_LOCKED'
    | 'OPENED'
    | 'REPLIED';
  reason: string;
  createdAt: string;
}

export interface AuthProviderStatus {
  id: AuthProviderId;
  labelVi: string;
  labelEn: string;
  status: 'READY_GUEST' | 'CONFIGURED' | 'NOT_CONFIGURED';
  verificationLevel: 'GUEST_LOCAL' | 'ENV_CONFIGURED_UNVERIFIED' | 'NOT_CONFIGURED';
  officialFlowNote: string;
  requiredEnvKeys: string[];
  pkceStorageNote?: string;
}

export interface UserProfile {
  id: string;
  nexaId: string;
  name: string;
  email: string;
  phone: string;
  roles: UserRole[];
  activeRole: UserRole;
  isDemo: boolean;
  isVerified: boolean;
  isOwnerBootstrap?: boolean;
  ownerVerificationStatus?: 'VERIFIED_SERVER_AUTH' | 'PENDING_SERVER_AUTH_VERIFICATION';
  city: string;
  district: string;
  primaryNeed?: 'family' | 'personal' | 'office' | 'student_room';
  preferredCategories?: string[];
  onboardingCompleted?: boolean;
  lastLoginMethod?: AuthProviderId | 'demo_persona' | 'password';
  linkedIdentities?: LinkedIdentity[];
  referralCode: string;
  referredByUserId?: string;
  consents: {
    marketing: boolean;
    referralAttribution: boolean;
    analytics: boolean;
    locationSharing: boolean;
    reorderReminders: boolean;
    updatedAt: string;
  };
  communicationPrefs?: CommunicationPreferences;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  iconKey: string;
  accentColor: string;
  descriptionVi: string;
  descriptionEn: string;
  itemCount?: number;
}

export interface ProductLine {
  id: string;
  slug: string;
  name: string;
  descriptionVi: string;
  accentColor: string;
  itemCount?: number;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  nameVi?: string;
  code?: string;
  type: 'own_brand_draft' | 'plus_brand_demo' | 'ocop_demo';
  originLabel: string;
  website?: string;
  logoUrl?: string;
  foundedYear?: number;
  verificationStatus: 'DEMO_PENDING_VERIFICATION' | 'SOURCE_SNAPSHOT_PENDING_VERIFICATION' | 'VERIFIED';
  summaryVi: string;
  summaryEn: string;
  accentColor: string;
  productLines?: ProductLine[];
  companyCertifications?: string[];
  legalEntityId?: string;
}

export interface ProductPassport {
  verificationStatus: 'verified_demo' | 'supplied_unverified' | 'unavailable';
  originRegion: string;
  lotCode: string;
  shelfLife: string;
  storageGuide: string;
  usageGuide: string;
  certifications: string[];
  returnPolicy: string;
  lastUpdatedAt: string;
  revision: number;
}

export interface ProductGallerySlide {
  imageKey: string;
  imageUrl: string;
  angleId?: string;
  angleBadgeVi?: string;
  angleBadgeEn?: string;
  imageClass?: string;
  captionVi?: string;
  captionEn?: string;
}

export interface ProductPromoReference {
  code: string;
  titleVi: string;
  titleEn?: string;
  discountType: string;
  discountValue: number;
  maxDiscountVnd?: number | null;
  minOrderVnd?: number | null;
  eligibleCategory: string;
  endDate?: string;
  memberOnly?: boolean;
  minTier?: string;
  status: 'SOURCE_PROMO_REFERENCE_ONLY';
}

export interface ProductSKU {
  id: string;
  variantId?: string;
  skuCode: string;
  productId: string;
  label: string;
  labelEn?: string | null;
  priceVnd: number; // Integer VND only
  referencePriceVnd?: number;
  priceUsd?: number | null;
  unitType: 'kg' | 'l' | 'goi' | 'chai' | 'hop' | 'thung' | 'combo';
  unitQuantity: number;
  stockQty: number;
  reservedQty: number;
  weightGrams: number;
  volumeMl?: number | null;
  packPerCarton?: number | null;
  cartonWeightKg?: number | null;
  costVnd: number; // COGS integer VND for server-side finance simulation (stripped from public responses)
  costUnverified?: boolean;
  barcode?: string;
  isInternalCode?: boolean;
  sourcePdfCode?: string | null;
  skuVerificationStatus?: string | null;
  packCount?: number | null;
  grindOrForm?: string | null;
  packagingOption?: string | null;
  scentOrFlavor?: string | null;
  sourceStock?: number | null;
  sourceStatus?: string | null;
  lifecycleStatus?: 'REAL_VERIFIED' | 'REAL_PENDING_REVIEW' | 'COMING_SOON' | 'DEMO' | 'ARCHIVED';
  availability?: 'IN_STOCK' | 'OUT_OF_STOCK' | 'UNVERIFIED' | 'COMING_SOON';
  orderable?: boolean;
  sourceImageKey?: string;
  imageUrl?: string;
  sourceUrl?: string | null;
  packagingType?: string | null;
  packagingNoteVi?: string | null;
  packagingNoteEn?: string | null;
  nexaInternalCode?: string | null;
  supplierReferencePriceVnd?: number | null;
  wholesalePriceVnd?: number | null;
  // V3.9 Historical vs Current Commercial Price separation
  historicalPriceVnd?: number | null;
  historicalQuoteRef?: string | null;
  historicalQuoteDate?: string | null;
  currentCommercialPriceVnd?: number | null;
}

export type RoarCatalogGroup = 'ground-coffee' | 'instant-coffee' | 'drip-bag' | 'nuts' | 'pepper';

export interface Product {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  categorySlug: string;
  brandId: string;
  supplierId: string;
  specSummary: string;
  subtitleEn?: string;
  descriptionVi: string;
  descriptionEn: string;
  benefits: string[];
  ingredients: string;
  accentColor: string;
  glyphType: 'rice' | 'coffee' | 'milk' | 'sugar' | 'homecare' | 'personal' | 'combo' | 'ocop';
  isCombo?: boolean;
  isFeatured?: boolean;
  isDemo: boolean;
  historicalCampaignLabel?: string;
  sourceProductId?: number;
  sourceProductCode?: string;
  sourceSlug?: string;
  sourceCategory?: string;
  subCategory?: string | null;
  mascotSlug?: string | null;
  catalogGroup?: RoarCatalogGroup;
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
  harvestYear?: string | null;
  packagingOptions?: string[];
  galleryImages?: ProductGallerySlide[];
  applicablePromotions?: ProductPromoReference[];
  sourceInventorySnapshot?: number | null;
  sourceStatus?: string | null;
  priceStatus?: string;
  availabilityStatus?: string;
  lifecycleStatus?: 'REAL_VERIFIED' | 'REAL_PENDING_REVIEW' | 'COMING_SOON' | 'DEMO' | 'ARCHIVED';
  skuVerificationStatus?: string | null;
  sourceDiscrepancyNote?: string | null;
  complianceNote?: string | null;
  giftItems?: string[];
  sourceImageKey?: string;
  imageUrl?: string;
  sourceRepo?: string;
  sourceUpdatedAt?: string;
  // V3.1 Brand Hierarchy & PIM Enrichment fields (single unified schema)
  productLineId?: string | null;
  productLineName?: string | null;
  officialProductName?: string | null;
  displayName?: string | null;
  shortDescription?: string | null;
  fullDescription?: string | null;
  highlights?: string[];
  specifications?: Array<{ label: string; value: string }>;
  intendedUse?: string | null;
  targetCustomers?: string | null;
  suitableSurfaces?: string | null;
  usageInstructions?: string | null;
  dosageInstructions?: string | null;
  storageInstructions?: string | null;
  safetyWarnings?: string | null;
  fragrance?: string | null;
  flavorProfile?: string | null;
  texture?: string | null;
  dryingTechnology?: string | null;
  nutritionInfo?: {
    energy?: string | null;
    sugar?: string | null;
    fat?: string | null;
    fiber?: string | null;
    note?: string | null;
  } | null;
  allergens?: string | null;
  netWeight?: string | null;
  netVolume?: string | null;
  packagingType?: string | null;
  cartonQuantity?: number | null;
  origin?: string | null;
  manufacturer?: string | null;
  distributor?: string | null;
  certifications?: string[];
  shelfLife?: string | null;
  productDocuments?: Array<{ title: string; ref: string; status: string }>;
  frequentlyAskedQuestions?: Array<{ q: string; a: string }>;
  relatedProductIds?: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  sourceReference?: string | null;
  sourceUrl?: string | null;
  verificationStatus?: string | null;
  lastVerifiedAt?: string | null;
  contentCompletenessScore?: number;
  contentStatus?: 'DRAFT_PENDING_REVIEW' | 'VERIFIED_SOURCE_DRAFT' | 'NEEDS_ENRICHMENT' | 'APPROVED' | 'COMING_SOON' | 'DEMO';
  contentRevisionHistory?: Array<{
    at: string;
    actor: string;
    note: string;
  }>;
  skus: ProductSKU[];
  passport: ProductPassport;
}

export interface ComboCampaign {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  audience: 'family' | 'office' | 'student_room' | 'personal' | 'historical_draft';
  descriptionVi: string;
  status: 'DEMO_ACTIVE' | 'DRAFT_INACTIVE';
  note: string;
  productIds: string[];
  bundlePriceVnd: number;
  peopleCount: number;
}

export interface CartItemInput {
  skuId: string;
  quantity: number;
  variantId?: string;
  skuCode?: string;
  label?: string;
  priceVndSnapshot?: number;
}

export interface CartQuoteLine {
  skuId: string;
  skuCode?: string;
  variantId?: string;
  productId: string;
  productNameVi: string;
  skuLabel: string;
  unitPriceVnd: number;
  unitPricePerStdLabel: string;
  quantity: number;
  lineTotalVnd: number;
  availableStock: number;
  inStock: boolean;
  orderable?: boolean;
  unverifiedStock?: boolean;
}

export interface CartQuote {
  lines: CartQuoteLine[];
  subtotalVnd: number;
  voucherCode?: string;
  voucherDiscountVnd: number;
  shippingFeeVnd: number;
  totalVnd: number;
  warnings: string[];
  demoNote: string;
}

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID_SIMULATED'
  | 'PREPARING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  shopSlug?: string;
  items: {
    skuId: string;
    productId: string;
    productName: string;
    skuLabel: string;
    quantity: number;
    unitPriceVnd: number;
    costVnd: number;
    lineTotalVnd: number;
  }[];
  subtotalVnd: number;
  voucherCode?: string;
  voucherDiscountVnd: number;
  shippingFeeVnd: number;
  totalVnd: number;
  status: OrderStatus;
  paymentStatus: 'UNPAID' | 'PAID_SIMULATED' | 'FAILED_SIMULATED' | 'REFUNDED_SIMULATED';
  paymentIdempotencyKeys: string[];
  shippingAddress: {
    recipient: string;
    phone: string;
    street: string;
    ward: string;
    district: string;
    city: string;
  };
  trackingCode?: string;
  carrierAdapter: 'manual_demo' | 'nexa_3pl_sim';
  createdAt: string;
  updatedAt: string;
  events: { at: string; status: OrderStatus; note: string; actor: string }[];
  isDemo: true;
}

export interface RewardLedgerEntry {
  id: string;
  eventId: string;
  idempotencyKey: string;
  userId: string;
  unit: 'POINT' | 'COIN_SANDBOX';
  direction: 'CREDIT' | 'DEBIT';
  amount: number; // Integer points
  status: 'PENDING' | 'AVAILABLE' | 'REDEEMED' | 'EXPIRED' | 'REVERSED';
  sourceType: 'PURCHASE_SIM' | 'REFERRAL_F1_SIM' | 'REFERRAL_F2_SIM' | 'REVERSAL' | 'SANDBOX_DRAFT';
  sourceRef: string;
  policyVersion: string;
  reasonVi: string;
  reasonEn: string;
  eligibleAt?: string;
  createdAt: string;
}

export interface RewardPolicyDraft {
  id: string;
  version: string;
  title: string;
  status: 'DRAFT_SIMULATION' | 'HISTORICAL_REFERENCE' | 'AWAITING_MAKER_CHECKER' | 'ARCHIVED';
  governance: GovernanceStatus;
  f1RatePct: number;
  f2RatePct: number;
  consumerPointPct: number;
  budgetCapVnd: number;
  authorId: string;
  approverId?: string;
  note: string;
  effectiveFrom?: string;
  createdAt: string;
}

export interface NexaShop {
  id: string;
  slug: string;
  ownerUserId: string;
  name: string;
  shopType: 'grocery' | 'office' | 'personal' | 'community';
  templateId?: StoreTemplateId;
  businessMode?: StoreBusinessMode;
  isZeroCostStorefront?: boolean;
  avatarUrl?: string;
  coverUrl?: string;
  contactPhone?: string;
  serviceArea?: string;
  deliveryPolicy?: string;
  ecosystemMixTargetPct?: number;
  customMixTargetPct?: number;
  district: string;
  city: string;
  ward: string;
  lat: number;
  lng: number;
  addressLabel: string;
  status: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED_DEMO' | 'SUSPENDED';
  categories: string[];
  featuredProductIds: string[];
  phoneMask: string;
  openingHours?: string;
  // V3.5 Existing Grocery Digitalization & Local Commerce
  keepExistingBrand?: boolean;
  zaloContact?: string;
  supportsPickup?: boolean;
  supportsLocalDelivery?: boolean;
  referralCode?: string;
  // V3.7 Universal Store & Creator Commerce
  universalStoreType?: UniversalStoreType;
  bio?: string;
  socialLinks?: {
    facebook?: string;
    tiktok?: string;
    youtube?: string;
    zalo?: string;
  };
  disclosureText?: string;
  collections?: CreatorCollection[];
  ordersCountDemo: number;
  returningRatePctDemo: number | null;
  createdAt: string;
  isDemo: true;
}

export interface PartnerApplication {
  id: string;
  applicantUserId: string;
  applicantName: string;
  partnerType: 'nexa_shop_grocery' | 'nexa_shop_office' | 'creator_ctv' | 'supplier' | 'local_service' | 'logistics_3pl';
  organizationName: string;
  district: string;
  city: string;
  note: string;
  consentGiven: boolean;
  status: 'PENDING_REVIEW' | 'APPROVED_DEMO' | 'REJECTED';
  reviewReason?: string;
  createdAt: string;
  reviewedAt?: string;
}

export type ServiceTxnType =
  | 'BOOK_APPOINTMENT'
  | 'REQUEST_QUOTE'
  | 'REQUEST_DELIVERY'
  | 'SELECTED_FOOD_ORDER'
  | 'DIRECT_CONTACT';

export interface ServiceCategory {
  id: string;
  slug: string;
  nameVi: string;
  nameEn: string;
  iconKey: string;
  txnType: ServiceTxnType;
  riskNotice?: string;
  accentColor: string;
}

export interface ServiceProvider {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  district: string;
  city: string;
  ward: string;
  lat: number;
  lng: number;
  addressLabel: string;
  verificationStatus: 'DEMO_SYNTHETIC' | 'PENDING_REVIEW' | 'VERIFIED_PILOT' | 'SUSPENDED';
  isOpenNow?: boolean | null;
  openingHours?: string;
  ratingDemo: number | null;
  reviewsCountDemo: number;
  responseSlaLabel: string;
  safetyNote?: string;
  descriptionVi: string;
  offerings: ServiceOffering[];
  isDemo: true;
}

export interface ServiceOffering {
  id: string;
  providerId: string;
  titleVi: string;
  txnType: ServiceTxnType;
  pricingMode: 'FIXED' | 'FROM' | 'QUOTE_REQUIRED';
  priceVnd?: number;
  durationMinutes?: number;
  cancelRule: string;
  availableSlots: string[];
}

export interface ServiceBooking {
  id: string;
  bookingCode: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  offeringId: string;
  offeringTitle: string;
  txnType: ServiceTxnType;
  status:
    | 'REQUESTED'
    | 'QUOTE_SENT'
    | 'QUOTE_ACCEPTED'
    | 'CONFIRMED_DEMO'
    | 'IN_PROGRESS'
    | 'COMPLETED_DEMO'
    | 'CANCELLED'
    | 'DISPUTED';
  requestedSlot: string;
  areaLabel: string;
  note: string;
  consentShared: boolean;
  quoteVersions: { version: number; amountVnd: number; note: string; createdAt: string; acceptedAt?: string }[];
  review?: { rating: number; comment: string; createdAt: string };
  createdAt: string;
  updatedAt: string;
  isDemo: true;
}

export interface SupplierRecord {
  id: string;
  name: string;
  type: 'own_brand_oem' | 'plus_brand' | 'ocop_coop';
  region: string;
  status: 'DEMO_ACTIVE' | 'PENDING_REVIEW';
  contractStatus: 'DRAFT';
  skuCount: number;
  // V3.4 Supplier Hub fields (never invent unverified values!)
  legalEntity?: string;
  legalEntityId?: string;
  brandIds?: string[];
  contactSummary?: string;
  website?: string;
  moqNote?: string;
  leadTimeNote?: string;
  returnPolicyNote?: string;
  legalDocsStatus?: 'PENDING_VERIFICATION' | 'PARTIAL_PROFILE_ONLY' | 'DEMO';
  priceListStatus?: 'PENDING_SUPPLIER_MASTER' | 'WEBSITE_REF_ONLY' | 'PDF_REF_ONLY' | 'DEMO';
  serviceRegions?: string[];
}

export interface WarehouseHub {
  id: string;
  code: string;
  name: string;
  city: string;
  region: string;
  type: 'central_hub' | 'regional_hub' | 'micro_hub';
  capacityPct: number;
  legalEntityId?: string;
}

export interface InventoryMovement {
  id: string;
  skuId: string;
  skuCode: string;
  hubCode: string;
  type: 'INBOUND' | 'RESERVE' | 'RELEASE' | 'SHIPPED' | 'RETURN_RMA' | 'ADJUST';
  qtyDelta: number;
  ref: string;
  actor: string;
  createdAt: string;
}

export interface AcademyCourse {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  audience: 'customer' | 'nexa_shop' | 'creator' | 'partner';
  durationMinutes: number;
  lessons: { id: string; titleVi: string; bodyVi: string }[];
  quiz: {
    questionVi: string;
    options: string[];
    correctIndex: number;
  };
}

export interface CommunityEvent {
  id: string;
  slug: string;
  titleVi: string;
  category: 'workshop' | 'shop_training' | 'environment' | 'product_tasting' | 'community_care';
  dateLabel: string;
  locationLabel: string;
  capacity: number;
  registeredCountDemo: number;
  estimatedBudgetVnd: number;
  status: 'DEMO_OPEN' | 'DRAFT' | 'COMPLETED_DEMO';
  descriptionVi: string;
  isFreeToJoin: true;
  evidenceNote?: string;
}

export interface CommunityFundLedgerEntry {
  id: string;
  eventId: string;
  period: string;
  type: 'ALLOCATION_SIM' | 'COMMITMENT_SIM' | 'DISBURSEMENT_SIM' | 'RELEASE_SIM' | 'ADJUSTMENT_SIM' | 'REJECTED_LOCK';
  amountVnd: number;
  policyVersion: string;
  actor: string;
  approver?: string;
  reason: string;
  evidenceRef?: string;
  createdAt: string;
}

export interface CommunityFundRequest {
  id: string;
  title: string;
  programType: string;
  requestedVnd: number;
  period: string;
  makerId: string;
  makerName: string;
  status: 'PENDING_CHECKER' | 'APPROVED_SIM' | 'REJECTED';
  checkerId?: string;
  note: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  code: string;
  userId: string;
  userName: string;
  category: 'order' | 'reward' | 'service' | 'shop' | 'passport' | 'privacy' | 'other';
  refCode?: string;
  subject: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'normal' | 'high';
  messages: { sender: string; role: string; text: string; at: string }[];
  createdAt: string;
}

export interface GrowthMetricDef {
  id: string;
  key: string;
  group: 'acquisition' | 'activation' | 'retention' | 'commerce' | 'unit_economics' | 'advocacy' | 'partner' | 'community';
  labelVi: string;
  formulaVi: string;
  unit: 'count' | 'pct' | 'vnd' | 'ratio' | 'days';
  demoValue: number | null;
  targetValue: number | null;
  source: string;
  owner: string;
  freshness: string;
  realValueNote: string;
}

export interface GrowthCampaign {
  id: string;
  name: string;
  channel: 'qr_packaging' | 'nexa_shop' | 'referral_f1_f2' | 'academy' | 'community' | 'organic_seo' | 'social_content';
  status: 'DRAFT' | 'BUDGET_REVIEW' | 'SIMULATED_ACTIVE' | 'PAUSED' | 'COMPLETED';
  budgetVnd: number;
  spentDemoVnd: number;
  attributedOrdersDemo: number;
  owner: string;
  note: string;
}

export interface TokenLabEvent {
  id: string;
  idempotencyKey: string;
  type: 'ALLOCATE_POOL' | 'SIM_MINT' | 'SIM_REDEEM' | 'SIM_BURN';
  poolName: string;
  amount: number;
  note: string;
  actor: string;
  createdAt: string;
}

export interface TokenLabState {
  status: 'RESEARCH_LOCKED';
  maxSupply: 100000000;
  allocatedTotal: number;
  cumulativeMinted: number;
  circulatingSupply: number;
  burnedTotal: number;
  pools: { name: string; allocated: number; minted: number; note: string }[];
  ledger: TokenLabEvent[];
}

export interface FeatureFlags {
  commercialActivated: boolean;
  realPaymentsEnabled: boolean;
  indexingEnabled: boolean;
  f1RewardEnabled: boolean;
  f2RewardEnabled: boolean;
  milestoneRewardEnabled: boolean;
  superVolumeEnabled: boolean;
  partnerSpecialSettlementEnabled: boolean;
  coinConversionEnabled: boolean;
  cashWithdrawalEnabled: boolean;
  tokenEnabled: boolean;
  publicIncomeClaimsEnabled: boolean;
  paidAIEnabled: boolean;
  externalAutomationsEnabled: boolean;
  publicMarketplaceActivated: boolean;
  localServicesActivated: boolean;
  serviceBookingsEnabled: boolean;
  selectedFoodOrdersEnabled: boolean;
  lpgDeliveryEnabled: boolean;
  mapLocationSharingEnabled: boolean;
  nexoIntegrationEnabled: boolean;
  crossEcosystemRewardsEnabled: boolean;
  tokenIssuanceEnabled: boolean;
  tokenTransferEnabled: boolean;
  tokenRedemptionEnabled: boolean;
  tokenExchangeEnabled: boolean;
  externalGrowthCampaignsEnabled: boolean;
  paidAcquisitionEnabled: boolean;
  communityFundAccrualEnabled: boolean;
  communityDisbursementEnabled: boolean;
  realCommunityEventPublishingEnabled: boolean;
  lifecycleOutboundEnabled: boolean;
  // V3.9 Explicit fail-closed gates
  f2CommercialEnabled: boolean;
  legacyTransferEnabled: boolean;
}

export interface AuditEvent {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  resource: string;
  outcome: 'SUCCESS' | 'DENIED' | 'LOCKED' | 'FAILED';
  detail: string;
  at: string;
}

export interface FaqItem {
  id: string;
  category: 'shopping' | 'shop' | 'rewards' | 'services' | 'token' | 'community' | 'safety';
  questionVi: string;
  answerVi: string;
  questionEn: string;
  answerEn: string;
}

export interface OnboardingState {
  journey: 'shopper' | 'nexa_shop' | 'partner';
  currentStep: number;
  stepsStatus: Record<string, 'not_started' | 'in_progress' | 'needs_verification' | 'pending_review' | 'completed' | 'skipped'>;
  draftData: Record<string, string>;
  updatedAt: string;
}

export interface VoucherDef {
  code: string;
  titleVi: string;
  minSubtotalVnd: number;
  discountVnd: number;
  isDemo: true;
  activeInDemo: boolean;
}

// ============================================================================
// V3.3 Zero-Cost Storefront, Ecosystem Product Hub & Distributed Commerce
// ============================================================================
export type StoreTemplateId =
  | 'general_grocery'
  | 'apartment_grocery'
  | 'online_grocery'
  | 'office_store'
  | 'mom_baby_store'
  | 'food_store'
  | 'home_care_store'
  | 'gift_store'
  | 'collaborator_store'
  | 'custom_store';

export type StoreBusinessMode =
  | 'RESALE_STOCK'
  | 'DROPSHIP_FULFILLMENT'
  | 'COLLABORATOR_COMMISSION'
  | 'CUSTOM_SELF_SOLD';

export interface StoreTemplate {
  id: StoreTemplateId;
  nameVi: string;
  descriptionVi: string;
  mappedShopType: 'grocery' | 'office' | 'personal' | 'community';
  defaultCategories: string[];
  preferredBrandIds: string[];
  preferredProductLineIds?: string[];
  preferredSubCategories?: string[];
  layoutStyle: 'grid_compact' | 'showcase_featured' | 'quick_list';
  featuredGroupLabel: string;
  defaultFilters: string[];
  recommendedEcosystemPct: number;
  recommendedCustomPct: number;
  complianceNote?: string;
}

export interface StoreMember {
  id: string;
  storeId: string;
  userId: string;
  role: 'owner' | 'manager' | 'staff';
  createdAt: string;
}

export interface StoreProductVariant {
  id: string;
  storeProductId: string;
  storeId: string;
  variantId: string; // Links directly to ProductSKU.id / variantId in Hub
  skuCode?: string;
  enabled: boolean;
  storePriceVnd: number | null; // Null means inherit Hub reference/retail price
  customStockQty: number | null; // Null means follow Hub availability
  pricePolicyStatus: 'INHERIT_HUB_REFERENCE' | 'STORE_DRAFT_PENDING_POLICY';
}

export interface StoreProduct {
  id: string;
  storeId: string;
  sourceType: 'ECOSYSTEM' | 'CUSTOM';
  productId?: string; // Links to Product Hub id (never duplicates master record!)
  customProductId?: string; // Links strictly to StoreCustomProduct.id
  visible: boolean;
  sellingStatus: 'ACTIVE_DRAFT' | 'HIDDEN' | 'BLOCKED_DISCONTINUED' | 'PENDING_VERIFICATION';
  sortOrder: number;
  isFeatured: boolean;
  businessMode: StoreBusinessMode;
  fulfillmentSource: 'NEXA_HUB' | 'SUPPLIER_DIRECT' | 'STORE_SELF';
  pricePolicyStatus: 'REFERENCE_ONLY' | 'LOCKED_PENDING_APPROVAL';
  lastSyncedHubRevision: number;
  sourcePriceChangedAlert: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreCustomProduct {
  id: string;
  storeId: string;
  nameVi: string;
  brandName: string;
  categorySlug: string;
  internalSku: string;
  barcode?: string;
  descriptionVi: string;
  imageUrl?: string;
  unitLabel: string;
  priceVnd: number;
  stockQty: number;
  supplierSource: string;
  deliveryMethod: string;
  legalNote?: string;
  variants?: Array<{ label: string; priceVnd: number; stockQty: number; skuCode?: string }>;
  scope: 'STORE_ONLY_PRIVATE'; // NEVER auto-added to Ecosystem Product Hub
  hubSubmissionStatus: 'NOT_SUBMITTED' | 'REQUIRES_SUPPLIER_APPROVAL';
  createdAt: string;
  updatedAt: string;
}

export interface StorePriceOverride {
  id: string;
  storeId: string;
  storeProductId: string;
  variantId?: string;
  storePriceVnd: number;
  reason?: string;
  status: 'DRAFT_PENDING_POLICY';
  updatedAt: string;
}

export interface StorePolicySnapshot {
  policyType: 'SUPPLIER' | 'FULFILLMENT' | 'COMMISSION';
  code: string;
  titleVi: string;
  status: 'LOCKED_PENDING_APPROVAL';
  noteVi: string;
  activeRatePct: null; // Never invent commission or wholesale rates!
}

export interface ResolvedStorefrontItem {
  storeProductId: string;
  sourceType: 'ECOSYSTEM' | 'CUSTOM';
  productId: string;
  nameVi: string;
  brandName: string;
  productLineName?: string | null;
  categorySlug: string;
  subCategory?: string;
  imageUrl?: string;
  shortDescription?: string;
  visible: boolean;
  isFeatured: boolean;
  sortOrder: number;
  sellingStatus: StoreProduct['sellingStatus'];
  businessMode: StoreBusinessMode;
  fulfillmentSource: StoreProduct['fulfillmentSource'];
  orderable: boolean;
  blockedReason?: string;
  sourcePriceChangedAlert: boolean;
  hubLifecycleStatus?: string;
  variants: Array<{
    variantId: string;
    skuCode: string;
    label: string;
    referencePriceVnd: number;
    storeDisplayPriceVnd: number;
    weightGrams: number;
    volumeMl?: number;
    enabled: boolean;
    orderable: boolean;
    availability?: string;
  }>;
  customProductMeta?: Pick<StoreCustomProduct, 'supplierSource' | 'deliveryMethod' | 'legalNote' | 'hubSubmissionStatus'>;
}

// ============================================================================
// V3.4 Distribution Network, Supplier Hub, Purchase Orders & Margin Engine
// ============================================================================
export type PurchaseOrderStatus =
  | 'DRAFT_PO'
  | 'QUOTE_REQUESTED'
  | 'CONFIRMED_DRAFT'
  | 'INBOUND_PENDING'
  | 'PARTIALLY_RECEIVED'
  | 'RECEIVED_RECONCILED'
  | 'CANCELLED';

export interface PurchaseOrderLine {
  id: string;
  productId: string;
  variantId: string;
  skuCode: string;
  productNameVi: string;
  variantLabel: string;
  imageUrl?: string;
  orderUnit: 'unit' | 'carton';
  packPerCarton: number;
  orderedQty: number; // Number of units or cartons
  totalUnits: number; // orderedQty * (orderUnit === 'carton' ? packPerCarton : 1)
  referenceUnitPriceVnd: number;
  wholesaleUnitPriceVnd: number | null; // Null until verified supplier wholesale price list is approved!
  lineSubtotalReferenceVnd: number;
  receivedQty: number;
  defectiveQty: number;
  shortageQty: number;
  note?: string;
}

export interface PurchaseOrder {
  id: string;
  poCode: string;
  storeId: string;
  supplierId: string;
  supplierName: string;
  orderType: 'PURCHASE_ORDER_WHOLESALE'; // Strictly separated from retail Orders!
  status: PurchaseOrderStatus;
  lines: PurchaseOrderLine[];
  totalReferenceValueVnd: number;
  totalConfirmedWholesaleVnd: number | null;
  moqCheckStatus: 'PENDING_SUPPLIER_MOQ' | 'PASSED_DRAFT';
  sentToRealSupplier: false; // Hard-locked false in pilot/preview!
  createdByUserId: string;
  createdByName: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
  events: Array<{ at: string; status: PurchaseOrderStatus; note: string; actor: string }>;
}

export interface StoreInventoryBucket {
  id: string;
  storeId: string;
  productId: string;
  variantId: string;
  skuCode: string;
  productNameVi: string;
  imageUrl?: string;
  ownerType: 'STORE_OWNED' | 'NEXA_HUB_REF' | 'SUPPLIER_REF';
  storeOnHandQty: number;
  inboundQty: number;
  reservedQty: number;
  defectiveQty: number;
  expiredQty: number;
  lotCode?: string;
  expiryDate?: string;
  updatedAt: string;
}

export interface BusinessModeResponsibility {
  mode: StoreBusinessMode;
  labelVi: string;
  seller: string;
  supplier: string;
  inventoryHolder: string;
  deliveryOwner: string;
  paymentCollector: string;
  returnOwner: string;
  approvalStatus: 'LOCKED_PENDING_OWNER_APPROVAL';
}

export interface MarginCalcInput {
  sellingPriceVnd: number;
  unitCostVnd: number; // User-supplied or approved wholesale price; NEVER invented!
  quantity: number;
  shippingCostVnd: number;
  handlingFeeVnd: number;
  commissionPct: number;
  fixedCostVnd?: number;
}

export interface MarginCalcResult {
  mode: 'PROJECTED_ESTIMATE_ONLY';
  revenueVnd: number;
  cogsVnd: number;
  commissionVnd: number;
  grossProfitVnd: number;
  netAfterCostsVnd: number;
  grossMarginPct: number;
  netMarginPct: number;
  contributionPerUnitVnd: number;
  breakEvenUnits: number | null;
  disclaimerVi: string;
}

export interface StoreMarketingDraft {
  channel: 'facebook' | 'zalo' | 'product_intro';
  title: string;
  body: string;
  hashtags: string[];
  autoPublished: false;
  mode: 'RULE_BASED_DRAFT_ONLY';
}

// ============================================================================
// V3.6 Lifetime Affiliate, Commission Ledger, Membership & Reward Budget Engine
// ============================================================================
export type AttributionChannel =
  | 'website'
  | 'pwa'
  | 'zalo_mini_app'
  | 'store_qr'
  | 'product_link'
  | 'store_link'
  | 'affiliate_link'
  | 'in_store_verified';

export interface ReferralAttributionEdge {
  childUserId: string;
  parentUserId: string;
  channel: AttributionChannel;
  sourceStoreId?: string;
  consentAccepted: true;
  lockedAtAccountLevel: true; // Persists across devices/logins/repeat orders without cookies
  createdAt: string;
}

export interface ReferralDisputeRecord {
  id: string;
  userId: string;
  requestedParentCode: string;
  reason: string;
  status: 'PENDING_REVIEW' | 'RESOLVED_KEPT' | 'RESOLVED_UPDATED';
  createdAt: string;
}

export type CommissionStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'AVAILABLE'
  | 'REVERSED'
  | 'CANCELLED'
  | 'SETTLED';

export interface CommissionRuleDraft {
  id: string;
  policyVersion: string;
  scopeType: 'GLOBAL_DRAFT' | 'BRAND' | 'SUPPLIER' | 'SKU' | 'CHANNEL' | 'PARTNER_TYPE';
  scopeId?: string;
  ratePct: number; // Reference drafts: 5, 6, 8, 12 — NEVER official live policy until approved!
  effectiveFrom: string;
  effectiveTo?: string;
  status: 'DRAFT_PENDING_APPROVAL';
  noteVi: string;
}

export interface CommissionLedgerEntry {
  id: string;
  idempotencyKey: string;
  orderId: string;
  orderCode: string;
  buyerUserId: string;
  referrerUserId: string;
  sellingStoreId?: string;
  supplierId?: string;
  fulfillmentOwner?: string;
  attributionChannel: AttributionChannel;
  tier: 'F1_DIRECT'; // F2 & multi-level STRICTLY disabled!
  policyVersion: string;
  ratePct: number;
  eligibleNetSalesVnd: number;
  commissionVnd: number; // Integer VND, server-computed only
  direction: 'CREDIT' | 'DEBIT_REVERSAL';
  status: CommissionStatus;
  reasonVi: string;
  isDemo: true;
  createdAt: string;
}

export interface MembershipTierDraft {
  tier: 'MEMBER' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND' | 'SUPER_VIP';
  labelVi: string;
  thresholdVnd: number; // Reward Final reference: 0, 2M, 5M, 15M, 30M, 60M
  benefitPct: number;   // Reward Final reference: 0, 2, 3, 5, 8, 12
  status: 'DRAFT_PENDING_APPROVAL';
}

export interface RewardBudgetCalcInput {
  skuId?: string;
  netEligibleSalesVnd: number;
  cogsVnd: number;
  operatingCostVnd: number;
  storeBenefitVnd: number;
  membershipRatePct: number;
  directAffiliateRatePct: number;
  promotionVnd: number;
  approvedSubsidyBudgetVnd?: number;
}

export interface RewardBudgetCalcResult {
  mode: 'DRAFT_BUDGET_CHECK_ONLY';
  netEligibleSalesVnd: number;
  cogsVnd: number;
  operatingCostVnd: number;
  storeBenefitVnd: number;
  membershipRewardVnd: number;
  directAffiliateVnd: number;
  promotionVnd: number;
  totalProgramCostVnd: number;
  remainingContributionMarginVnd: number;
  negativeBudgetBlocked: boolean;
  conflicts: string[];
  disclaimerVi: string;
}

// ============================================================================
// V3.7 Universal Store ("Everyone Is A Store"), Creator Commerce & Legacy Rights
// ============================================================================
export type UniversalStoreType =
  | 'PHYSICAL_STORE'
  | 'PERSONAL_STORE'
  | 'CREATOR_STORE'
  | 'BUSINESS_STORE';

export interface CreatorCollection {
  id: string;
  title: string;
  description: string;
  /** Strictly references Shared Product Hub product IDs — zero duplication */
  productIds: string[];
  videoUrl?: string;
  disclosureText?: string;
  createdAt: string;
}

export type LegacyWorkflowStatus =
  | 'NOT_CONFIGURED'
  | 'BENEFICIARY_NOMINATED'
  | 'CLAIM_SUBMITTED'
  | 'UNDER_REVIEW'
  | 'DOCUMENT_VERIFIED'
  | 'DISPUTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'TRANSFER_COMPLETED';

export interface LegacyBeneficiaryNomination {
  fullName: string;
  relationship: string;
  contactMask: string;
  noteVi?: string;
  legalNoticeAccepted: true;
  nominatedAt: string;
  confersLegalInheritance: false;
}

export interface LegacyRightsProfile {
  userId: string;
  status: LegacyWorkflowStatus;
  nomination: LegacyBeneficiaryNomination | null;
  /** Separated buckets — zero password or customer PII stored here */
  rightsSeparation: {
    earnedAndConfirmedDemoVnd: number;
    unpaidPendingDemoVnd: number;
    futureEligibleNoteVi: string;
    operationalRightsNoteVi: string;
  };
  legalStatus: 'DRAFT_DISABLED';
  updatedAt: string;
}

export interface LegacyTransferClaim {
  id: string;
  ownerUserId: string;
  claimantUserId: string;
  claimantName: string;
  relationship: string;
  documentSummary: string;
  status: LegacyWorkflowStatus;
  disputed: boolean;
  disputeReason?: string;
  antiDuplicateKey: string;
  transferred: false;
  autoApprovedByAI: false;
  reviewerNote?: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// V3.9 Real Commerce, Legal Entity, One ID, Per-SKU Reward & Wallet Audit
// ============================================================================
export interface LegalEntity {
  id: string;
  legalName: string;
  shortName: string;
  entityType: 'JOINT_STOCK_COMPANY' | 'COOPERATIVE' | 'DEMO_ENTITY';
  /** Strictly null until officially verified — zero fabricated tax codes */
  taxCode: string | null;
  addressLabel: string;
  website?: string;
  brandIds: string[];
  supplierIds: string[];
  verificationStatus: 'PENDING_VERIFICATION' | 'DEMO_ONLY';
  sourceNoteVi: string;
}

export type OneIdCapabilityRole = 'BUYER' | 'AFFILIATE' | 'STORE' | 'CREATOR' | 'PARTNER';

export interface SkuRewardBudgetInput {
  skuId: string;
  orderStatus?: 'ELIGIBLE' | 'CANCELLED' | 'FAKE_FLAGGED' | 'INELIGIBLE';
  sellingPriceVnd?: number;
  cogsVnd: number;
  commercialDiscountVnd: number;
  storeBenefitVnd: number;
  referralCommissionVnd: number;
  customerPointsVnd: number;
  promotionVnd: number;
  operatingCostVnd: number;
  minContributionMarginPct?: number;
}

export interface SkuRewardBudgetResult {
  skuId: string;
  skuCode: string;
  eligible: boolean;
  ineligibleReason?: string;
  sellingPriceVnd: number;
  cogsVnd: number;
  commercialDiscountVnd: number;
  storeBenefitVnd: number;
  referralCommissionVnd: number;
  f2CommercialCommissionVnd: 0;
  customerPointsVnd: number;
  promotionVnd: number;
  operatingCostVnd: number;
  totalAllocatedBudgetVnd: number;
  contributionMarginVnd: number;
  contributionMarginPct: number;
  minMarginViolated: boolean;
  f2CommercialEnabled: false;
  mode: 'PER_SKU_BUDGET_CHECK_DRAFT';
}

export interface WalletAuditSummary {
  userId: string;
  pendingVnd: number;
  availableVnd: number;
  settledVnd: number;
  adjustedVnd: number;
  pointPending: number;
  pointAvailable: number;
  pointRedeemed: number;
  pointReversed: number;
  isEWallet: false;
  isPaymentInstrument: false;
  tokenIssued: 0;
  coinIssued: 0;
  legacyTransferEnabled: false;
  disclaimerVi: string;
}

