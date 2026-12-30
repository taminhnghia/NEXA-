import React from 'react';
import {
  Coffee,
  Droplets,
  Heart,
  Leaf,
  Milk,
  Package,
  Sparkles,
  Wheat,
} from 'lucide-react';
import type { Product } from '../shared/types.ts';

interface ProductVisualProps {
  product: Pick<Product, 'glyphType' | 'accentColor' | 'nameVi' | 'historicalCampaignLabel'>;
  className?: string;
  compact?: boolean;
}

const GLYPH_LABELS: Record<Product['glyphType'], string> = {
  rice: 'Lúa gạo',
  coffee: 'Cà phê',
  milk: 'Sữa & Dinh dưỡng',
  sugar: 'Đường & Gia vị',
  homecare: 'Chăm sóc nhà',
  personal: 'Cá nhân',
  combo: 'Combo',
  ocop: 'Vùng trồng',
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = 'aspect-[4/3]',
  compact = false,
}) => {
  const Icon =
    product.glyphType === 'rice'
      ? Wheat
      : product.glyphType === 'coffee'
        ? Coffee
        : product.glyphType === 'milk'
          ? Milk
          : product.glyphType === 'sugar'
            ? Droplets
            : product.glyphType === 'homecare'
              ? Sparkles
              : product.glyphType === 'personal'
                ? Heart
                : product.glyphType === 'ocop'
                  ? Leaf
                  : Package;

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-[#F5F7FA] ${className}`}
      role="img"
      aria-label={`${product.nameVi} — hình minh họa DEMO`}
    >
      {/* Subtle geometric studio backdrop */}
      <div
        className="absolute -bottom-6 -right-6 h-28 w-28 rounded-full opacity-[0.09]"
        style={{ backgroundColor: product.accentColor }}
      />
      <div
        className="absolute -left-6 -top-6 h-20 w-20 rounded-full opacity-[0.07]"
        style={{ backgroundColor: '#0A1D4F' }}
      />

      {/* Clean typographic studio pack card */}
      <div
        className={`relative flex flex-col items-center justify-center border border-[#E4E8F0] bg-white shadow-sm ${
          compact ? 'h-14 w-12 rounded-lg p-1.5' : 'h-[72%] w-[58%] max-w-[148px] rounded-xl p-3'
        }`}
      >
        <div
          className="h-1.5 w-8 rounded-full"
          style={{ backgroundColor: product.accentColor }}
        />
        <Icon
          className={compact ? 'mt-1.5 h-5 w-5' : 'mt-3 h-8 w-8'}
          style={{ color: product.accentColor }}
          strokeWidth={1.6}
        />
        {!compact && (
          <>
            <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#55627A]">
              {GLYPH_LABELS[product.glyphType]}
            </span>
            <span className="mt-1 line-clamp-1 text-center text-[10px] font-medium text-[#0A1D4F]">
              {product.historicalCampaignLabel ? 'NHÁP LỊCH SỬ' : 'MẪU DEMO'}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
