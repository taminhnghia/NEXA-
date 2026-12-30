import React, { useState } from 'react';
import {
  Coffee,
  Droplets,
  Gift,
  Leaf,
  Milk,
  Package,
  Sparkles,
  SprayCan,
  Utensils,
  Wheat,
} from 'lucide-react';
import type { Product } from '../shared/types.ts';

export type ThumbnailSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'card' | 'hero';

const SIZE_CLASSES: Record<ThumbnailSize, string> = {
  xs: 'h-8 w-8 rounded-lg',
  sm: 'h-10 w-10 rounded-lg',
  md: 'h-12 w-12 rounded-xl',
  lg: 'h-16 w-16 rounded-xl',
  xl: 'h-20 w-20 rounded-2xl',
  card: 'aspect-square w-full rounded-xl',
  hero: 'aspect-[4/3] w-full rounded-2xl',
};

const ICON_SIZES: Record<ThumbnailSize, string> = {
  xs: 'h-4 w-4',
  sm: 'h-5 w-5',
  md: 'h-6 w-6',
  lg: 'h-7 w-7',
  xl: 'h-8 w-8',
  card: 'h-10 w-10',
  hero: 'h-12 w-12',
};

interface ProductThumbnailProps {
  product: Partial<
    Pick<
      Product,
      | 'nameVi'
      | 'imageUrl'
      | 'glyphType'
      | 'accentColor'
      | 'categorySlug'
      | 'brandId'
      | 'isCombo'
      | 'isDemo'
      | 'lifecycleStatus'
    >
  > & { nameVi: string };
  variantImageUrl?: string | null;
  size?: ThumbnailSize;
  className?: string;
}

function getCategoryIcon(product: ProductThumbnailProps['product']) {
  if (product.isCombo) return Gift;
  if (product.categorySlug === 'tinh-dau-thao-moc' || product.categorySlug === 'nguyen-lieu-b2b') return Droplets;
  if (product.categorySlug === 'cham-soc-gia-dinh') return SprayCan;
  if (product.categorySlug === 'cham-soc-ca-nhan') return Sparkles;
  switch (product.glyphType) {
    case 'coffee':
      return Coffee;
    case 'rice':
      return Wheat;
    case 'milk':
      return Milk;
    case 'sugar':
      return Utensils;
    case 'ocop':
      return Leaf;
    case 'combo':
      return Gift;
    case 'homecare':
      return SprayCan;
    case 'personal':
      return Sparkles;
    default:
      return Package;
  }
}

/**
 * Global Product Always Visual component.
 * Priority: variant official photo -> product official photo -> category icon fallback.
 */
export const ProductThumbnail: React.FC<ProductThumbnailProps> = ({
  product,
  variantImageUrl,
  size = 'md',
  className = '',
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const candidateSrc = variantImageUrl || product.imageUrl || null;
  const showImage = Boolean(candidateSrc && failedSrc !== candidateSrc);
  const Icon = getCategoryIcon(product);
  const isComingSoon = product.lifecycleStatus === 'COMING_SOON';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#E4E8F0] bg-[#F7F8FA] ${SIZE_CLASSES[size]} ${className}`}
      role="img"
      aria-label={product.nameVi}
    >
      {showImage && candidateSrc ? (
        <img
          src={candidateSrc}
          alt={product.nameVi}
          loading={size === 'hero' ? 'eager' : 'lazy'}
          onError={() => setFailedSrc(candidateSrc)}
          className="h-full w-full object-contain bg-white"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center text-white"
          style={{
            background: `linear-gradient(135deg, ${product.accentColor || '#0A1D4F'}E6, ${product.accentColor || '#174A91'})`,
          }}
        >
          <Icon className={ICON_SIZES[size]} strokeWidth={1.8} />
        </div>
      )}
      {isComingSoon && (size === 'card' || size === 'hero') && (
        <span className="absolute left-2 top-2 rounded-md bg-[#0A1D4F]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#D6A532]">
          Coming Soon
        </span>
      )}
    </div>
  );
};
