import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  Factory,
  Heart,
  Package,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SprayCan,
} from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { Product } from '../shared/types.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';
import { ShareButton } from '../components/ShareButton.tsx';

export type MultiBrandKey = 'pure' | 'onlin' | 'kittdy' | 'yuri';

interface BrandStoreConfig {
  key: MultiBrandKey;
  brandId: string;
  path: string;
  title: string;
  eyebrowVi: string;
  eyebrowEn: string;
  subtitleVi: string;
  subtitleEn: string;
  gradientClass: string;
  accentTextClass: string;
  noticeVi: string;
  noticeEn: string;
  supplierLabel: string;
  icon: 'droplets' | 'spray' | 'sparkles';
  ctaOemLink?: boolean;
  certifications?: string[];
}

const BRAND_CONFIGS: Record<MultiBrandKey, BrandStoreConfig> = {
  pure: {
    key: 'pure',
    brandId: 'br-pure',
    path: '/shop/pure-oils',
    title: 'PURE Oils',
    eyebrowVi: 'Tinh dầu · Thảo mộc · Gia dụng thiên nhiên',
    eyebrowEn: 'Essential Oils · Herbal · Fresh Home Care',
    subtitleVi:
      'Danh mục trích trực tiếp từ Profile PURE VN V1 - 0512: Tinh dầu thiên nhiên, PURE Herbal (có 2 dòng Coming Soon), PURE Fresh, Nguyên liệu B2B 1L và Set quà tặng.',
    subtitleEn:
      'Catalog extracted verbatim from Profile PURE VN V1 - 0512: Essential oils, PURE Herbal (including 2 Coming Soon lines), PURE Fresh, B2B 1L raw materials, and Gift sets.',
    gradientClass: 'from-[#163117] via-[#224A22] to-[#2D5A27]',
    accentTextClass: 'text-[#C8E6A4]',
    noticeVi:
      'Mã sản phẩm đang dùng mã nội bộ tạm thời (PURE-INT-*) chờ nhà cung cấp xác nhận mã SKU/barcode chính thức, VAT, ảnh tách nền và tồn kho thật. Nút đặt hàng đang khóa an toàn.',
    noticeEn:
      'Products currently use temporary internal codes (PURE-INT-*) pending supplier SKU/barcode, VAT, isolated packshots, and live stock verification. Ordering is safely locked.',
    supplierLabel: 'Pure Global (Tây Ninh / TP.HCM)',
    icon: 'droplets',
    ctaOemLink: true,
    certifications: [
      'ISO 9001:2015 (theo hồ sơ tr.18)',
      'FDA MoCRA — Đăng ký cơ sở FEI 3049786815 (không phải chứng nhận phê duyệt điều trị)',
      'OCOP 4 sao Tây Ninh: Dầu Tràm Con Yêu (theo hồ sơ tr.18)',
    ],
  },
  onlin: {
    key: 'onlin',
    brandId: 'br-onlin',
    path: '/shop/onlin',
    title: 'ONLIN',
    eyebrowVi: 'Chăm sóc gia đình & cá nhân · CTCP Đầu tư AG',
    eyebrowEn: 'Home & Personal Care · AG Investment JSC',
    subtitleVi:
      'Bảng tham chiếu 77 dòng sản phẩm ONLIN từ báo giá PDF 019/BBG-HP-ONLIN/2025 (25/06/2025): nước giặt xả, rửa chén, lau sàn, rửa tay, tẩy rửa, dầu gội & sữa tắm.',
    subtitleEn:
      '77 ONLIN reference products from PDF quote 019/BBG-HP-ONLIN/2025 (25/06/2025): laundry, dishwash, floor cleaner, handwash, home cleaners, shampoo & body wash.',
    gradientClass: 'from-[#0A2540] via-[#0E4A6D] to-[#0E7490]',
    accentTextClass: 'text-[#A5F3FC]',
    noticeVi:
      'CHẶN XÁC MINH SKU: Hệ thống đang thiếu file Excel gốc BBG_HP_ONLIN_05072025.xlsx. Toàn bộ mã PDF đều gắn tiền tố REF-ONL-* và giữ nguyên đơn vị g / ml gốc. Chưa mở đặt hàng.',
    noticeEn:
      'SKU VERIFICATION BLOCKER: Official master BBG_HP_ONLIN_05072025.xlsx is not attached yet. All rows remain REF-ONL-* with exact g/ml units from PDF. Ordering is locked.',
    supplierLabel: 'Công ty Cổ phần Đầu tư AG (PDF 25/06/2025)',
    icon: 'spray',
  },
  kittdy: {
    key: 'kittdy',
    brandId: 'br-kittdy',
    path: '/shop/kittdy',
    title: 'KITTDY',
    eyebrowVi: 'Xịt muỗi gia đình · CTCP Đầu tư AG',
    eyebrowEn: 'Mosquito Repellent Spray · AG Investment JSC',
    subtitleVi:
      'Các dòng xịt muỗi KITTDY 600ml (Không mùi & Hương Chanh) trích từ bảng báo giá tham chiếu PDF 019/BBG-HP-ONLIN/2025.',
    subtitleEn: 'KITTDY 600ml mosquito spray variants extracted from PDF reference quote 019/BBG-HP-ONLIN/2025.',
    gradientClass: 'from-[#0F3D24] via-[#166534] to-[#168744]',
    accentTextClass: 'text-[#BBF7D0]',
    noticeVi:
      'Đang chờ file Excel chính thức BBG_HP_ONLIN_05072025.xlsx để khóa mã SKU, nhãn bao bì và tồn kho thật. Tạm khóa đặt hàng.',
    noticeEn: 'Pending official BBG_HP_ONLIN_05072025.xlsx to lock SKUs, official labels, and live stock. Ordering is locked.',
    supplierLabel: 'Công ty Cổ phần Đầu tư AG (PDF 25/06/2025)',
    icon: 'spray',
  },
  yuri: {
    key: 'yuri',
    brandId: 'br-yuri',
    path: '/shop/yuri',
    title: 'YURI',
    eyebrowVi: 'Xịt côn trùng gia đình · CTCP Đầu tư AG',
    eyebrowEn: 'Insect Spray · AG Investment JSC',
    subtitleVi: 'Dòng xịt côn trùng YURI Cam Chanh 600ml trích từ báo giá tham chiếu PDF 019/BBG-HP-ONLIN/2025.',
    subtitleEn: 'YURI Citrus 600ml insect spray extracted from PDF reference quote 019/BBG-HP-ONLIN/2025.',
    gradientClass: 'from-[#451A03] via-[#78350F] to-[#B45309]',
    accentTextClass: 'text-[#FDE68A]',
    noticeVi:
      'Đang chờ file Excel chính thức BBG_HP_ONLIN_05072025.xlsx để khóa mã SKU, nhãn bao bì và tồn kho thật. Tạm khóa đặt hàng.',
    noticeEn: 'Pending official BBG_HP_ONLIN_05072025.xlsx to lock SKUs, official labels, and live stock. Ordering is locked.',
    supplierLabel: 'Công ty Cổ phần Đầu tư AG (PDF 25/06/2025)',
    icon: 'sparkles',
  },
};

const WISHLIST_STORAGE_KEY = 'nexa_roar_wishlist_v1';

export const MultiBrandStorePage: React.FC<{ brandKey: MultiBrandKey }> = ({ brandKey }) => {
  const { bootstrap, locale } = useNexa();
  const en = locale === 'en';
  const cfg = BRAND_CONFIGS[brandKey];

  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [lifecycleFilter, setLifecycleFilter] = useState<'all' | 'pending' | 'coming_soon'>('all');
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const brandProducts = useMemo<Product[]>(
    () => (bootstrap?.products || []).filter((p) => p.brandId === cfg.brandId),
    [bootstrap?.products, cfg.brandId],
  );

  const groups = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of brandProducts) {
      const key = p.subCategory || 'Khác';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [brandProducts]);

  const skuCount = useMemo(
    () => brandProducts.reduce((sum, p) => sum + p.skus.length, 0),
    [brandProducts],
  );
  const comingSoonCount = useMemo(
    () => brandProducts.filter((p) => p.lifecycleStatus === 'COMING_SOON').length,
    [brandProducts],
  );

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId];
      try {
        window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const getActiveSku = (p: Product) => {
    const idx = selectedVariantByProduct[p.id] ?? 0;
    return p.skus[idx] || p.skus[0];
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = brandProducts.filter((p) => {
      if (group !== 'all' && (p.subCategory || 'Khác') !== group) return false;
      if (lifecycleFilter === 'coming_soon' && p.lifecycleStatus !== 'COMING_SOON') return false;
      if (lifecycleFilter === 'pending' && p.lifecycleStatus === 'COMING_SOON') return false;
      if (!q) return true;
      const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary} ${p.subCategory || ''} ${p.sourceProductCode || ''}`.toLowerCase();
      if (hay.includes(q)) return true;
      return p.skus.some(
        (s) =>
          s.skuCode.toLowerCase().includes(q) ||
          (s.sourcePdfCode ? s.sourcePdfCode.toLowerCase().includes(q) : false) ||
          s.label.toLowerCase().includes(q),
      );
    });
    if (sort === 'price_asc') return [...list].sort((a, b) => getActiveSku(a).priceVnd - getActiveSku(b).priceVnd);
    if (sort === 'price_desc') return [...list].sort((a, b) => getActiveSku(b).priceVnd - getActiveSku(a).priceVnd);
    return list;
  }, [brandProducts, group, lifecycleFilter, query, sort, selectedVariantByProduct]);

  const HeaderIcon = cfg.icon === 'droplets' ? Droplets : cfg.icon === 'sparkles' ? Sparkles : SprayCan;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/market" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55627A] hover:text-[#0A1D4F]">
          <ArrowLeft className="h-4 w-4" />
          <span>{en ? 'Back to Marketplace' : 'Về cửa hàng NEXA'}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {cfg.ctaOemLink && (
            <Link
              to="/oem/pure"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#2D5A27]/30 bg-[#F4F9F2] px-3 text-xs font-semibold text-[#2D5A27] hover:bg-[#E7F2E3]"
            >
              <Factory className="h-3.5 w-3.5" />
              <span>OEM / ODM PURE</span>
            </Link>
          )}
          <ShareButton
            title={`Gian hàng ${cfg.title} trên NEXA Shop`}
            text={`${brandProducts.length} sản phẩm (${skuCount} quy cách) ${cfg.title}`}
            path={cfg.path}
            compact
          />
        </div>
      </div>

      {/* Hero Header */}
      <section className={`mt-4 overflow-hidden rounded-3xl bg-gradient-to-br ${cfg.gradientClass} p-5 text-white sm:p-8`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] ${cfg.accentTextClass}`}>
              <HeaderIcon className="h-3.5 w-3.5" />
              <span>{en ? cfg.eyebrowEn : cfg.eyebrowVi}</span>
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">{cfg.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-white/88">{en ? cfg.subtitleEn : cfg.subtitleVi}</p>
            <p className="mt-2 text-xs text-white/75">{cfg.supplierLabel}</p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-lg font-extrabold tabular-nums">{brandProducts.length}</p>
              <p className="text-[11px] text-white/75">{en ? 'Products' : 'Sản phẩm'}</p>
            </div>
            <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
              <p className="text-lg font-extrabold tabular-nums">{skuCount}</p>
              <p className="text-[11px] text-white/75">{en ? 'Variants' : 'Quy cách'}</p>
            </div>
            <div className="col-span-2 rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs sm:col-span-1">
              <p className="text-sm font-bold text-[#FDE68A]">
                {comingSoonCount > 0 ? `${comingSoonCount} Coming Soon` : en ? 'Pending review' : 'Chờ xác minh'}
              </p>
              <p className="text-[11px] text-white/75">{en ? 'Ref. only' : 'Chưa mở đặt'}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/25 bg-black/25 p-3.5 text-xs leading-relaxed text-white/95">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FDE68A]" />
          <p>{en ? cfg.noticeEn : cfg.noticeVi}</p>
        </div>

        {cfg.certifications && cfg.certifications.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {cfg.certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-[11px] font-medium text-white/95"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#C8E6A4]" />
                {cert}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Group Tabs */}
      {groups.length > 1 && (
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setGroup('all')}
            className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold whitespace-nowrap transition ${
              group === 'all'
                ? 'bg-[#0A1D4F] text-white'
                : 'border border-[#E4E8F0] bg-white text-[#55627A] hover:text-[#0A1D4F]'
            }`}
          >
            {en ? `All (${brandProducts.length})` : `Tất cả (${brandProducts.length})`}
          </button>
          {groups.map(([gName, count]) => (
            <button
              key={gName}
              type="button"
              onClick={() => setGroup(gName)}
              className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold whitespace-nowrap transition ${
                group === gName
                  ? 'bg-[#0A1D4F] text-white'
                  : 'border border-[#E4E8F0] bg-white text-[#55627A] hover:text-[#0A1D4F]'
              }`}
            >
              {gName} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <VoiceSearchBar
            value={query}
            onChange={setQuery}
            onSubmit={setQuery}
            placeholder={en ? 'Search name, ref SKU, volume...' : 'Tìm tên sản phẩm, mã tham chiếu, dung tích...'}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 lg:col-span-6">
          <select
            value={lifecycleFilter}
            onChange={(e) => setLifecycleFilter(e.target.value as typeof lifecycleFilter)}
            aria-label="Lọc theo trạng thái"
            className="min-h-[46px] rounded-xl border border-[#DCE2EC] bg-white px-3 text-xs font-medium text-[#0A1D4F]"
          >
            <option value="all">{en ? 'All statuses' : 'Mọi trạng thái'}</option>
            <option value="pending">{en ? 'Pending verification' : 'Chờ xác minh kho/SKU'}</option>
            {comingSoonCount > 0 && <option value="coming_soon">Coming Soon ({comingSoonCount})</option>}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sắp xếp sản phẩm"
            className="min-h-[46px] rounded-xl border border-[#DCE2EC] bg-white px-3 text-xs font-medium text-[#0A1D4F]"
          >
            <option value="featured">{en ? 'Default order' : 'Thứ tự nguồn'}</option>
            <option value="price_asc">{en ? 'Price ↑' : 'Giá ↑'}</option>
            <option value="price_desc">{en ? 'Price ↓' : 'Giá ↓'}</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-[#55627A]">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>
            {en
              ? `Showing ${filtered.length} of ${brandProducts.length} products`
              : `Hiển thị ${filtered.length} / ${brandProducts.length} sản phẩm ${cfg.title}`}
          </span>
        </span>
        {(query || group !== 'all' || lifecycleFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroup('all');
              setLifecycleFilter('all');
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
            {en ? 'No matching products' : 'Không có sản phẩm khớp bộ lọc'}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
          {filtered.map((p) => {
            const activeIdx = selectedVariantByProduct[p.id] ?? 0;
            const sku = p.skus[activeIdx] || p.skus[0];
            const isComingSoon = sku.availability === 'COMING_SOON' || p.lifecycleStatus === 'COMING_SOON';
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
                  <div className="flex items-center justify-between gap-1 text-[10px] font-medium text-[#55627A]">
                    <span className="truncate font-mono-tabular">{sku.skuCode}</span>
                    {sku.sourcePdfCode && (
                      <span className="hidden truncate font-mono-tabular text-[#92400E] sm:inline">
                        PDF: {sku.sourcePdfCode}
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/products/${p.id}`}
                    className="mt-1 line-clamp-2 min-h-[2.4rem] text-sm font-bold leading-snug text-[#0A1D4F] hover:text-[#174A91]"
                  >
                    {en ? p.nameEn : p.nameVi}
                  </Link>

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
                          {v.volumeMl ? `${v.volumeMl}ml` : v.weightGrams > 0 ? `${v.weightGrams}g` : v.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 truncate text-[11px] text-[#55627A]">
                      {sku.label}
                      {sku.packPerCarton ? ` · Thùng ${sku.packPerCarton}` : ''}
                    </p>
                  )}

                  <div className="mt-auto pt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#92400E]">
                      {isComingSoon
                        ? 'Coming Soon'
                        : en
                          ? 'Reference price'
                          : 'Giá tham khảo'}
                    </p>
                    <p className="text-[clamp(0.95rem,2vw,1.15rem)] font-extrabold text-[#0A1D4F] tabular-nums">
                      {formatVnd(sku.priceVnd, locale)}
                    </p>
                    <button
                      type="button"
                      disabled
                      className="mt-2.5 min-h-[38px] w-full cursor-not-allowed rounded-xl bg-[#E9EDF4] px-3 text-[11px] font-semibold text-[#55627A]"
                    >
                      {isComingSoon
                        ? en
                          ? 'Coming Soon'
                          : 'Sắp ra mắt'
                        : en
                          ? 'Pending verification'
                          : 'Chờ xác nhận SKU / kho'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
