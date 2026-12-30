import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Coffee,
  Heart,
  Package,
  RefreshCw,
  ShoppingBasket,
  SlidersHorizontal,
} from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { Product, RoarCatalogGroup } from '../shared/types.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';
import { ShareButton } from '../components/ShareButton.tsx';

const WISHLIST_KEY = 'nexa_roar_wishlist_v1';

const GROUPS: { id: 'all' | RoarCatalogGroup; labelVi: string; labelEn: string }[] = [
  { id: 'all', labelVi: 'Tất cả', labelEn: 'All' },
  { id: 'ground-coffee', labelVi: 'Rang xay', labelEn: 'Ground' },
  { id: 'instant-coffee', labelVi: 'Hòa tan', labelEn: 'Instant' },
  { id: 'drip-bag', labelVi: 'Phin giấy', labelEn: 'Drip Bag' },
  { id: 'nuts', labelVi: 'Hạt & chế phẩm', labelEn: 'Nuts' },
  { id: 'pepper', labelVi: 'Tiêu', labelEn: 'Pepper' },
];

function unitPricePer100g(priceVnd: number, weightGrams: number): number {
  if (!weightGrams || weightGrams <= 0) return 0;
  return Math.round((priceVnd * 100) / weightGrams);
}

function unitPricePer1kg(priceVnd: number, weightGrams: number): number {
  if (!weightGrams || weightGrams <= 0) return 0;
  return Math.round((priceVnd * 1000) / weightGrams);
}

export const RoarBrandStorePage: React.FC = () => {
  const { bootstrap, locale, user, api } = useNexa();
  const en = locale === 'en';

  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'all' | RoarCatalogGroup>('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under_100k' | '100k_250k' | 'over_250k'>('all');
  const [weightFilter, setWeightFilter] = useState<'all' | 'small' | 'medium' | 'large'>('all');
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'unit_asc'>('featured');
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<Record<string, number>>({});
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [recentOrders, setRecentOrders] = useState<{ id: string; orderCode: string; createdAt: string; itemsCount: number }[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    if (!user) {
      setRecentOrders([]);
      return;
    }
    let cancelled = false;
    void api<{ orders?: { id: string; orderCode: string; createdAt: string; items: { productName: string }[] }[] }>('/api/orders').then((res) => {
      if (cancelled || !res.ok || !res.data.orders) return;
      const roarOrders = res.data.orders
        .filter((o) => o.items.some((i) => i.productName.toUpperCase().includes('ROAR')))
        .slice(0, 3)
        .map((o) => ({
          id: o.id,
          orderCode: o.orderCode,
          createdAt: o.createdAt,
          itemsCount: o.items.length,
        }));
      setRecentOrders(roarOrders);
    });
    return () => {
      cancelled = true;
    };
  }, [user, api]);

  const roarProducts = useMemo<Product[]>(
    () => (bootstrap?.products || []).filter((p) => p.brandId === 'br-roar'),
    [bootstrap?.products],
  );

  const summary = useMemo(() => {
    const counts: Record<RoarCatalogGroup, number> = {
      'ground-coffee': 0,
      'instant-coffee': 0,
      'drip-bag': 0,
      nuts: 0,
      pepper: 0,
    };
    let skuCount = 0;
    for (const p of roarProducts) {
      if (p.catalogGroup) counts[p.catalogGroup] += 1;
      skuCount += p.skus.length;
    }
    return { productCount: roarProducts.length, skuCount, counts };
  }, [roarProducts]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const getActiveSku = (p: Product) => {
    const idx = selectedVariantByProduct[p.id] ?? 0;
    return p.skus[idx] || p.skus[0];
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = roarProducts.filter((p) => {
      if (group !== 'all' && p.catalogGroup !== group) return false;
      if (showWishlistOnly && !wishlist.includes(p.id)) return false;

      const activeSku = p.skus[selectedVariantByProduct[p.id] ?? 0] || p.skus[0];
      if (priceRange === 'under_100k' && activeSku.priceVnd >= 100000) return false;
      if (priceRange === '100k_250k' && (activeSku.priceVnd < 100000 || activeSku.priceVnd > 250000)) return false;
      if (priceRange === 'over_250k' && activeSku.priceVnd <= 250000) return false;

      if (weightFilter === 'small' && activeSku.weightGrams > 200) return false;
      if (weightFilter === 'medium' && (activeSku.weightGrams <= 200 || activeSku.weightGrams > 500)) return false;
      if (weightFilter === 'large' && activeSku.weightGrams <= 500) return false;

      if (!q) return true;
      const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary} ${p.sourceProductCode || ''} ${p.sourceSlug || ''}`.toLowerCase();
      if (hay.includes(q)) return true;
      return p.skus.some(
        (s) =>
          s.skuCode.toLowerCase().includes(q) ||
          (s.barcode ? s.barcode.toLowerCase().includes(q) : false) ||
          s.label.toLowerCase().includes(q),
      );
    });

    if (sort === 'price_asc') {
      return [...list].sort((a, b) => getActiveSku(a).priceVnd - getActiveSku(b).priceVnd);
    }
    if (sort === 'price_desc') {
      return [...list].sort((a, b) => getActiveSku(b).priceVnd - getActiveSku(a).priceVnd);
    }
    if (sort === 'unit_asc') {
      return [...list].sort(
        (a, b) =>
          unitPricePer100g(getActiveSku(a).priceVnd, getActiveSku(a).weightGrams) -
          unitPricePer100g(getActiveSku(b).priceVnd, getActiveSku(b).weightGrams),
      );
    }
    return list;
  }, [roarProducts, group, showWishlistOnly, wishlist, query, priceRange, weightFilter, sort, selectedVariantByProduct]);

  const pairings = useMemo(() => {
    const coffee = roarProducts.find((p) => p.id === 'roar-1') || roarProducts.find((p) => p.catalogGroup === 'ground-coffee');
    const nut = roarProducts.find((p) => p.catalogGroup === 'nuts');
    const pepper = roarProducts.find((p) => p.catalogGroup === 'pepper');
    return [coffee, nut, pepper].filter((x): x is Product => Boolean(x));
  }, [roarProducts]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/market" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55627A] hover:text-[#0A1D4F]">
          <ArrowLeft className="h-4 w-4" />
          <span>{en ? 'Back to Marketplace' : 'Về cửa hàng NEXA'}</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/smart-basket"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]"
          >
            <ShoppingBasket className="h-4 w-4" />
            <span>Smart Basket</span>
          </Link>
          <ShareButton
            title="Gian hàng ROAR Coffee trên NEXA Shop"
            text={`Khám phá ${summary.productCount} sản phẩm (${summary.skuCount} SKU) ROAR Coffee`}
            path="/shop/roar-coffee"
            compact
          />
        </div>
      </div>

      {/* Flagship Header */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-[#E6DFD3] bg-gradient-to-br from-[#2B180E] via-[#4A2A18] to-[#5C341D] p-5 text-white sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#E6C37A]">
              <Coffee className="h-3.5 w-3.5" />
              <span>{en ? 'First Brand Launch · NEXA Shop' : 'Thương hiệu mở màn đầu tiên · NEXA Shop'}</span>
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">ROAR Coffee</h1>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              {en
                ? `Real source catalog snapshot (${summary.productCount} products · ${summary.skuCount} SKUs): roasted ground coffee, instant coffee, drip bags, nuts, and pepper.`
                : `Danh mục thực tế từ snapshot nguồn chính thức (${summary.productCount} sản phẩm · ${summary.skuCount} SKU): cà phê rang xay, hòa tan, phin giấy, hạt dinh dưỡng và tiêu.`}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-lg font-extrabold tabular-nums">{summary.productCount}</p>
              <p className="text-[11px] text-white/75">{en ? 'Products' : 'Sản phẩm'}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-lg font-extrabold tabular-nums">{summary.skuCount}</p>
              <p className="text-[11px] text-white/75">SKU</p>
            </div>
            <div className="col-span-2 rounded-2xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs sm:col-span-1">
              <p className="text-sm font-bold text-[#F5D28B]">{en ? 'Snapshot' : 'Chờ tồn kho'}</p>
              <p className="text-[11px] text-white/75">{en ? 'Ref. price only' : 'Chưa mở đặt'}</p>
            </div>
          </div>
        </div>

        {/* Honest Snapshot Notice */}
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#F5D28B]/30 bg-black/25 p-3.5 text-xs leading-relaxed text-[#FFF3D6]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5D28B]" />
          <p>
            {en
              ? 'Reference prices only (source snapshot ROAR-Coffee-V3 @ d126c42f · 31/31 official images resolved). Live inventory, cost price, and checkout ordering are intentionally locked until verified.'
              : 'Giá đang hiển thị là giá tham khảo theo snapshot nguồn (ROAR-Coffee-V3 @ d126c42f · đã đồng bộ 31/31 ảnh gốc). Tồn kho thật, giá vốn và chức năng đặt hàng đang tạm khóa an toàn cho đến khi xác nhận xong.'}
          </p>
        </div>
      </section>

      {/* Group Summary Tiles */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {GROUPS.map((g) => {
          const count = g.id === 'all' ? summary.productCount : summary.counts[g.id];
          const active = group === g.id && !showWishlistOnly;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                setShowWishlistOnly(false);
                setGroup(g.id);
              }}
              className={`min-h-[42px] shrink-0 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap ${
                active
                  ? 'bg-[#0A1D4F] text-white'
                  : 'border border-[#E4E8F0] bg-white text-[#55627A] hover:text-[#0A1D4F]'
              }`}
            >
              {en ? g.labelEn : g.labelVi} ({count})
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowWishlistOnly((v) => !v)}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap ${
            showWishlistOnly
              ? 'bg-[#ED2532] text-white'
              : 'border border-[#E4E8F0] bg-white text-[#55627A] hover:text-[#ED2532]'
          }`}
        >
          <Heart className="h-3.5 w-3.5" fill={showWishlistOnly ? 'currentColor' : 'none'} />
          <span>{en ? `Saved (${wishlist.length})` : `Đã thích (${wishlist.length})`}</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <VoiceSearchBar
            value={query}
            onChange={setQuery}
            onSubmit={setQuery}
            placeholder={en ? 'Search name, SKU, barcode...' : 'Tìm tên, mã SKU, barcode ROAR...'}
          />
        </div>
        <div className="grid grid-cols-3 gap-2 lg:col-span-7">
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
            aria-label="Lọc theo mức giá"
            className="min-h-[46px] rounded-xl border border-[#DCE2EC] bg-white px-2.5 text-xs font-medium text-[#0A1D4F]"
          >
            <option value="all">{en ? 'All prices' : 'Mọi mức giá'}</option>
            <option value="under_100k">{en ? 'Under 100k' : 'Dưới 100.000₫'}</option>
            <option value="100k_250k">100k – 250k</option>
            <option value="over_250k">{en ? 'Over 250k' : 'Trên 250.000₫'}</option>
          </select>
          <select
            value={weightFilter}
            onChange={(e) => setWeightFilter(e.target.value as typeof weightFilter)}
            aria-label="Lọc theo quy cách khối lượng"
            className="min-h-[46px] rounded-xl border border-[#DCE2EC] bg-white px-2.5 text-xs font-medium text-[#0A1D4F]"
          >
            <option value="all">{en ? 'All weights' : 'Mọi khối lượng'}</option>
            <option value="small">{en ? '≤ 200g' : 'Nhỏ (≤ 200g)'}</option>
            <option value="medium">201g – 500g</option>
            <option value="large">{en ? '> 500g' : 'Lớn (> 500g)'}</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sắp xếp sản phẩm"
            className="min-h-[46px] rounded-xl border border-[#DCE2EC] bg-white px-2.5 text-xs font-medium text-[#0A1D4F]"
          >
            <option value="featured">{en ? 'Featured' : 'Nổi bật'}</option>
            <option value="price_asc">{en ? 'Price ↑' : 'Giá ↑'}</option>
            <option value="price_desc">{en ? 'Price ↓' : 'Giá ↓'}</option>
            <option value="unit_asc">{en ? 'Price / 100g ↑' : 'Đơn giá/100g ↑'}</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="mt-4 flex items-center justify-between text-xs text-[#55627A]">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>
            {en
              ? `Showing ${filtered.length} of ${summary.productCount} products`
              : `Hiển thị ${filtered.length} / ${summary.productCount} sản phẩm ROAR`}
          </span>
        </span>
        {(query || group !== 'all' || priceRange !== 'all' || weightFilter !== 'all' || showWishlistOnly) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroup('all');
              setPriceRange('all');
              setWeightFilter('all');
              setShowWishlistOnly(false);
            }}
            className="font-semibold text-[#174A91] hover:underline"
          >
            {en ? 'Clear filters' : 'Xóa bộ lọc'}
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#E4E8F0] bg-white p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-[#94A3B8]" />
          <p className="mt-2 text-sm font-bold text-[#0A1D4F]">
            {en ? 'No matching ROAR products' : 'Không có sản phẩm ROAR khớp bộ lọc'}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          {filtered.map((p) => {
            const activeIdx = selectedVariantByProduct[p.id] ?? 0;
            const sku = p.skus[activeIdx] || p.skus[0];
            const per100g = unitPricePer100g(sku.priceVnd, sku.weightGrams);
            const per1kg = unitPricePer1kg(sku.priceVnd, sku.weightGrams);
            const saved = wishlist.includes(p.id);
            return (
              <article key={p.id} className="nexa-card flex min-w-0 flex-col overflow-hidden bg-white">
                <div className="relative">
                  <Link to={`/products/${p.id}`} className="block">
                    <ProductVisual product={p.imageUrl ? p : { ...p, imageUrl: sku.imageUrl }} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p.id)}
                    aria-label={saved ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
                    className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[#0A1D4F] shadow-sm backdrop-blur-xs hover:text-[#ED2532]"
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'text-[#ED2532]' : ''}`} fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-1 text-[10px] font-medium text-[#7A6A58]">
                    <span className="truncate font-mono-tabular">{p.sourceProductCode || sku.skuCode}</span>
                    {sku.barcode && <span className="hidden truncate font-mono-tabular sm:inline">{sku.barcode}</span>}
                  </div>

                  <Link
                    to={`/products/${p.id}`}
                    className="mt-1 line-clamp-2 min-h-[2.4rem] text-sm font-bold leading-snug text-[#0A1D4F] hover:text-[#174A91]"
                  >
                    {en ? p.nameEn : p.nameVi}
                  </Link>

                  {/* Variant Switcher */}
                  {p.skus.length > 1 ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {p.skus.map((v, idx) => (
                        <button
                          key={v.skuCode}
                          type="button"
                          onClick={() =>
                            setSelectedVariantByProduct((prev) => ({ ...prev, [p.id]: idx }))
                          }
                          className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                            idx === activeIdx
                              ? 'bg-[#0A1D4F] text-white'
                              : 'border border-[#E4E8F0] bg-[#F7F8FA] text-[#55627A] hover:text-[#0A1D4F]'
                          }`}
                        >
                          {v.weightGrams > 0 ? `${v.weightGrams}g` : v.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 truncate text-[11px] text-[#55627A]">{sku.label}</p>
                  )}

                  <div className="mt-auto pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#92400E]">
                      {en ? 'Reference price' : 'Giá tham khảo'}
                    </p>
                    <p className="text-[clamp(0.95rem,2vw,1.15rem)] font-extrabold text-[#0A1D4F] tabular-nums">
                      {formatVnd(sku.priceVnd, locale)}
                    </p>
                    {per100g > 0 && (
                      <p className="truncate text-[10px] text-[#55627A] tabular-nums">
                        {formatVnd(per100g, locale)}/100g · {formatVnd(per1kg, locale)}/kg
                      </p>
                    )}

                    <button
                      type="button"
                      disabled
                      className="mt-2.5 min-h-[38px] w-full cursor-not-allowed rounded-xl bg-[#E9EDF4] px-3 text-[11px] font-semibold text-[#55627A]"
                    >
                      {en ? 'Pending stock check' : 'Chưa xác nhận tồn kho'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Reorder (Authenticated) */}
      {recentOrders.length > 0 && (
        <section className="mt-10 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[#174A91]" />
            <h2 className="text-base font-bold text-[#0A1D4F]">
              {en ? 'Previous ROAR orders' : 'Đơn hàng ROAR gần đây'}
            </h2>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {recentOrders.map((o) => (
              <Link
                key={o.id}
                to={`/orders/${o.id}`}
                className="rounded-xl border border-[#E4E8F0] bg-white p-3.5 text-sm transition hover:border-[#174A91]"
              >
                <p className="font-mono-tabular font-bold text-[#0A1D4F]">{o.orderCode}</p>
                <p className="mt-0.5 text-xs text-[#55627A]">
                  {o.itemsCount} sản phẩm · {new Date(o.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Complementary Pairings */}
      {pairings.length > 0 && (
        <section className="mt-10 rounded-2xl border border-[#E6DFD3] bg-[#FBF8F4] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#0A1D4F] sm:text-lg">
            {en ? 'Suggested ROAR pairings' : 'Gợi ý kết hợp cùng ROAR Coffee'}
          </h2>
          <p className="mt-1 text-xs text-[#55627A]">
            {en
              ? 'Combine ground coffee with roasted nuts and highland pepper for home or office pantry.'
              : 'Cà phê rang xay kết hợp cùng hạt dinh dưỡng và gia vị tiêu từ cùng danh mục snapshot ROAR.'}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {pairings.map((item) => (
              <Link
                key={item.id}
                to={`/products/${item.id}`}
                className="flex items-center gap-3 rounded-xl border border-[#E6DFD3] bg-white p-3 transition hover:border-[#5C341D]"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  <ProductVisual product={item} className="h-full w-full" compact />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0A1D4F]">
                    {en ? item.nameEn : item.nameVi}
                  </p>
                  <p className="text-xs font-semibold text-[#5C341D] tabular-nums">
                    {formatVnd(item.skus[0].priceVnd, locale)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
