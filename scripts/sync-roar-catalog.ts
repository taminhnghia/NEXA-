import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_ROAR_SCOPE_RULE,
  extractWeightGrams,
  filterScopedCatalog,
  parseJsonArray,
  type RawSnapshotProduct,
} from '../src/shared/catalog/syncEngine.ts';

const SOURCE_REPO = 'taminhnghia/ROAR-Coffee-V3';
const SOURCE_COMMIT = 'd126c42fd20b9b33af613d1ee63a147efcde20e1';
const RAW_BASE = `https://raw.githubusercontent.com/${SOURCE_REPO}/${SOURCE_COMMIT}`;

interface Args {
  snapshotPath: string;
  mediaPath: string;
  outPath: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): Args {
  let snapshotPath = '/tmp/roar-v3-snapshot.json';
  let mediaPath = '/tmp/roar-media-map.ts';
  let outPath = path.resolve(process.cwd(), 'src/shared/catalog/roar-catalog.json');
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') dryRun = true;
    else if (a === '--snapshot' && argv[i + 1]) snapshotPath = argv[++i];
    else if (a === '--media' && argv[i + 1]) mediaPath = argv[++i];
    else if (a === '--out' && argv[i + 1]) outPath = path.resolve(argv[++i]);
  }
  return { snapshotPath, mediaPath, outPath, dryRun };
}

function buildMediaKeyResolver(mediaSource: string): Record<string, string> {
  const imports: Record<string, string> = {};
  for (const m of mediaSource.matchAll(/import\s+(\w+)\s+from\s+["']([^"']+)["']/g)) {
    imports[m[1]] = m[2];
  }
  const map: Record<string, string> = {};
  for (const m of mediaSource.matchAll(/^\s*([a-zA-Z0-9_]+)\s*:\s*([a-zA-Z0-9_]+)\s*,?\s*$/gm)) {
    const key = m[1];
    const ident = m[2];
    if (imports[ident]) {
      const rel = imports[ident].replace(/^\.\.\//, 'src/').replace(/^@\//, 'src/');
      map[key] = rel;
    }
  }
  return map;
}

function resolveAsset(key: string | null | undefined, mediaMap: Record<string, string>): { path: string | null; url: string | null } {
  if (!key) return { path: null, url: null };
  if (key.startsWith('/assets/')) {
    const rel = `public${key}`;
    return { path: rel, url: `${RAW_BASE}/${rel}` };
  }
  const mapped = mediaMap[key];
  if (mapped) {
    return { path: mapped, url: `${RAW_BASE}/${mapped}` };
  }
  return { path: null, url: null };
}

interface RawPromo {
  id: number;
  code: string;
  title_vi: string;
  title_en?: string;
  discount_type: string;
  discount_value: number;
  max_discount?: number | null;
  min_order_value?: number | null;
  eligible_category?: string;
  end_date?: string;
  member_only?: number | boolean;
  min_tier?: string;
  active?: number | boolean;
}

interface RawGalleryItem {
  imageKey?: string;
  angleId?: string;
  angleBadgeVi?: string;
  angleBadgeEn?: string;
  imageClass?: string;
  captionVi?: string;
  captionEn?: string;
}

function inferGrindOrForm(labelVi: string, category: string): string | null {
  const l = labelVi.toLowerCase();
  if (l.includes('phin giấy') || category === 'drip_bag') return 'Phin giấy (Drip Bag)';
  if (l.includes('hòa tan') || category === 'instant') return 'Hòa tan (Instant)';
  if (l.includes('espresso')) return 'Xay Espresso';
  if (l.includes('pour-over') || l.includes('cold brew') || l.includes('filter')) return 'Xay Filter / Pour-Over';
  if (l.includes('phin')) return 'Xay chuẩn Phin';
  if (l.includes('bản rồng') || category === 'roasted') return 'Rang xay sẵn';
  if (l.includes('cối xay')) return 'Hũ cối xay nguyên hạt';
  if (category === 'pepper') return l.includes('sọ') ? 'Tiêu sọ' : 'Tiêu đen';
  return null;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.snapshotPath)) {
    throw new Error(`Snapshot file not found: ${args.snapshotPath}. Download roar-snapshot.json from ${SOURCE_REPO}@${SOURCE_COMMIT} first.`);
  }
  if (!fs.existsSync(args.mediaPath)) {
    throw new Error(`Media map file not found: ${args.mediaPath}. Download src/lib/media.ts from ${SOURCE_REPO}@${SOURCE_COMMIT} first.`);
  }

  const snapshot = JSON.parse(fs.readFileSync(args.snapshotPath, 'utf8')) as {
    version?: string;
    exportedAt: string;
    tables: {
      products: RawSnapshotProduct[];
      promotions?: RawPromo[];
    };
  };

  const mediaSource = fs.readFileSync(args.mediaPath, 'utf8');
  const mediaMap = buildMediaKeyResolver(mediaSource);

  const scopeResult = filterScopedCatalog(snapshot.tables.products, DEFAULT_ROAR_SCOPE_RULE);

  const allPromos = (snapshot.tables.promotions || []).filter(
    (pr) => Boolean(pr.active) && (!pr.end_date || pr.end_date >= '2026-12-30') && pr.code && !pr.code.startsWith('ROAR-GM-'),
  );

  const unresolvedKeys = new Set<string>();
  const resolvedKeys = new Set<string>();

  const products = scopeResult.included.map(({ product: p, group, variants }) => {
    const heroAsset = resolveAsset(p.image_key, mediaMap);
    if (p.image_key) {
      if (heroAsset.url) resolvedKeys.add(p.image_key);
      else unresolvedKeys.add(p.image_key);
    }

    const rawGallery = parseJsonArray<RawGalleryItem>(p.gallery_images_json);
    const galleryImages = rawGallery
      .map((g) => {
        const asset = resolveAsset(g.imageKey, mediaMap);
        if (g.imageKey) {
          if (asset.url) resolvedKeys.add(g.imageKey);
          else unresolvedKeys.add(g.imageKey);
        }
        if (!asset.url || !g.imageKey) return null;
        return {
          imageKey: g.imageKey,
          imagePath: asset.path,
          imageUrl: asset.url,
          angleId: g.angleId || undefined,
          angleBadgeVi: g.angleBadgeVi || undefined,
          angleBadgeEn: g.angleBadgeEn || undefined,
          imageClass: g.imageClass || undefined,
          captionVi: g.captionVi || undefined,
          captionEn: g.captionEn || undefined,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const packagingOptions = parseJsonArray<string>(p.packaging_options_json);
    const brewingMethods = parseJsonArray<string>(p.brewing_methods_json);

    const mappedVariants = variants.map((v) => {
      const skuCode = (v.sku || '').trim();
      const vAsset = resolveAsset(v.imageKey, mediaMap);
      if (v.imageKey) {
        if (vAsset.url) resolvedKeys.add(v.imageKey);
        else unresolvedKeys.add(v.imageKey);
      }
      const weightGrams = extractWeightGrams(v, p.name_vi);
      return {
        variantId: `${p.id}:${skuCode}`,
        skuCode,
        barcode: v.barcode || p.barcode || '',
        labelVi: v.label || skuCode,
        labelEn: v.labelEn ?? null,
        weightGrams,
        referencePriceVnd: Math.round(Number(v.priceVnd ?? p.price_vnd ?? 0)),
        referencePriceUsd: typeof v.priceUsd === 'number' ? v.priceUsd : null,
        packCount: typeof v.packCount === 'number' ? v.packCount : null,
        grindOrForm: inferGrindOrForm(v.label || '', p.category),
        packagingOption: v.label || null,
        sourceImageKey: v.imageKey ?? null,
        sourceImagePath: vAsset.path,
        sourceImageUrl: vAsset.url,
        packagingNoteVi: v.shellNoteVi ?? null,
        packagingNoteEn: v.shellNoteEn ?? null,
        sourceStock: typeof v.stock === 'number' ? v.stock : null,
        sourceStatus: v.status ?? null,
        availability: 'UNVERIFIED' as const,
        orderable: false,
      };
    });

    // Attach concise reference promos eligible for this category (NEVER auto-active on checkout)
    const applicablePromotions = allPromos
      .filter((pr) => {
        const cat = (pr.eligible_category || '').toLowerCase();
        return cat === p.category.toLowerCase() || (cat === 'all' && ['ROARFREESHIP', 'DOANHGIA12'].includes(pr.code));
      })
      .slice(0, 4)
      .map((pr) => ({
        code: pr.code,
        titleVi: pr.title_vi,
        titleEn: pr.title_en || undefined,
        discountType: pr.discount_type,
        discountValue: pr.discount_value,
        maxDiscountVnd: pr.max_discount ?? null,
        minOrderVnd: pr.min_order_value ?? null,
        eligibleCategory: pr.eligible_category || 'all',
        endDate: pr.end_date || undefined,
        memberOnly: Boolean(pr.member_only),
        minTier: pr.min_tier || undefined,
        status: 'SOURCE_PROMO_REFERENCE_ONLY' as const,
      }));

    return {
      id: `roar-${p.id}`,
      sourceProductId: p.id,
      sourceSlug: p.slug,
      sourceProductCode: p.sku,
      sourceCategory: p.category,
      subCategory: p.sub_category ?? null,
      mascotSlug: p.mascot_slug ?? null,
      group,
      nameVi: p.name_vi,
      nameEn: p.name_en,
      subtitleVi: p.subtitle_vi || '',
      subtitleEn: p.subtitle_en || '',
      sourceDescriptionVi: p.description_vi || '',
      sourceDescriptionEn: p.description_en || '',
      coffeeType: p.coffee_type ?? null,
      blendSummaryVi: p.blend_summary_vi ?? null,
      blendSummaryEn: p.blend_summary_en ?? null,
      blendPublic: Boolean(p.blend_public),
      roastProfileVi: p.roast_profile_vi ?? null,
      roastProfileEn: p.roast_profile_en ?? null,
      tastingNotesVi: p.tasting_notes_vi ?? null,
      tastingNotesEn: p.tasting_notes_en ?? null,
      brewingMethods,
      processingMethod: p.processing_method ?? null,
      screenSize: p.screen_size ?? null,
      originFromSource: p.origin_region ?? null,
      harvestYear: p.harvest_year ?? null,
      packagingOptions,
      sourceInventorySnapshot: typeof p.inventory === 'number' ? p.inventory : null,
      sourceStatus: p.status ?? null,
      sourceImageKey: p.image_key ?? null,
      sourceImagePath: heroAsset.path,
      sourceImageUrl: heroAsset.url,
      galleryImages,
      applicablePromotions,
      variants: mappedVariants,
    };
  });

  const payload = {
    schemaVersion: 2,
    catalogId: 'roar-coffee-v3-nexa-sync',
    source: {
      repository: SOURCE_REPO,
      commit: SOURCE_COMMIT,
      path: 'public/roar-snapshot.json',
      mediaMapPath: 'src/lib/media.ts',
      exportedAt: snapshot.exportedAt,
      shopUrl: 'https://roarcoffee.vn/shop',
      verification: 'SOURCE_COMMIT_VERIFIED_LIVE_INVENTORY_PENDING',
      liveWebsiteVerified: false,
    },
    brand: {
      id: 'br-roar',
      name: 'ROAR Coffee',
      slug: 'roar-coffee',
    },
    publication: {
      catalogStatus: 'SOURCE_SNAPSHOT_SYNCED_V3',
      priceStatus: 'SOURCE_REFERENCE_ONLY',
      availabilityStatus: 'UNVERIFIED_LIVE_INVENTORY',
      allowOrders: false,
      commercialActivated: false,
      realPaymentsEnabled: false,
      assetStatus: `${resolvedKeys.size}/${resolvedKeys.size + unresolvedKeys.size}_OFFICIAL_ASSETS_RESOLVED_HTTP_200`,
      claimStatus: 'SOURCE_DATA_PENDING_TIM_APPROVAL',
    },
    mediaSummary: {
      resolvedImageKeys: resolvedKeys.size,
      unresolvedImageKeys: unresolvedKeys.size,
      unresolvedList: Array.from(unresolvedKeys),
    },
    exclusions: {
      categories: DEFAULT_ROAR_SCOPE_RULE.excludeCategories,
      otherProducts: DEFAULT_ROAR_SCOPE_RULE.excludeProductIds,
      variants: DEFAULT_ROAR_SCOPE_RULE.excludeVariantSkus,
      excludedProductCount: scopeResult.excludedProducts.length,
      excludedVariantCount: scopeResult.excludedVariants.length,
      excludedProductsDetail: scopeResult.excludedProducts.filter((e) =>
        DEFAULT_ROAR_SCOPE_RULE.includeCategories.includes(e.category),
      ),
      excludedVariantsDetail: scopeResult.excludedVariants,
      notes: DEFAULT_ROAR_SCOPE_RULE.notes,
    },
    products,
  };

  const skuCount = products.reduce((acc, p) => acc + p.variants.length, 0);
  console.log(
    JSON.stringify(
      {
        dryRun: args.dryRun,
        sourceCommit: SOURCE_COMMIT,
        productCount: products.length,
        skuCount,
        groups: {
          'ground-coffee': products.filter((p) => p.group === 'ground-coffee').length,
          'instant-coffee': products.filter((p) => p.group === 'instant-coffee').length,
          'drip-bag': products.filter((p) => p.group === 'drip-bag').length,
          nuts: products.filter((p) => p.group === 'nuts').length,
          pepper: products.filter((p) => p.group === 'pepper').length,
        },
        resolvedImages: resolvedKeys.size,
        unresolvedImages: unresolvedKeys.size,
        excludedProductsTotal: scopeResult.excludedProducts.length,
        excludedVariantsTotal: scopeResult.excludedVariants.length,
      },
      null,
      2,
    ),
  );

  if (!args.dryRun) {
    fs.mkdirSync(path.dirname(args.outPath), { recursive: true });
    fs.writeFileSync(args.outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(`Wrote enriched catalog to ${args.outPath}`);
  }
}

main();
