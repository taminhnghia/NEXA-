import React, { useState } from 'react';
import { Coffee, Droplets, Gift, Leaf, Package, Sparkles, SprayCan } from 'lucide-react';
import type { Product } from '../shared/types.ts';
import { useNexa } from '../lib/context.tsx';

interface ProductVisualProps {
  product: Pick<
    Product,
    | 'glyphType'
    | 'accentColor'
    | 'nameVi'
    | 'historicalCampaignLabel'
    | 'imageUrl'
    | 'brandId'
    | 'catalogGroup'
    | 'sourceProductCode'
  > & {
    isDemo?: boolean;
    categorySlug?: string;
    isCombo?: boolean;
    lifecycleStatus?: Product['lifecycleStatus'];
  };
  className?: string;
  compact?: boolean;
}

// Single local editorial photography atlas matching PR #1 (category illustrations, not real SKU packaging).
const ATLAS: Record<Product['glyphType'], string> = {
  rice: '0% 0%',
  coffee: '33.333% 0%',
  milk: '66.667% 0%',
  sugar: '100% 0%',
  homecare: '0% 100%',
  personal: '33.333% 100%',
  combo: '66.667% 100%',
  ocop: '100% 100%',
};

const REAL_BRAND_IDS = new Set(['br-roar', 'br-pure', 'br-onlin', 'br-kittdy', 'br-yuri']);

function pickRealBrandIcon(product: ProductVisualProps['product']) {
  if (product.brandId === 'br-roar') {
    return product.catalogGroup === 'nuts' || product.catalogGroup === 'pepper' ? Package : Coffee;
  }
  if (product.isCombo) return Gift;
  if (product.categorySlug === 'tinh-dau-thao-moc' || product.categorySlug === 'nguyen-lieu-b2b') return Droplets;
  if (product.categorySlug === 'cham-soc-gia-dinh' || product.glyphType === 'homecare') return SprayCan;
  if (product.categorySlug === 'cham-soc-ca-nhan' || product.glyphType === 'personal') return Sparkles;
  if (product.glyphType === 'ocop') return Leaf;
  return Package;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = 'aspect-[4/3]',
  compact = false,
}) => {
  const { locale } = useNexa();
  const [imgFailed, setImgFailed] = useState(false);
  const en = locale === 'en';
  const illustrativeLabel = en ? 'Illustrative' : 'Minh họa';
  const pendingOfficialLabel = en ? 'Pending official photo' : 'Chờ ảnh bao bì chính thức';
  const isRoar = product.brandId === 'br-roar';
  const isRealBrand = product.isDemo === false || (product.brandId ? REAL_BRAND_IDS.has(product.brandId) : false);
  const isComingSoon = product.lifecycleStatus === 'COMING_SOON';
  const sourcePhotoLabel = isRoar
    ? en
      ? 'Source snapshot'
      : 'Ảnh nguồn ROAR'
    : en
      ? 'Official photo'
      : 'Ảnh chính thức';

  if (product.imageUrl && !imgFailed) {
    return (
      <div
        className={`nexa-product-visual group relative w-full overflow-hidden bg-[#F7F5F2] ${className}`}
        role="img"
        aria-label={product.nameVi}
      >
        <img
          src={product.imageUrl}
          alt={product.nameVi}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        {!compact && (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-white/92 px-1.5 py-0.5 text-[10px] font-semibold text-[#0A1D4F] backdrop-blur-xs">
            {sourcePhotoLabel}
          </span>
        )}
        {isComingSoon && !compact && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-[#0A1D4F]/92 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#D6A532]">
            Coming Soon
          </span>
        )}
      </div>
    );
  }

  // For real-source brands lacking verified packaging photos, render a crisp category-icon visual
  // instead of showing generic/fabricated packaging photography.
  if (isRealBrand) {
    const GroupIcon = pickRealBrandIcon(product);
    const accent = product.accentColor || (isRoar ? '#5C341D' : '#174A91');
    return (
      <div
        className={`nexa-product-visual relative flex w-full flex-col items-center justify-center overflow-hidden border-b border-[#EFECE6] bg-gradient-to-br from-[#FBF8F4] to-[#F2F4F8] p-4 text-center ${className}`}
        role="img"
        aria-label={`${product.nameVi} — ${pendingOfficialLabel}`}
      >
        {isComingSoon && !compact && (
          <span className="absolute left-2 top-2 rounded-md bg-[#0A1D4F] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#D6A532]">
            Coming Soon
          </span>
        )}
        <div
          className={`${compact ? 'h-9 w-9 rounded-xl' : 'h-12 w-12 rounded-2xl'} flex items-center justify-center text-white shadow-sm`}
          style={{ backgroundColor: accent }}
        >
          <GroupIcon className={compact ? 'h-4 w-4' : 'h-6 w-6'} strokeWidth={1.8} />
        </div>
        {!compact && product.sourceProductCode && (
          <span className="mt-2.5 font-mono-tabular text-[10px] font-semibold tracking-wider text-[#55627A]">
            {product.sourceProductCode}
          </span>
        )}
        {!compact && (
          <span className="mt-1.5 rounded-md bg-white/92 px-2 py-0.5 text-[10px] font-medium text-[#0A1D4F] ring-1 ring-[#E4E8F0]">
            {pendingOfficialLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`nexa-product-visual group relative w-full overflow-hidden ${className}`}
      role="img"
      aria-label={`${product.nameVi} — ${illustrativeLabel}`}
    >
      <div
        className="absolute left-0 top-1/2 aspect-square w-full -translate-y-1/2 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        style={{
          backgroundImage: 'url(/images/essentials-atlas.webp)',
          backgroundSize: '400% 200%',
          backgroundPosition: ATLAS[product.glyphType] || ATLAS.combo,
          backgroundRepeat: 'no-repeat',
        }}
      />
      {!compact && (
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-[#55627A] backdrop-blur-xs">
          {illustrativeLabel}
        </span>
      )}
    </div>
  );
};
