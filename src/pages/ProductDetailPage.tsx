import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Heart,
  Info,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatUnitPrice, formatVnd, getDict } from '../shared/i18n.ts';
import { ProductVisual } from '../components/ProductVisual.tsx';
import { ShareButton } from '../components/ShareButton.tsx';

const WISHLIST_STORAGE_KEY = 'nexa_roar_wishlist_v1';

interface GalleryItem {
  id: string;
  imageUrl?: string;
  angleBadge?: string;
  caption?: string;
  imageClass?: string;
  sourceLabel?: string;
}

type DetailTab = 'overview' | 'sensory' | 'passport' | 'promos';

function readWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const ProductDetailPage: React.FC<{ productId: string }> = ({ productId }) => {
  const { bootstrap, locale, addToCart, notify, api, user } = useNexa();
  const { navigate } = useRouter();
  const t = getDict(locale);
  const en = locale === 'en';
  const product = bootstrap?.products.find((p) => p.id === productId || p.slug === productId);

  const [selectedSkuIdx, setSelectedSkuIdx] = useState(0);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [qty, setQty] = useState(1);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportMsg, setReportMsg] = useState('');
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [wishlist, setWishlist] = useState<string[]>(() => readWishlist());

  // Reset selections cleanly when navigating to another product
  useEffect(() => {
    setSelectedSkuIdx(0);
    setActiveSlideIdx(0);
    setQty(1);
    setActiveTab('overview');
    setReportOpen(false);
    setReportMsg('');
  }, [productId]);

  const sku = product ? product.skus[selectedSkuIdx] || product.skus[0] : undefined;

  const gallery = useMemo<GalleryItem[]>(() => {
    if (!product || !sku) return [];
    const items: GalleryItem[] = [];
    const seen = new Set<string>();

    const push = (item: GalleryItem) => {
      if (!item.imageUrl) return;
      const key = `${item.imageUrl}|${item.angleBadge || ''}`;
      if (seen.has(key)) return;
      seen.add(key);
      items.push(item);
    };

    if (sku.imageUrl) {
      push({
        id: `sku-${sku.skuCode}`,
        imageUrl: sku.imageUrl,
        angleBadge: en ? 'Selected SKU' : 'Quy cách đang chọn',
        caption: `${en && sku.labelEn ? sku.labelEn : sku.label} · ${sku.skuCode}`,
      });
    }

    if (product.imageUrl) {
      push({
        id: `hero-${product.id}`,
        imageUrl: product.imageUrl,
        angleBadge: en ? 'Main' : 'Ảnh chính',
        caption: en ? product.nameEn : product.nameVi,
      });
    }

    for (const s of product.skus) {
      if (s.imageUrl) {
        push({
          id: `alt-${s.skuCode}`,
          imageUrl: s.imageUrl,
          angleBadge: s.label,
          caption: `${s.label} · ${formatVnd(s.priceVnd, locale)}`,
        });
      }
    }

    for (const g of product.galleryImages || []) {
      push({
        id: `gal-${g.angleId || g.imageKey}`,
        imageUrl: g.imageUrl,
        angleBadge: en ? g.angleBadgeEn || g.angleBadgeVi : g.angleBadgeVi,
        caption: en ? g.captionEn || g.captionVi : g.captionVi,
        imageClass: g.imageClass,
      });
    }

    return items;
  }, [product, sku, en, locale]);

  // Update SEO document title & description dynamically (keeps noindex intact)
  useEffect(() => {
    if (!product) return;
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';
    document.title = product.seoTitle || `${product.nameVi} | NEXA LIFE`;
    if (metaDesc && (product.seoDescription || product.shortDescription)) {
      metaDesc.setAttribute('content', product.seoDescription || product.shortDescription || prevDesc);
    }
    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
    };
  }, [product]);

  // Switch back to the selected variant image whenever SKU changes
  useEffect(() => {
    setActiveSlideIdx(0);
    setQty(1);
  }, [selectedSkuIdx]);

  if (!product || !sku) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0A1D4F]">Không tìm thấy sản phẩm</h1>
        <Link to="/market" className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white">
          Về cửa hàng
        </Link>
      </div>
    );
  }

  const isComingSoon = sku.availability === 'COMING_SOON' || product.lifecycleStatus === 'COMING_SOON';
  const isUnverified = isComingSoon || sku.orderable === false || sku.availability === 'UNVERIFIED';
  const avail = isUnverified ? 0 : Math.max(0, sku.stockQty - sku.reservedQty);
  const brand = bootstrap?.brands.find((b) => b.id === product.brandId);
  const isRoar = product.brandId === 'br-roar';
  const isPure = product.brandId === 'br-pure';
  const isOnlinGroup = product.brandId === 'br-onlin';
  const isDnf = product.brandId === 'br-dnf';
  const lineRoute =
    product.productLineId === 'pl-kittdy'
      ? '/shop/kittdy'
      : product.productLineId === 'pl-yuri'
        ? '/shop/yuri'
        : '/shop/onlin';
  const brandStoreLink = isRoar
    ? '/shop/roar-coffee'
    : isPure
      ? '/shop/pure-oils'
      : isOnlinGroup
        ? '/shop/onlin'
        : isDnf
          ? '/shop/dalat-natural-food'
          : '/market';
  const brandStoreLabel = isRoar
    ? 'ROAR Coffee'
    : isPure
      ? 'PURE Oils'
      : isOnlinGroup
        ? 'ONLIN'
        : isDnf
          ? 'Dalat Natural Food'
          : 'Cửa hàng';
  const per100g = sku.weightGrams > 0 ? Math.round((sku.priceVnd * 100) / sku.weightGrams) : 0;
  const per1kg = sku.weightGrams > 0 ? Math.round((sku.priceVnd * 1000) / sku.weightGrams) : 0;
  const per100ml = sku.volumeMl && sku.volumeMl > 0 ? Math.round((sku.priceVnd * 100) / sku.volumeMl) : 0;
  const isWished = wishlist.includes(product.id);
  const activeSlide = gallery[activeSlideIdx] || gallery[0];
  const hasPromos = (product.applicablePromotions?.length || 0) > 0;
  const hasSensory = Boolean(
    product.roastProfileVi ||
      product.tastingNotesVi ||
      product.processingMethod ||
      (product.brewingMethods && product.brewingMethods.length > 0),
  );

  const relatedProducts = (() => {
    const all = bootstrap?.products || [];
    if (product.relatedProductIds && product.relatedProductIds.length > 0) {
      const mapped = product.relatedProductIds
        .map((rid) => all.find((p) => p.id === rid))
        .filter((p): p is NonNullable<typeof p> => Boolean(p && p.id !== product.id));
      if (mapped.length > 0) return mapped.slice(0, 4);
    }
    if (isRoar) {
      return all
        .filter((p) => p.brandId === 'br-roar' && p.id !== product.id && p.catalogGroup !== product.catalogGroup)
        .slice(0, 3);
    }
    return all.filter((p) => p.brandId === product.brandId && p.id !== product.id).slice(0, 3);
  })();

  const toggleWishlist = () => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      const next = exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      notify(exists ? 'Đã bỏ khỏi danh sách yêu thích.' : 'Đã lưu vào danh sách yêu thích trên thiết bị.', 'info');
      return next;
    });
  };

  const handleAddToCart = () => {
    if (isUnverified || avail === 0) return;
    addToCart(sku.id, qty, {
      variantId: sku.variantId,
      skuCode: sku.skuCode,
      label: sku.label,
      priceVndSnapshot: sku.priceVnd,
    });
  };

  const handleBuyNow = () => {
    if (isUnverified || avail === 0) return;
    handleAddToCart();
    navigate('/cart');
  };

  const submitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng chọn persona hoặc đăng nhập để gửi phản ánh thông tin.', 'info');
      return;
    }
    const res = await api('/api/support/tickets', {
      method: 'POST',
      body: JSON.stringify({
        category: 'passport',
        refCode: product.id,
        subject: `Phản ánh / đề xuất hiệu chỉnh Product Passport: ${product.nameVi}`,
        message: reportMsg,
      }),
    });
    if (res.ok) {
      notify('Đã gửi yêu cầu kiểm tra thông tin sản phẩm.', 'success');
      setReportMsg('');
      setReportOpen(false);
    } else {
      notify('Chưa gửi được yêu cầu. Vui lòng thử lại.', 'error');
    }
  };

  const tabItems: Array<{ id: DetailTab; label: string }> = [
    { id: 'overview', label: en ? 'Overview & Specs' : 'Mô tả & Thông số' },
    ...(hasSensory ? [{ id: 'sensory' as const, label: en ? 'Roast & Brewing' : 'Rang & Pha chế' }] : []),
    { id: 'passport', label: 'Product Passport' },
    ...(hasPromos ? [{ id: 'promos' as const, label: en ? 'Source Promos' : 'Ưu đãi nguồn' }] : []),
  ];

  const distinctForms = Array.from(
    new Set(product.skus.map((s) => s.grindOrForm).filter((v): v is string => Boolean(v))),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pb-12 sm:pt-8">
      {/* Breadcrumb (Brand -> Product Line) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#55627A] sm:text-sm">
          <Link to={brandStoreLink} className="inline-flex min-h-[34px] items-center gap-1 hover:text-[#0A1D4F]">
            <ArrowLeft className="h-4 w-4" />
            <span>{brandStoreLabel}</span>
          </Link>
          {product.productLineName && (
            <>
              <span className="text-[#B8C2D4]">/</span>
              {isOnlinGroup ? (
                <Link to={lineRoute} className="font-semibold text-[#174A91] hover:underline">
                  {product.productLineName}
                </Link>
              ) : (
                <span className="font-semibold text-[#0A1D4F]">{product.productLineName}</span>
              )}
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
          {product.subCategory && (
            <span className="rounded-md bg-[#F2ECE3] px-2.5 py-1 text-[11px] font-semibold text-[#5C341D]">
              {product.subCategory}
            </span>
          )}
          <Link
            to="/smart-basket"
            className="hidden rounded-md border border-[#D4DBE7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#174A91] hover:bg-[#F7F8FA] sm:inline-flex"
          >
            + Lập giỏ Smart Basket
          </Link>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="mt-5 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-10">
        {/* Left: Interactive Gallery */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-2xl border border-[#E4E8F0] bg-[#F7F5F2]">
            {activeSlide?.imageUrl && !failedUrls[activeSlide.imageUrl] ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={activeSlide.imageUrl}
                  alt={activeSlide.caption || product.nameVi}
                  onError={() =>
                    setFailedUrls((prev) => ({ ...prev, [activeSlide.imageUrl as string]: true }))
                  }
                  className={`h-full w-full object-cover transition-transform duration-300 ${
                    activeSlide.imageClass || ''
                  }`}
                />
                {activeSlide.angleBadge && (
                  <span className="absolute left-3 top-3 rounded-md bg-[#0A1D4F]/85 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    {activeSlide.angleBadge}
                  </span>
                )}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Ảnh trước"
                      onClick={() => setActiveSlideIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                      className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0A1D4F] shadow-sm transition hover:bg-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Ảnh tiếp theo"
                      onClick={() => setActiveSlideIdx((i) => (i + 1) % gallery.length)}
                      className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0A1D4F] shadow-sm transition hover:bg-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-0.5 font-mono-tabular text-[11px] font-medium text-white">
                      {activeSlideIdx + 1}/{gallery.length}
                    </span>
                  </>
                )}
              </div>
            ) : (
              <ProductVisual
                product={product.imageUrl ? product : { ...product, imageUrl: sku.imageUrl }}
                className="aspect-[4/3]"
              />
            )}
          </div>

          {activeSlide?.caption && (
            <p className="mt-2 text-xs text-[#55627A]">{activeSlide.caption}</p>
          )}

          {/* Thumbnails */}
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {gallery.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveSlideIdx(idx)}
                  aria-label={g.angleBadge || `Ảnh ${idx + 1}`}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeSlideIdx === idx
                      ? 'border-[#0A1D4F] ring-2 ring-[#0A1D4F]/15'
                      : 'border-[#E4E8F0] opacity-75 hover:opacity-100'
                  }`}
                >
                  {g.imageUrl && !failedUrls[g.imageUrl] ? (
                    <img
                      src={g.imageUrl}
                      alt={g.angleBadge || product.nameVi}
                      loading="lazy"
                      className={`h-full w-full object-cover ${g.imageClass || ''}`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#F2ECE3] text-[#5C341D]">
                      <Package className="h-5 w-5" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#55627A]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#174A91]" />
            <span>
              {isRoar
                ? `Ảnh sản phẩm lấy trực tiếp từ nguồn ${product.sourceRepo || 'ROAR-Coffee-V3'} (cam kết đúng quy cách gốc).`
                : isDnf
                  ? 'Ảnh sản phẩm & logo chính thức tải về cục bộ từ dalatnaturalfood.vn (không dùng hotlink hay ảnh giả lập).'
                  : isPure || isOnlinGroup
                    ? 'Chưa có ảnh bao bì tách nền chính thức từ nhà cung cấp — tuyệt đối không dùng ảnh giả lập.'
                    : 'Hình minh họa bao bì mẫu DEMO. Ảnh thực tế cập nhật sau khi xác minh nhà cung cấp.'}
            </span>
          </p>
        </div>

        {/* Right: Specs, Variant Selector & CTA */}
        <div className="lg:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#174A91]">
              {brand?.name || 'NEXA'} · {product.passport.originRegion}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleWishlist}
                aria-label={isWished ? 'Bỏ lưu yêu thích' : 'Lưu yêu thích'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  isWished
                    ? 'border-[#ED2532]/30 bg-[#ED2532]/10 text-[#ED2532]'
                    : 'border-[#D4DBE7] bg-white text-[#55627A] hover:text-[#0A1D4F]'
                }`}
              >
                <Heart className="h-4 w-4" fill={isWished ? 'currentColor' : 'none'} />
              </button>
              <ShareButton title={product.nameVi} path={`/products/${product.id}`} compact />
            </div>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold leading-tight text-[#0A1D4F] sm:text-3xl">
            {en ? product.nameEn : product.nameVi}
          </h1>
          <p className="mt-1.5 text-sm text-[#55627A]">
            {en && product.subtitleEn ? product.subtitleEn : product.specSummary}
          </p>

          {/* Price Block */}
          <div className="mt-4 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-extrabold text-[#0A1D4F] tabular-nums">
                {formatVnd(sku.priceVnd, locale)}
              </span>
              {sku.priceUsd ? (
                <span className="text-xs font-medium text-[#55627A] tabular-nums">
                  (≈ ${sku.priceUsd.toFixed(2)} USD tham khảo)
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs font-medium text-[#174A91] tabular-nums">
              {per100g > 0
                ? `${formatVnd(per100g, locale)}/100g · ${formatVnd(per1kg, locale)}/kg`
                : per100ml > 0
                  ? `${formatVnd(per100ml, locale)}/100ml`
                  : formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}
              {sku.packCount ? ` · ${sku.packCount} gói/phin mỗi đơn vị` : ''}
              {sku.packPerCarton ? ` · Thùng ${sku.packPerCarton} sp${sku.cartonWeightKg ? ` (${sku.cartonWeightKg}kg)` : ''}` : ''}
            </p>

            {/* Availability & Snapshot Status */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E4E8F0] pt-3 text-xs">
              {isComingSoon ? (
                <span className="rounded-md bg-[#0A1D4F] px-2.5 py-0.5 font-bold uppercase tracking-wide text-[#D6A532]">
                  Coming Soon · Sắp ra mắt (chưa mở đặt hàng)
                </span>
              ) : isUnverified ? (
                <>
                  <span className="rounded-md bg-[#92400E]/12 px-2 py-0.5 font-semibold text-[#92400E]">
                    {sku.skuVerificationStatus === 'PDF_REF_PENDING_EXCEL_05072025'
                      ? 'Mã PDF tham chiếu · Chờ Excel 05/07/2025'
                      : 'Chưa xác nhận kho thật · Tạm khóa đặt hàng'}
                  </span>
                  {typeof sku.sourceStock === 'number' || typeof product.sourceInventorySnapshot === 'number' ? (
                    <span className="text-[#55627A] tabular-nums">
                      Tồn kho snapshot nguồn:{' '}
                      <strong className="text-[#0A1D4F]">
                        {typeof sku.sourceStock === 'number' ? sku.sourceStock : product.sourceInventorySnapshot}
                      </strong>{' '}
                      (tham khảo)
                    </span>
                  ) : null}
                </>
              ) : avail > 0 ? (
                <span className="rounded-md bg-[#168744]/12 px-2 py-0.5 font-semibold text-[#168744]">
                  Còn {avail} khả dụng (DEMO)
                </span>
              ) : (
                <span className="rounded-md bg-[#ED2532]/12 px-2 py-0.5 font-semibold text-[#ED2532]">
                  Chưa mở bán / Hết hàng
                </span>
              )}
            </div>
          </div>

          {/* Identifiers */}
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-[#55627A]">{sku.isInternalCode ? 'Mã nội bộ / tham chiếu' : 'Mã SKU'}</dt>
              <dd className="font-mono-tabular font-semibold text-[#0A1D4F]">{sku.skuCode}</dd>
            </div>
            {sku.sourcePdfCode ? (
              <div>
                <dt className="text-[#55627A]">Mã PDF gốc</dt>
                <dd className="font-mono-tabular font-semibold text-[#92400E]">{sku.sourcePdfCode}</dd>
              </div>
            ) : null}
            {sku.barcode ? (
              <div>
                <dt className="text-[#55627A]">Barcode</dt>
                <dd className="font-mono-tabular font-semibold text-[#0A1D4F]">{sku.barcode}</dd>
              </div>
            ) : null}
            {sku.volumeMl ? (
              <div>
                <dt className="text-[#55627A]">Dung tích</dt>
                <dd className="font-mono-tabular font-semibold text-[#0A1D4F]">{sku.volumeMl} ml</dd>
              </div>
            ) : sku.weightGrams > 0 ? (
              <div>
                <dt className="text-[#55627A]">Khối lượng</dt>
                <dd className="font-mono-tabular font-semibold text-[#0A1D4F]">{sku.weightGrams} g</dd>
              </div>
            ) : null}
            {sku.variantId ? (
              <div>
                <dt className="text-[#55627A]">Variant ID</dt>
                <dd className="truncate font-mono-tabular font-semibold text-[#0A1D4F]" title={sku.variantId}>
                  {sku.variantId}
                </dd>
              </div>
            ) : null}
          </dl>

          {/* Variant Attribute Selector (Strictly real existing SKUs) */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#0A1D4F]">
                Chọn quy cách & biến thể ({product.skus.length})
              </p>
              {distinctForms.length > 0 && (
                <span className="text-[11px] font-medium text-[#5C341D]">
                  Dạng: {distinctForms.join(' · ')}
                </span>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {product.skus.map((item, idx) => {
                const selected = selectedSkuIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedSkuIdx(idx)}
                    className={`flex min-h-[54px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      selected
                        ? 'border-[#0A1D4F] bg-[#0A1D4F] text-white shadow-xs'
                        : 'border-[#D4DBE7] bg-white text-[#0A1D4F] hover:border-[#174A91] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {en && item.labelEn ? item.labelEn : item.label}
                      </p>
                      <p
                        className={`mt-0.5 truncate font-mono-tabular text-[10px] ${
                          selected ? 'text-white/75' : 'text-[#55627A]'
                        }`}
                      >
                        {item.skuCode}
                        {item.weightGrams > 0 ? ` · ${item.weightGrams}g` : ''}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-bold tabular-nums ${
                        selected ? 'text-[#D6A532]' : 'text-[#0A1D4F]'
                      }`}
                    >
                      {formatVnd(item.priceVnd, locale)}
                    </span>
                  </button>
                );
              })}
            </div>

            {sku.packagingNoteVi && (
              <p className="mt-2 text-xs text-[#55627A]">
                Ghi chú quy cách: {en && sku.packagingNoteEn ? sku.packagingNoteEn : sku.packagingNoteVi}
              </p>
            )}
          </div>

          {/* Quantity + Dual Action Buttons (Desktop / Inline) */}
          <div className="mt-6 hidden flex-col gap-2.5 sm:flex sm:flex-row sm:items-center">
            <div className="inline-flex min-h-[48px] items-center rounded-xl border border-[#D4DBE7] bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Giảm số lượng"
                className="h-12 w-11 text-lg font-semibold text-[#0A1D4F]"
              >
                −
              </button>
              <span className="w-9 text-center text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                disabled={isUnverified || avail === 0}
                onClick={() => setQty((q) => Math.min(Math.max(1, avail), q + 1))}
                aria-label="Tăng số lượng"
                className="h-12 w-11 text-lg font-semibold text-[#0A1D4F] disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={isUnverified || avail === 0}
              onClick={handleAddToCart}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#0A1D4F] bg-white px-5 text-sm font-semibold text-[#0A1D4F] transition hover:bg-[#F2F5FA] disabled:cursor-not-allowed disabled:border-[#D4DBE7] disabled:bg-[#F3F5F8] disabled:text-[#7D889E]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{isUnverified ? 'Tạm khóa đặt hàng' : avail === 0 ? 'Chưa mở bán' : t.common.addToCart}</span>
            </button>

            <button
              type="button"
              disabled={isUnverified || avail === 0}
              onClick={handleBuyNow}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white transition hover:bg-[#174A91] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#C5CFE0]"
            >
              {isUnverified ? 'Chờ xác nhận kho thật' : en ? 'Buy now' : 'Mua ngay'}
            </button>
          </div>

          {isUnverified && (
            <div className="mt-3 space-y-2">
              <p className="rounded-xl border border-[#92400E]/20 bg-[#92400E]/6 px-3.5 py-2.5 text-xs leading-relaxed text-[#7C3A10]">
                {isComingSoon
                  ? 'Sản phẩm được gắn nhãn Coming Soon trên hồ sơ nhà sản xuất. Hiện chỉ hiển thị thông tin tham khảo và chưa mở đặt hàng.'
                  : 'Bạn có thể xem đầy đủ thông số, quy cách và lưu vào Yêu thích. Nút Thêm vào giỏ / Mua ngay sẽ mở khi tồn kho, mã SKU chính thức và giá vốn được duyệt.'}
              </p>
              {product.sourceDiscrepancyNote && (
                <p className="rounded-xl border border-[#D6A532]/35 bg-[#D6A532]/10 px-3.5 py-2 text-xs leading-relaxed text-[#6B500F]">
                  <strong>Lưu ý đối chiếu nguồn:</strong> {product.sourceDiscrepancyNote}
                </p>
              )}
              {product.complianceNote && (
                <p className="rounded-xl border border-[#174A91]/20 bg-[#174A91]/5 px-3.5 py-2 text-xs leading-relaxed text-[#0A1D4F]">
                  <strong>Lưu ý tuân thủ:</strong> {product.complianceNote}
                </p>
              )}
            </div>
          )}

          {/* Quick Tasting / Roast Highlights */}
          {(product.roastProfileVi || product.tastingNotesVi || product.processingMethod) && (
            <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E6DFD3] bg-[#FBF8F4] p-4 sm:grid-cols-2">
              {product.roastProfileVi && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A6A58]">
                    Hồ sơ rang / chế biến
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#0A1D4F]">
                    {en && product.roastProfileEn ? product.roastProfileEn : product.roastProfileVi}
                  </p>
                </div>
              )}
              {product.processingMethod && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A6A58]">
                    Phương pháp
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#0A1D4F]">{product.processingMethod}</p>
                </div>
              )}
              {product.tastingNotesVi && (
                <div className="sm:col-span-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7A6A58]">
                    Ghi chú hương vị
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#5C341D]">
                    {en && product.tastingNotesEn ? product.tastingNotesEn : product.tastingNotesVi}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rich Product Dossier Tabs */}
      <section className="mt-10 rounded-2xl border border-[#E4E8F0] bg-white">
        <div className="flex gap-1 overflow-x-auto border-b border-[#E4E8F0] px-3 pt-2 sm:px-5">
          {tabItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap border-b-2 px-3.5 py-3 text-sm font-semibold transition ${
                  active
                    ? 'border-[#0A1D4F] text-[#0A1D4F]'
                    : 'border-transparent text-[#55627A] hover:text-[#0A1D4F]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-bold text-[#0A1D4F]">Mô tả sản phẩm</h2>
                {product.shortDescription && (
                  <p className="mt-2 rounded-xl bg-[#F7F8FA] px-3.5 py-2.5 text-sm font-medium leading-relaxed text-[#0A1D4F]">
                    {product.shortDescription}
                  </p>
                )}
                <p className="mt-2.5 text-sm leading-relaxed text-[#55627A]">
                  {en && product.descriptionEn
                    ? product.descriptionEn
                    : product.fullDescription || product.descriptionVi}
                </p>
              </div>

              {/* Grounded Safety Warning / Intended Use / Suitable Surfaces */}
              {(product.safetyWarnings || product.intendedUse || product.suitableSurfaces) && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {product.intendedUse && (
                    <div className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
                      <p className="text-xs font-bold text-[#0A1D4F]">Công dụng / Mục đích sử dụng</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#55627A]">{product.intendedUse}</p>
                    </div>
                  )}
                  {product.suitableSurfaces && (
                    <div className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
                      <p className="text-xs font-bold text-[#0A1D4F]">Đối tượng / Bề mặt phù hợp</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#55627A]">{product.suitableSurfaces}</p>
                    </div>
                  )}
                  {product.safetyWarnings && (
                    <div className="rounded-xl border border-[#ED2532]/25 bg-[#ED2532]/5 p-4 md:col-span-2">
                      <p className="text-xs font-bold text-[#9B1C24]">Lưu ý an toàn & Tuân thủ</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#7F1D1D]">{product.safetyWarnings}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Structured Key Specifications */}
              <div className="grid grid-cols-1 gap-4 rounded-xl bg-[#F7F8FA] p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#55627A]">Thành phần / Tỷ lệ phối trộn</p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-[#0A1D4F]">
                    {en && product.blendSummaryEn ? product.blendSummaryEn : product.ingredients}
                  </p>
                  {isRoar && product.blendPublic === false && (
                    <span className="mt-1 inline-block text-[10px] font-medium text-[#92400E]">
                      Tỷ lệ chi tiết đang bảo mật từ nhà sản xuất
                    </span>
                  )}
                </div>
                {product.productLineName && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Thương hiệu / Dòng sản phẩm</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">
                      {brand?.name || 'NEXA'} · {product.productLineName}
                    </p>
                  </div>
                )}
                {product.manufacturer && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Đơn vị sản xuất / cung ứng</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">{product.manufacturer}</p>
                  </div>
                )}
                {product.texture && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Kết cấu</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">{product.texture}</p>
                  </div>
                )}
                {product.dryingTechnology && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Công nghệ chế biến</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">{product.dryingTechnology}</p>
                  </div>
                )}
                {product.fragrance && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Hương thơm</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">{product.fragrance}</p>
                  </div>
                )}
                {product.coffeeType && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Dòng / Phân loại</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">{product.coffeeType}</p>
                  </div>
                )}
                {product.screenSize && product.screenSize !== 'N/A' && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Cỡ sàng / Quy cách nhân</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">{product.screenSize}</p>
                  </div>
                )}
                {product.sourceProductCode && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Mã sản phẩm gốc</p>
                    <p className="mt-1 font-mono-tabular text-xs font-semibold text-[#0A1D4F]">
                      {product.sourceProductCode}
                    </p>
                  </div>
                )}
                {product.packagingOptions && product.packagingOptions.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#55627A]">Tùy chọn bao bì nguồn</p>
                    <p className="mt-1 text-xs font-semibold text-[#0A1D4F]">
                      {product.packagingOptions.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              {/* SKU Variant Comparison Table when multiple variants exist */}
              {product.skus.length > 1 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#0A1D4F]">
                    Bảng so sánh quy cách & đơn giá ({product.skus.length} biến thể)
                  </h3>
                  <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#E4E8F0]">
                    <table className="w-full min-w-[520px] text-left text-xs">
                      <thead className="bg-[#F7F8FA] text-[#55627A]">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Quy cách</th>
                          <th className="px-3 py-2.5 font-semibold">Mã SKU</th>
                          <th className="px-3 py-2.5 text-right font-semibold">Giá tham khảo</th>
                          <th className="px-3 py-2.5 text-right font-semibold">Đơn giá quy đổi</th>
                          <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4E8F0]">
                        {product.skus.map((item, idx) => {
                          const p100g = item.weightGrams > 0 ? Math.round((item.priceVnd * 100) / item.weightGrams) : 0;
                          const p100ml = item.volumeMl && item.volumeMl > 0 ? Math.round((item.priceVnd * 100) / item.volumeMl) : 0;
                          const unitHint = p100g > 0 ? `${formatVnd(p100g, locale)}/100g` : p100ml > 0 ? `${formatVnd(p100ml, locale)}/100ml` : '—';
                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedSkuIdx(idx)}
                              className={`cursor-pointer transition ${
                                selectedSkuIdx === idx ? 'bg-[#0A1D4F]/5 font-semibold' : 'hover:bg-[#F7F8FA]'
                              }`}
                            >
                              <td className="px-3 py-2.5 text-[#0A1D4F]">{item.label}</td>
                              <td className="px-3 py-2.5 font-mono-tabular text-[#55627A]">{item.skuCode}</td>
                              <td className="px-3 py-2.5 text-right font-mono-tabular text-[#0A1D4F]">
                                {formatVnd(item.priceVnd, locale)}
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono-tabular text-[#174A91]">{unitHint}</td>
                              <td className="px-3 py-2.5 text-[#55627A]">
                                {item.availability === 'COMING_SOON'
                                  ? 'Coming Soon'
                                  : item.orderable === false
                                    ? 'Chờ xác nhận kho'
                                    : 'Khả dụng (DEMO)'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Usage & Storage (Collapsible on mobile, clean details) */}
              {(product.usageInstructions || product.storageInstructions) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {product.usageInstructions && (
                    <details open className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
                      <summary className="cursor-pointer text-xs font-bold text-[#0A1D4F]">Hướng dẫn sử dụng</summary>
                      <p className="mt-2 text-xs leading-relaxed text-[#55627A]">{product.usageInstructions}</p>
                    </details>
                  )}
                  {product.storageInstructions && (
                    <details open className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
                      <summary className="cursor-pointer text-xs font-bold text-[#0A1D4F]">Hướng dẫn bảo quản</summary>
                      <p className="mt-2 text-xs leading-relaxed text-[#55627A]">{product.storageInstructions}</p>
                    </details>
                  )}
                </div>
              )}

              {product.giftItems && product.giftItems.length > 0 && (
                <div className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#0A1D4F]">
                    Thành phần set quà ({product.giftItems.length} món theo hồ sơ)
                  </h3>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-[#0A1D4F]">
                    {product.giftItems.map((gi, idx) => (
                      <li key={`${gi}-${idx}`}>{gi}</li>
                    ))}
                  </ol>
                </div>
              )}

              {product.benefits.length > 0 && !product.giftItems && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#0A1D4F]">
                    Điểm nổi bật từ nguồn
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#55627A]">
                    {product.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D6A532]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Grounded FAQs (only rendered when populated) */}
              {product.frequentlyAskedQuestions && product.frequentlyAskedQuestions.length > 0 && (
                <div className="border-t border-[#E4E8F0] pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#0A1D4F]">
                    Câu hỏi thường gặp
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {product.frequentlyAskedQuestions.map((faq, idx) => (
                      <details key={idx} className="rounded-xl border border-[#E4E8F0] bg-white p-3.5">
                        <summary className="cursor-pointer text-xs font-semibold text-[#0A1D4F]">
                          {faq.q}
                        </summary>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'sensory' && (
            <div className="space-y-5">
              {product.brewingMethods && product.brewingMethods.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[#0A1D4F]">
                    <Coffee className="h-4 w-4 text-[#5C341D]" />
                    <span>Phương pháp pha khuyên dùng</span>
                  </h2>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.brewingMethods.map((m) => (
                      <span
                        key={m}
                        className="rounded-lg border border-[#E6DFD3] bg-[#FBF8F4] px-3 py-1.5 text-xs font-semibold text-[#5C341D]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F7F8FA] p-4">
                  <p className="text-xs font-bold text-[#0A1D4F]">Hướng dẫn sử dụng</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">{product.passport.usageGuide}</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-4">
                  <p className="text-xs font-bold text-[#0A1D4F]">Hướng dẫn bảo quản</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">{product.passport.storageGuide}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'passport' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#174A91]" />
                  <h2 className="text-base font-bold text-[#0A1D4F]">NEXA Product Passport</h2>
                </div>
                <span className="text-xs font-semibold text-[#55627A]">
                  {product.passport.verificationStatus === 'verified_demo'
                    ? 'Đã xác minh mẫu (DEMO)'
                    : product.passport.verificationStatus === 'supplied_unverified'
                      ? 'Nguồn cung cấp tự khai (chưa kiểm chứng kho thật)'
                      : 'Chưa có dữ liệu xác thực'}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-[#55627A]">Vùng nguồn gốc</dt>
                  <dd className="mt-1 font-semibold text-[#0A1D4F]">{product.passport.originRegion}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#55627A]">Vụ mùa / Số lô</dt>
                  <dd className="mt-1 font-mono-tabular font-semibold text-[#0A1D4F]">
                    {product.passport.lotCode} · r{product.passport.revision}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#55627A]">Hạn dùng tham khảo</dt>
                  <dd className="mt-1 font-semibold text-[#0A1D4F]">{product.passport.shelfLife}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#55627A]">Chính sách đổi trả</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#0A1D4F]">{product.passport.returnPolicy}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8F0] pt-4 text-xs text-[#55627A]">
                <span>
                  Nguồn snapshot:{' '}
                  <strong className="font-mono-tabular text-[#0A1D4F]">
                    {product.sourceRepo || 'NEXA Seed'}
                  </strong>
                  {product.sourceUpdatedAt ? ` · ${product.sourceUpdatedAt.slice(0, 10)}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setReportOpen((v) => !v)}
                  className="font-semibold text-[#174A91] hover:underline"
                >
                  Báo sai lệch / Yêu cầu xác minh thêm
                </button>
              </div>

              {reportOpen && (
                <form onSubmit={submitCorrection} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    required
                    value={reportMsg}
                    onChange={(e) => setReportMsg(e.target.value)}
                    placeholder="Mô tả thông tin cần kiểm chứng lại..."
                    className="min-h-[42px] flex-1 rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] whitespace-nowrap rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white"
                  >
                    Gửi yêu cầu
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'promos' && hasPromos && (
            <div className="space-y-3">
              <p className="rounded-xl border border-[#D6A532]/35 bg-[#D6A532]/10 px-3.5 py-2.5 text-xs text-[#6B500F]">
                Các chương trình ưu đãi dưới đây được đồng bộ tham khảo từ <strong>ROAR-Coffee-V3</strong> và{' '}
                <strong>chưa tự động áp dụng</strong> trên NEXA cho đến khi thương mại được phê duyệt.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {product.applicablePromotions?.map((pr) => (
                  <div
                    key={pr.code}
                    className="flex flex-col gap-1.5 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-bold text-[#0A1D4F]">
                        <Tag className="h-3.5 w-3.5 text-[#174A91]" />
                        {pr.code}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#55627A] ring-1 ring-[#E4E8F0]">
                        Tham khảo nguồn
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#0A1D4F]">
                      {en && pr.titleEn ? pr.titleEn : pr.titleVi}
                    </p>
                    <p className="text-xs text-[#55627A] tabular-nums">
                      {pr.minOrderVnd ? `Đơn từ ${formatVnd(pr.minOrderVnd, locale)}` : 'Không yêu cầu tối thiểu'}
                      {pr.maxDiscountVnd ? ` · Giảm tối đa ${formatVnd(pr.maxDiscountVnd, locale)}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Cross-sell / Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-8 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0A1D4F]">
              Sản phẩm liên quan cùng {brandStoreLabel}
            </h2>
            <Link to={brandStoreLink} className="text-xs font-semibold text-[#174A91] hover:underline">
              Xem tất cả gian hàng →
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((s) => (
              <Link
                key={s.id}
                to={`/products/${s.id}`}
                className="flex items-center gap-3 rounded-xl border border-[#E4E8F0] bg-white p-3 transition hover:border-[#174A91]"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                  <ProductVisual product={s} className="h-full w-full" compact />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#0A1D4F]">{s.nameVi}</p>
                  {s.productLineName && (
                    <p className="truncate text-[10px] font-medium text-[#55627A]">{s.productLineName}</p>
                  )}
                  <p className="text-xs font-semibold text-[#174A91] tabular-nums">
                    {formatVnd(s.skus[0].priceVnd, locale)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Action Bar */}
      <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-[#E4E8F0] bg-white/95 px-4 py-2.5 backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-medium text-[#55627A]">{sku.label}</p>
            <p className="text-sm font-extrabold text-[#0A1D4F] tabular-nums">
              {formatVnd(sku.priceVnd, locale)}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label="Lưu yêu thích"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              isWished
                ? 'border-[#ED2532]/30 bg-[#ED2532]/10 text-[#ED2532]'
                : 'border-[#D4DBE7] bg-white text-[#55627A]'
            }`}
          >
            <Heart className="h-4 w-4" fill={isWished ? 'currentColor' : 'none'} />
          </button>
          {isUnverified || avail === 0 ? (
            <button
              type="button"
              disabled
              className="min-h-[44px] shrink-0 rounded-xl bg-[#C5CFE0] px-4 text-xs font-semibold text-white"
            >
              {isComingSoon ? 'Coming Soon' : isUnverified ? 'Chờ xác nhận kho' : 'Chưa mở bán'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBuyNow}
              className="min-h-[44px] shrink-0 rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white"
            >
              {en ? 'Buy now' : 'Mua ngay'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
