import React from 'react';
import type { Product } from '../shared/types.ts';
import { useNexa } from '../lib/context.tsx';

interface ProductVisualProps {
  product: Pick<Product, 'glyphType' | 'accentColor' | 'nameVi' | 'historicalCampaignLabel'>;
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
  const label = locale === 'en' ? 'Illustrative' : 'Minh họa';

  return (
    <div
      className={`nexa-product-visual group relative w-full overflow-hidden ${className}`}
      role="img"
      aria-label={`${product.nameVi} — ${label}`}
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
          {label}
        </span>
      )}
    </div>
  );
};
