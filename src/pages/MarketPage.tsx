import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Plus, X } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatUnitPrice, formatVnd, getDict } from '../shared/i18n.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';

export const MarketPage: React.FC<{ initialCategory?: string; initialBrand?: string }> = ({
  initialCategory,
  initialBrand,
}) => {
  const { bootstrap, locale, addToCart, compareIds, toggleCompare, clearCompare } = useNexa();
  const t = getDict(locale);
  const en = locale === 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory || 'all');
  const [brandId, setBrandId] = useState(initialBrand || 'all');
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [compareOpen, setCompareOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const products = bootstrap?.products || [];
  const categories = bootstrap?.categories || [];
  const brands = bootstrap?.brands || [];

  const handleAdd = (skuId: string) => {
    addToCart(skuId, 1);
    setJustAddedId(skuId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === skuId ? null : curr));
    }, 900);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.categorySlug !== category) return false;
      if (brandId !== 'all' && p.brandId !== brandId) return false;
      if (q) {
        const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary} ${p.sourceProductCode || ''} ${p.sourceSlug || ''}`.toLowerCase();
        const matchSku = p.skus.some(
          (s) =>
            s.skuCode.toLowerCase().includes(q) ||
            (s.barcode ? s.barcode.toLowerCase().includes(q) : false) ||
            s.label.toLowerCase().includes(q),
        );
        if (!hay.includes(q) && !matchSku) return false;
      }
      return true;
    });
    if (sort === 'price_asc') return [...list].sort((a, b) => a.skus[0].priceVnd - b.skus[0].priceVnd);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.skus[0].priceVnd - a.skus[0].priceVnd);
    return list;
  }, [products, category, brandId, query, sort]);

  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#55627A]">{en ? 'Marketplace' : 'Mua sắm thiết yếu'}</p>
          <h1 className="mt-0.5 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            {en ? 'Essential Marketplace' : 'Cửa hàng hàng hóa thiết yếu'}
          </h1>
        </div>
        <Link
          to="/smart-basket"
          className="inline-flex min-h-[42px] items-center rounded-xl border border-[#D4DBE7] bg-white px-4 text-xs font-semibold text-[#0A1D4F] transition hover:bg-[#F7F8FA] sm:text-sm whitespace-nowrap"
        >
          {en ? 'Smart Basket' : 'Lập Smart Basket'}
        </Link>
      </div>

      {/* Multi-Brand Flagship Stores */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { to: '/shop/roar-coffee', label: 'ROAR Coffee', sub: `${products.filter((p) => p.brandId === 'br-roar').length} sp`, bg: 'from-[#2B180E] to-[#5C341D]' },
          { to: '/shop/pure-oils', label: 'PURE Oils', sub: `${products.filter((p) => p.brandId === 'br-pure').length} sp`, bg: 'from-[#163117] to-[#2D5A27]' },
          { to: '/shop/onlin', label: 'ONLIN', sub: `${products.filter((p) => p.brandId === 'br-onlin').length} sp (PDF)`, bg: 'from-[#0A2540] to-[#0E7490]' },
          { to: '/shop/kittdy', label: 'KITTDY', sub: `${products.filter((p) => p.brandId === 'br-kittdy').length} sp (PDF)`, bg: 'from-[#0F3D24] to-[#168744]' },
          { to: '/shop/yuri', label: 'YURI', sub: `${products.filter((p) => p.brandId === 'br-yuri').length} sp (PDF)`, bg: 'from-[#451A03] to-[#B45309]' },
        ].map((store) => (
          <Link
            key={store.to}
            to={store.to}
            className={`flex flex-col justify-between rounded-2xl bg-gradient-to-br ${store.bg} px-3.5 py-3 text-white transition hover:brightness-105`}
          >
            <p className="text-sm font-extrabold leading-tight">{store.label}</p>
            <p className="mt-1 text-[11px] text-white/80 tabular-nums">{store.sub} →</p>
          </Link>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
        <div className="lg:col-span-7">
          <VoiceSearchBar value={query} onChange={setQuery} onSubmit={(q) => setQuery(q)} />
        </div>
        <div className="flex items-center gap-2.5 lg:col-span-5">
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            aria-label="Lọc theo thương hiệu"
            className="min-h-[46px] min-w-0 flex-1 rounded-xl border border-[#DCE2EC] bg-white px-3 text-xs font-medium text-[#0A1D4F] sm:text-sm"
          >
            <option value="all">{en ? 'All brands' : 'Tất cả thương hiệu'}</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
            aria-label="Sắp xếp"
            className="min-h-[46px] min-w-0 flex-1 rounded-xl border border-[#DCE2EC] bg-white px-3 text-xs font-medium text-[#0A1D4F] sm:text-sm"
          >
            <option value="featured">{en ? 'Featured' : 'Nổi bật'}</option>
            <option value="price_asc">{en ? 'Price: Low to High' : 'Giá: Thấp → Cao'}</option>
            <option value="price_desc">{en ? 'Price: High to Low' : 'Giá: Cao → Thấp'}</option>
          </select>
        </div>
      </div>

      {/* Category Segmented Tabs */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap ${
            category === 'all' ? 'bg-[#0A1D4F] text-white' : 'bg-white border border-[#E4E8F0] text-[#55627A] hover:text-[#0A1D4F]'
          }`}
        >
          {en ? `All (${products.length})` : `Tất cả (${products.length})`}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap ${
              category === cat.slug
                ? 'bg-[#0A1D4F] text-white'
                : 'bg-white border border-[#E4E8F0] text-[#55627A] hover:text-[#0A1D4F]'
            }`}
          >
            {en ? cat.nameEn : cat.nameVi}
          </button>
        ))}
      </div>

      {/* Product Grid — 2-col mobile / 3-col tablet / 4-col desktop */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E4E8F0] bg-white p-10 text-center">
          <p className="text-base font-bold text-[#0A1D4F]">
            {en ? 'No matching products' : 'Không tìm thấy sản phẩm phù hợp'}
          </p>
          <p className="mt-1 text-sm text-[#55627A]">
            {en ? 'Try clearing filters or searching another term.' : 'Thử xóa bộ lọc hoặc tìm từ khóa khác như "gạo", "cà phê", "sữa".'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setBrandId('all');
            }}
            className="mt-4 min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white"
          >
            {en ? 'Clear filters' : 'Xóa bộ lọc'}
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          {filtered.map((p) => {
            const sku = p.skus[0];
            const brand = brands.find((b) => b.id === p.brandId);
            const inCompare = compareIds.includes(p.id);
            const isComingSoon = sku.availability === 'COMING_SOON' || p.lifecycleStatus === 'COMING_SOON';
            const isUnverified = isComingSoon || sku.orderable === false || sku.availability === 'UNVERIFIED';
            const avail = isUnverified ? 0 : Math.max(0, sku.stockQty - sku.reservedQty);
            const isJustAdded = justAddedId === sku.id;
            return (
              <article key={p.id} className="nexa-card flex min-w-0 flex-col overflow-hidden bg-white">
                <Link to={`/products/${p.id}`} className="block">
                  <ProductVisual product={p.imageUrl ? p : { ...p, imageUrl: sku.imageUrl }} />
                </Link>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-1 text-[11px] text-[#55627A]">
                    <span className="truncate">{brand?.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      aria-label={inCompare ? 'Bỏ so sánh' : t.common.compare}
                      className={`inline-flex shrink-0 items-center gap-0.5 font-medium ${
                        inCompare ? 'text-[#174A91] underline' : 'text-[#55627A] hover:text-[#0A1D4F]'
                      }`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{inCompare ? 'Đã chọn' : t.common.compare}</span>
                    </button>
                  </div>
                  <Link
                    to={`/products/${p.id}`}
                    className="mt-1 line-clamp-2 min-h-[2.45rem] text-sm font-bold leading-snug text-[#0A1D4F] hover:text-[#174A91] sm:text-[15px]"
                  >
                    {en ? p.nameEn : p.nameVi}
                  </Link>
                  <p className="mt-0.5 truncate text-[11px] text-[#55627A]">
                    {sku.label} ·{' '}
                    {isUnverified
                      ? en
                        ? 'Stock unverified'
                        : 'Chưa xác nhận tồn kho'
                      : avail > 0
                        ? `${t.common.inStock} (${avail})`
                        : t.common.outOfStock}
                  </p>
                  {p.historicalCampaignLabel && (
                    <p className="mt-1 truncate text-[11px] font-semibold text-[#ED2532]">
                      {p.historicalCampaignLabel}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-1.5 pt-3">
                    <div className="min-w-0">
                      {isUnverified && (
                        <p className="text-[10px] font-semibold text-[#92400E]">
                          {en ? 'Ref. price' : 'Giá tham khảo'}
                        </p>
                      )}
                      <p className="text-[clamp(0.92rem,2vw,1.15rem)] font-extrabold text-[#0A1D4F] tabular-nums">
                        {formatVnd(sku.priceVnd, locale)}
                      </p>
                      <p className="truncate text-[10px] text-[#55627A] tabular-nums">
                        {formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isUnverified || avail === 0}
                      onClick={() => handleAdd(sku.id)}
                      aria-label={
                        isUnverified
                          ? 'Chưa xác nhận tồn kho'
                          : avail === 0
                            ? 'Chưa mở bán'
                            : `${t.common.addToCart}: ${en ? p.nameEn : p.nameVi}`
                      }
                      className={`nexa-add-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white disabled:cursor-not-allowed disabled:bg-[#C5CFE0] ${
                        isJustAdded ? 'bg-[#168744]' : 'bg-[#0A1D4F] hover:bg-[#174A91]'
                      }`}
                    >
                      {isJustAdded ? (
                        <Check className="h-5 w-5" strokeWidth={2.5} />
                      ) : (
                        <Plus className="h-5 w-5" strokeWidth={2.3} />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Compare Tray */}
      {compareProducts.length > 0 && (
        <div className="fixed bottom-[76px] left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-[#D4DBE7] bg-[#0A1D4F] px-4 py-3 text-white shadow-xl md:bottom-6">
          <span className="truncate text-xs font-medium sm:text-sm">
            {en ? `${compareProducts.length}/3 selected to compare` : `Đã chọn ${compareProducts.length}/3 sản phẩm`}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="min-h-[38px] rounded-xl bg-white px-3.5 text-xs font-bold text-[#0A1D4F] whitespace-nowrap"
            >
              {en ? 'Compare' : 'So sánh'}
            </button>
            <button
              type="button"
              onClick={clearCompare}
              aria-label="Xóa danh sách so sánh"
              className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1D4F]/50 p-4">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-[#0A1D4F]">So sánh theo đơn vị chuẩn (DEMO)</h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Đóng bảng so sánh"
                className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[#F0F3F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E4E8F0] text-xs text-[#55627A]">
                    <th className="py-2 pr-4">Tiêu chí</th>
                    {compareProducts.map((p) => (
                      <th key={p.id} className="px-3 py-2 font-bold text-[#0A1D4F]">{p.nameVi}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E8F0]">
                  <tr>
                    <td className="py-3 pr-4 text-[#55627A]">Quy cách chuẩn</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="px-3 py-3">{p.skus[0].label}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#55627A]">Giá hiện hành</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-bold tabular-nums">{formatVnd(p.skus[0].priceVnd, locale)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#55627A]">Giá theo đơn vị</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-semibold text-[#174A91] tabular-nums">
                        {formatUnitPrice(p.skus[0].priceVnd, p.skus[0].unitType, p.skus[0].unitQuantity)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#55627A]">Product Passport</td>
                    {compareProducts.map((p) => (
                      <td key={p.id} className="px-3 py-3 text-xs">
                        {p.passport.verificationStatus === 'verified_demo'
                          ? 'Xác minh mẫu DEMO'
                          : p.passport.verificationStatus === 'supplied_unverified'
                            ? 'Tự khai chưa kiểm chứng'
                            : 'Chưa có dữ liệu'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
