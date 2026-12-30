import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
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
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory || 'all');
  const [brandId, setBrandId] = useState(initialBrand || 'all');
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [compareOpen, setCompareOpen] = useState(false);

  const products = bootstrap?.products || [];
  const categories = bootstrap?.categories || [];
  const brands = bootstrap?.brands || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.categorySlug !== category) return false;
      if (brandId !== 'all' && p.brandId !== brandId) return false;
      if (q && !`${p.nameVi} ${p.nameEn} ${p.specSummary}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'price_asc') return [...list].sort((a, b) => a.skus[0].priceVnd - b.skus[0].priceVnd);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.skus[0].priceVnd - a.skus[0].priceVnd);
    return list;
  }, [products, category, brandId, query, sort]);

  const compareProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#55627A]">{locale === 'en' ? 'Marketplace' : 'Mua sắm'}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            {locale === 'en' ? 'Essential Marketplace' : 'Cửa hàng hàng hóa thiết yếu'}
          </h1>
        </div>
        <Link
          to="/smart-basket"
          className="inline-flex min-h-[42px] items-center rounded-xl border border-[#D4DBE7] px-4 text-sm font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA] whitespace-nowrap"
        >
          Lập Smart Basket
        </Link>
      </div>

      {/* Search + Sort */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <VoiceSearchBar value={query} onChange={setQuery} onSubmit={(q) => setQuery(q)} />
        </div>
        <div className="flex items-center gap-3 lg:col-span-5">
          <select
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            aria-label="Lọc theo thương hiệu"
            className="min-h-[48px] flex-1 rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm text-[#0A1D4F]"
          >
            <option value="all">Tất cả thương hiệu (DEMO)</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
            aria-label="Sắp xếp"
            className="min-h-[48px] flex-1 rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm text-[#0A1D4F]"
          >
            <option value="featured">Sắp xếp: Nổi bật</option>
            <option value="price_asc">Giá: Thấp đến cao</option>
            <option value="price_desc">Giá: Cao đến thấp</option>
          </select>
        </div>
      </div>

      {/* Interactive Category Segmented Bar */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap ${
            category === 'all' ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A] hover:text-[#0A1D4F]'
          }`}
        >
          Tất cả ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition whitespace-nowrap ${
              category === cat.slug ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A] hover:text-[#0A1D4F]'
            }`}
          >
            {locale === 'en' ? cat.nameEn : cat.nameVi}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-10 text-center">
          <p className="text-base font-bold text-[#0A1D4F]">Không tìm thấy sản phẩm phù hợp</p>
          <p className="mt-1 text-sm text-[#55627A]">Thử xóa bộ lọc hoặc tìm từ khóa khác như "gạo", "cà phê", "sữa".</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
              setBrandId('all');
            }}
            className="mt-4 min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white"
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          {filtered.map((p) => {
            const sku = p.skus[0];
            const brand = brands.find((b) => b.id === p.brandId);
            const inCompare = compareIds.includes(p.id);
            const avail = Math.max(0, sku.stockQty - sku.reservedQty);
            return (
              <article
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E8F0] bg-white transition hover:border-[#C5CFE0]"
              >
                <Link to={`/products/${p.id}`} className="block">
                  <ProductVisual product={p} />
                </Link>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-[#55627A]">
                    <span>
                      {brand?.name} · {avail > 0 ? `${t.common.inStock} (${avail})` : t.common.outOfStock}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className={`inline-flex items-center gap-1 font-medium ${
                        inCompare ? 'text-[#174A91] underline' : 'text-[#55627A] hover:text-[#0A1D4F]'
                      }`}
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      <span>{inCompare ? 'Đang chọn' : t.common.compare}</span>
                    </button>
                  </div>
                  <Link to={`/products/${p.id}`} className="mt-1.5 text-base font-bold text-[#0A1D4F] hover:text-[#174A91]">
                    {locale === 'en' ? p.nameEn : p.nameVi}
                  </Link>
                  <p className="mt-1 text-xs text-[#55627A]">
                    {sku.label} · {p.specSummary}
                  </p>
                  {p.historicalCampaignLabel && (
                    <p className="mt-1 text-xs font-semibold text-[#ED2532]">{p.historicalCampaignLabel}</p>
                  )}

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4">
                    <div>
                      <p className="text-lg font-bold text-[#0A1D4F] tabular-nums">{formatVnd(sku.priceVnd, locale)}</p>
                      <p className="text-xs text-[#55627A] tabular-nums">
                        {formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={avail === 0}
                      onClick={() => addToCart(sku.id, 1)}
                      className="min-h-[44px] rounded-xl bg-[#0A1D4F] px-2.5 text-xs sm:px-4 font-semibold text-white transition hover:bg-[#174A91] disabled:cursor-not-allowed disabled:bg-[#C5CFE0] whitespace-nowrap"
                    >
                      {avail === 0 ? 'Chưa mở bán' : t.common.addToCart}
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
        <div className="fixed bottom-16 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-[#D4DBE7] bg-[#0A1D4F] px-4 py-3 text-white shadow-xl md:bottom-6">
          <span className="text-sm font-medium">
            Đã chọn {compareProducts.length}/3 sản phẩm để so sánh giá đơn vị
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="min-h-[38px] rounded-xl bg-white px-4 text-xs font-bold text-[#0A1D4F] whitespace-nowrap"
            >
              So sánh ngay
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
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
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
