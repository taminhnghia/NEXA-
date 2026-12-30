import React from 'react';
import type { Product } from '../shared/types.ts';
import { useNexa } from '../lib/context.tsx';

interface ProductVisualProps {
  product: Pick<Product, 'glyphType' | 'accentColor' | 'nameVi' | 'historicalCampaignLabel'>;
  className?: string;
  compact?: boolean;
}

// A single local editorial photo atlas: illustrations of categories, not actual SKU packaging.
const ATLAS: Record<Product['glyphType'], string> = {
  rice: '0% 0%', coffee: '33.333% 0%', milk: '66.667% 0%', sugar: '100% 0%',
  homecare: '0% 100%', personal: '33.333% 100%', combo: '66.667% 100%', ocop: '100% 100%',
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product, className = 'aspect-[4/3]', compact = false,
}) => {
  const { locale } = useNexa();
  const label = locale === 'en' ? 'Illustrative photo' : 'Ảnh minh họa';
  return <div className={`nexa-product-visual relative w-full overflow-hidden ${className}`} role="img"
    aria-label={`${product.nameVi} — ${label}`}>
    <div className="absolute left-0 top-1/2 aspect-square w-full -translate-y-1/2" style={{ backgroundImage: 'url(/images/essentials-atlas.webp)', backgroundSize: '400% 200%', backgroundPosition: ATLAS[product.glyphType] || ATLAS.combo, backgroundRepeat: 'no-repeat' }} />
    {!compact && <span className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[9px] font-medium text-[#55627A]">{label}</span>}
  </div>;
};
