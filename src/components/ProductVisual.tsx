import React, { useState } from 'react';
import { Coffee, Package } from 'lucide-react';
import type { Product } from '../shared/types.ts';
import { useNexa } from '../lib/context.tsx';

interface ProductVisualProps {
  product: Pick<
    Product,
    'glyphType' | 'accentColor' | 'nameVi' | 'historicalCampaignLabel' | 'imageUrl' | 'brandId' | 'catalogGroup' | 'sourceProductCode'
  >;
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
  const officialSnapshotLabel = en ? 'Source snapshot' : 'Ảnh nguồn ROAR';
  const isRoar = product.brandId === 'br-roar';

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
            {officialSnapshotLabel}
          </span>
        )}
      </div>
    );
  }

  // For real ROAR snapshot items whose packaging image keys are unresolved,
  // avoid showing fabricated/generic product packaging photos.
  if (isRoar) {
    const GroupIcon = product.catalogGroup === 'nuts' || product.catalogGroup === 'pepper' ? Package : Coffee;
    return (
      <div
        className={`nexa-product-visual relative flex w-full flex-col items-center justify-center overflow-hidden border-b border-[#EFECE6] bg-gradient-to-br from-[#FBF8F4] to-[#F2ECE3] p-4 text-center ${className}`}
        role="img"
        aria-label={`${product.nameVi} — ${pendingOfficialLabel}`}
      >
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundColor: product.accentColor || '#5C341D' }}
        >
          <GroupIcon className="h-6 w-6" strokeWidth={1.8} />
        </div>
        {product.sourceProductCode && (
          <span className="mt-2.5 font-mono-tabular text-[10px] font-semibold tracking-wider text-[#7A6A58]">
            {product.sourceProductCode}
          </span>
        )}
        {!compact && (
          <span className="mt-1.5 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#5C341D] ring-1 ring-[#E4DDD2]">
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
