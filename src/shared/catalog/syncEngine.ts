import type { Product, ProductSKU, RoarCatalogGroup } from '../types.ts';

export interface CatalogScopeRule {
  brandId: string;
  includeCategories: string[];
  excludeCategories: string[];
  excludeProductIds: number[];
  excludeProductCodes: string[];
  excludeVariantSkus: string[];
  excludeVariantLabelPatterns: string[];
  excludeVariantSkuSuffixes: string[];
  categoryGroupMap: Record<string, RoarCatalogGroup>;
  notes: string[];
}

export interface RawSnapshotVariant {
  sku?: string;
  barcode?: string;
  label?: string;
  labelEn?: string | null;
  priceVnd?: number;
  priceUsd?: number | null;
  weightGrams?: number;
  weightG?: number;
  packCount?: number | null;
  imageKey?: string | null;
  stock?: number | null;
  status?: string | null;
  shellNoteVi?: string | null;
  shellNoteEn?: string | null;
}

export interface RawSnapshotProduct {
  id: number;
  slug: string;
  sku: string;
  barcode?: string;
  category: string;
  sub_category?: string | null;
  name_vi: string;
  name_en: string;
  subtitle_vi?: string;
  subtitle_en?: string;
  description_vi?: string;
  description_en?: string;
  coffee_type?: string | null;
  blend_summary_vi?: string | null;
  blend_summary_en?: string | null;
  blend_public?: number | boolean | null;
  roast_profile_vi?: string | null;
  roast_profile_en?: string | null;
  tasting_notes_vi?: string | null;
  tasting_notes_en?: string | null;
  brewing_methods_json?: string | null;
  variants_json?: string | null;
  packaging_options_json?: string | null;
  price_vnd?: number;
  price_usd?: number | null;
  inventory?: number | null;
  status?: string | null;
  mascot_slug?: string | null;
  screen_size?: string | null;
  processing_method?: string | null;
  origin_region?: string | null;
  harvest_year?: string | null;
  image_key?: string | null;
  gallery_images_json?: string | null;
}

export interface ExcludedProductRecord {
  id: number;
  sku: string;
  nameVi: string;
  category: string;
  reason: string;
}

export interface ExcludedVariantRecord {
  productId: number;
  sku: string;
  label: string;
  reason: string;
}

export interface SyncScopeFilterResult {
  included: Array<{
    product: RawSnapshotProduct;
    group: RoarCatalogGroup;
    variants: RawSnapshotVariant[];
  }>;
  excludedProducts: ExcludedProductRecord[];
  excludedVariants: ExcludedVariantRecord[];
}

export interface SyncDiffReport {
  brandId: string;
  dryRun: boolean;
  insertedProducts: number;
  updatedProducts: number;
  unchangedProducts: number;
  insertedSkus: number;
  updatedSkus: number;
  duplicateSkuWarnings: string[];
  totalProductsAfter: number;
  totalSkusAfter: number;
}

export interface SyncRunResult extends SyncDiffReport {
  products: Product[];
}

/**
 * Approved scope for ROAR Coffee V3 → NEXA Shop sync.
 * Strictly excludes green_bean, roasted_beans, gift_voucher, whole-bean variants,
 * unspecified-grind packs, and held reconciliation SKUs.
 */
export const DEFAULT_ROAR_SCOPE_RULE: CatalogScopeRule = {
  brandId: 'br-roar',
  includeCategories: ['roasted', 'instant', 'drip_bag', 'nuts_snacks_cacao', 'pepper'],
  excludeCategories: ['green_bean', 'roasted_beans', 'gift_voucher'],
  excludeProductIds: [
    3, // Signature Reserve: WB + unspecified-grind gift packs
    7, // Espresso Gold: WB + unspecified-grind 1kg HORECA pack
    626, // Xoài sấy dẻo (dried fruit — outside approved food-nut scope)
    627, // Nho vàng sấy khô (dried fruit — outside approved food-nut scope)
    630, // Bột cacao (cacao powder — outside approved food-nut scope)
  ],
  excludeProductCodes: [],
  excludeVariantSkus: [
    'RC-RST-DAM-500G-PHIN', // Held for pricing reconciliation vs RC-RX-DAM-500G (370k vs 139k)
    'RC-RST-RHB-1KG-HRC', // Unspecified grind HORECA pack
    'RC-RST-ARS-1KG-BRS', // Unspecified grind Barista pack
    'RC-RST-ESP-1KG-BRS', // Unspecified grind Barista pack
  ],
  excludeVariantLabelPatterns: [
    'whole bean',
    'hạt rang',
    'nguyên hạt',
    'gift box',
    'gift set',
    'unspecified',
  ],
  excludeVariantSkuSuffixes: ['-WB'],
  categoryGroupMap: {
    roasted: 'ground-coffee',
    instant: 'instant-coffee',
    drip_bag: 'drip-bag',
    nuts_snacks_cacao: 'nuts',
    pepper: 'pepper',
  },
  notes: [
    'Exclude green_bean, roasted_beans, and gift_voucher categories completely.',
    'Exclude Whole Bean (-WB) and unspecified-grind variants even inside roasted category.',
    'Hold products 3 (Signature Reserve) and 7 (Espresso Gold): zero explicitly ground variants.',
    'Hold products 626 (dried mango), 627 (golden raisins), 630 (cacao powder) pending explicit scope opt-in.',
    'Hold RC-RST-DAM-500G-PHIN for pricing reconciliation against RC-RX-DAM-500G; no silent replacement.',
  ],
};

export function parseJsonArray<T = unknown>(raw?: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function extractWeightGrams(variant: RawSnapshotVariant, productName?: string): number {
  const direct = variant.weightGrams ?? variant.weightG;
  if (typeof direct === 'number' && Number.isFinite(direct) && direct > 0) return Math.round(direct);

  const text = `${variant.label || ''} ${variant.sku || ''} ${productName || ''}`.toLowerCase();
  const multMatch = text.match(/(\d+)\s*(?:gói|phin|x|×)\s*(?:x|×)?\s*(\d+)\s*g/i);
  if (multMatch) {
    const a = Number(multMatch[1]);
    const b = Number(multMatch[2]);
    if (a > 0 && b > 0) return a * b;
  }
  const kgMatch = text.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  if (kgMatch) {
    const kg = Number(kgMatch[1].replace(',', '.'));
    if (kg > 0) return Math.round(kg * 1000);
  }
  const gMatch = text.match(/(\d+)\s*g\b/i);
  if (gMatch) {
    const g = Number(gMatch[1]);
    if (g > 0) return g;
  }
  return 0;
}

export function shouldExcludeVariant(
  product: RawSnapshotProduct,
  variant: RawSnapshotVariant,
  rule: CatalogScopeRule,
): string | null {
  const sku = (variant.sku || '').trim();
  const labelLower = (variant.label || '').toLowerCase();
  if (!sku) return 'Missing SKU code';
  if (rule.excludeVariantSkus.includes(sku)) {
    return sku === 'RC-RST-DAM-500G-PHIN'
      ? 'Held for pricing reconciliation with RC-RX-DAM-500G'
      : 'Excluded SKU by scope policy (unspecified grind or held pack)';
  }
  if (rule.excludeVariantSkuSuffixes.some((sfx) => sku.toUpperCase().endsWith(sfx.toUpperCase()))) {
    return `Whole-bean SKU suffix (${sku})`;
  }
  if (product.category === 'roasted') {
    const hitPattern = rule.excludeVariantLabelPatterns.find((pat) => labelLower.includes(pat));
    if (hitPattern) {
      return `Excluded roasted variant label matching "${hitPattern}"`;
    }
  }
  return null;
}

export function filterScopedCatalog(
  sourceProducts: RawSnapshotProduct[],
  rule: CatalogScopeRule = DEFAULT_ROAR_SCOPE_RULE,
): SyncScopeFilterResult {
  const included: SyncScopeFilterResult['included'] = [];
  const excludedProducts: ExcludedProductRecord[] = [];
  const excludedVariants: ExcludedVariantRecord[] = [];

  for (const product of sourceProducts) {
    if (rule.excludeCategories.includes(product.category) || !rule.includeCategories.includes(product.category)) {
      excludedProducts.push({
        id: product.id,
        sku: product.sku,
        nameVi: product.name_vi,
        category: product.category,
        reason: `Excluded category: ${product.category}`,
      });
      continue;
    }

    if (rule.excludeProductIds.includes(product.id) || rule.excludeProductCodes.includes(product.sku)) {
      excludedProducts.push({
        id: product.id,
        sku: product.sku,
        nameVi: product.name_vi,
        category: product.category,
        reason: `Explicitly excluded product (${product.sub_category || product.sku})`,
      });
      continue;
    }

    const rawVariants = parseJsonArray<RawSnapshotVariant>(product.variants_json);
    const validVariants: RawSnapshotVariant[] = [];

    for (const v of rawVariants) {
      const reason = shouldExcludeVariant(product, v, rule);
      if (reason) {
        excludedVariants.push({
          productId: product.id,
          sku: v.sku || 'NO_SKU',
          label: v.label || '',
          reason,
        });
      } else {
        validVariants.push(v);
      }
    }

    if (validVariants.length === 0) {
      excludedProducts.push({
        id: product.id,
        sku: product.sku,
        nameVi: product.name_vi,
        category: product.category,
        reason: 'No valid in-scope variants after variant-level filtering',
      });
      continue;
    }

    const group = rule.categoryGroupMap[product.category];
    if (!group) {
      excludedProducts.push({
        id: product.id,
        sku: product.sku,
        nameVi: product.name_vi,
        category: product.category,
        reason: `Unmapped category group: ${product.category}`,
      });
      continue;
    }

    included.push({ product, group, variants: validVariants });
  }

  return { included, excludedProducts, excludedVariants };
}

function stableProductSignature(product: Product): string {
  return JSON.stringify({
    id: product.id,
    nameVi: product.nameVi,
    nameEn: product.nameEn,
    specSummary: product.specSummary,
    imageUrl: product.imageUrl || null,
    blendSummaryVi: product.blendSummaryVi || null,
    roastProfileVi: product.roastProfileVi || null,
    tastingNotesVi: product.tastingNotesVi || null,
    galleryCount: product.galleryImages?.length || 0,
    skus: product.skus
      .map((s) => `${s.skuCode}:${s.priceVnd}:${s.weightGrams}:${s.barcode || ''}:${s.imageUrl || ''}:${s.label}`)
      .sort(),
  });
}

/**
 * Reusable, brand-agnostic, idempotent catalog sync engine keyed by (product.id, sku.skuCode).
 * Safe to re-run repeatedly with dryRun=true to inspect diffs before writing.
 */
export function runCatalogSync(
  existingProducts: Product[],
  incomingProducts: Product[],
  options: { brandId: string; dryRun?: boolean },
): SyncRunResult {
  const dryRun = Boolean(options.dryRun);
  const byId = new Map<string, Product>();
  const duplicateSkuWarnings: string[] = [];
  const seenIncomingSkus = new Set<string>();

  for (const p of existingProducts) {
    byId.set(p.id, { ...p, skus: p.skus.map((s) => ({ ...s })) });
  }

  let insertedProducts = 0;
  let updatedProducts = 0;
  let unchangedProducts = 0;
  let insertedSkus = 0;
  let updatedSkus = 0;

  for (const incoming of incomingProducts) {
    for (const s of incoming.skus) {
      if (seenIncomingSkus.has(s.skuCode)) {
        duplicateSkuWarnings.push(`Duplicate SKU in incoming batch: ${s.skuCode} (${incoming.id})`);
      }
      seenIncomingSkus.add(s.skuCode);
    }

    const existing = byId.get(incoming.id);
    if (!existing) {
      insertedProducts += 1;
      insertedSkus += incoming.skus.length;
      if (!dryRun) {
        byId.set(incoming.id, { ...incoming, skus: incoming.skus.map((s) => ({ ...s })) });
      }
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

    const merged: Product = {
      ...existing,
      ...incoming,
      skus: Array.from(skuMap.values()),
    };

    if (stableProductSignature(existing) === stableProductSignature(merged)) {
      unchangedProducts += 1;
    } else {
      updatedProducts += 1;
    }

    if (!dryRun) {
      byId.set(incoming.id, merged);
    }
  }

  const finalProducts = Array.from(byId.values());
  return {
    brandId: options.brandId,
    dryRun,
    insertedProducts,
    updatedProducts,
    unchangedProducts,
    insertedSkus,
    updatedSkus,
    duplicateSkuWarnings,
    totalProductsAfter: finalProducts.length,
    totalSkusAfter: finalProducts.reduce((acc, p) => acc + p.skus.length, 0),
    products: finalProducts,
  };
}
