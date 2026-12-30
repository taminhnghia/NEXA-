import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  Factory,
  Heart,
  Leaf,
  Package,
  ShieldCheck,
  SlidersHorizontal,
  SprayCan,
} from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { Product } from '../shared/types.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';
import { ShareButton } from '../components/ShareButton.tsx';

export type MultiBrandKey = 'pure' | 'onlin' | 'dnf';

interface BrandStoreConfig {
  key: MultiBrandKey;
  brandId: string;
  path: string;
  title: string;
  subtitleTitle?: string;
  logoUrl?: string;
  eyebrowVi: string;
  eyebrowEn: string;
  subtitleVi: string;
  subtitleEn: string;
  gradientClass: string;
  accentTextClass: string;
  noticeVi: string;
  noticeEn: string;
  supplierLabel: string;
  icon: 'droplets' | 'spray' | 'leaf';
  ctaOemLink?: boolean;
  certifications?: string[];
  certNoteVi?: string;
  historyBlock?: {
    founded: string;
    regions: string;
    scope: string;
    excludedNote: string;
  };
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
      'ISO 9001:2015 (cấp hệ thống theo hồ sơ tr.18)',
      'FDA MoCRA — Đăng ký cơ sở FEI 3049786815 (không phải chứng nhận phê duyệt điều trị)',
      'OCOP 4 sao Tây Ninh: Dầu Tràm Con Yêu (theo hồ sơ tr.18)',
    ],
  },
  onlin: {
    key: 'onlin',
    brandId: 'br-onlin',
    path: '/shop/onlin',
    title: 'ONLIN',
    subtitleTitle: 'Bao gồm 3 dòng: ONLIN · KITTDY · YURI',
    eyebrowVi: 'Chăm sóc gia đình & cá nhân · CTCP Đầu tư AG',
    eyebrowEn: 'Home & Personal Care · AG Investment JSC',
    subtitleVi:
      'Thương hiệu cấp cao gồm đầy đủ 80 dòng sản phẩm từ báo giá PDF 019/BBG-HP-ONLIN/2025 (25/06/2025): dòng ONLIN (77 sp), dòng KITTDY (2 sp xịt muỗi) và dòng YURI (1 sp xịt côn trùng).',
    subtitleEn:
      'Top-level brand covering all 80 reference rows from PDF quote 019/BBG-HP-ONLIN/2025 (25/06/2025): ONLIN (77), KITTDY (2), and YURI (1).',
    gradientClass: 'from-[#0A2540] via-[#0E4A6D] to-[#0E7490]',
    accentTextClass: 'text-[#A5F3FC]',
    noticeVi:
      'CHẶN XÁC MINH SKU: Đang chờ file Excel chính thức BBG_HP_ONLIN_05072025.xlsx. Toàn bộ mã PDF đều gắn tiền tố REF-ONL-* và giữ nguyên đơn vị g / ml gốc. Dòng KITTDY & YURI không tự tuyên bố hiệu quả bảo vệ khi chưa có hồ sơ công bố.',
    noticeEn:
      'SKU VERIFICATION BLOCKER: Official master BBG_HP_ONLIN_05072025.xlsx is pending. All rows remain REF-ONL-* with exact g/ml units from PDF. Ordering is locked.',
    supplierLabel: 'Công ty Cổ phần Đầu tư AG (PDF 25/06/2025)',
    icon: 'spray',
  },
  dnf: {
    key: 'dnf',
    brandId: 'br-dnf',
    path: '/shop/dalat-natural-food',
    title: 'Dalat Natural Food',
    subtitleTitle: 'Đà Lạt Tự Nhiên (DNF)',
    logoUrl: '/images/dnf/logo-dnf.png',
    eyebrowVi: 'Nông sản sấy tự nhiên · Đức Trọng, Lâm Đồng',
    eyebrowEn: 'Dried Agricultural Products · Lam Dong, Vietnam',
    subtitleVi:
      'Danh mục bán lẻ nội địa trích trực tiếp từ dalatnaturalfood.vn: Sấy giòn, bánh quy khoai lang Nhật, trái cây sấy dẻo & hộp quà. Không nhập hàng cấp đông IQF hoặc hàng chỉ xuất khẩu.',
    subtitleEn:
      'Domestic retail dried food catalog sourced from dalatnaturalfood.vn: crispy snacks, cookies, chewy dried fruits, and gift boxes.',
    gradientClass: 'from-[#1B4332] via-[#2F7A4A] to-[#40916C]',
    accentTextClass: 'text-[#D8F3DC]',
    noticeVi:
      'Giá hiển thị là giá tham khảo trên website nguồn dalatnaturalfood.vn (không phải giá bán NEXA đã duyệt). NEXA không tự nhận là nhà phân phối độc quyền. Nút đặt hàng tạm khóa chờ Owner duyệt giá & tồn kho.',
    noticeEn:
      'Prices shown are supplier website reference prices only. NEXA makes no exclusive distributor claim. Ordering is locked pending Owner review.',
    supplierLabel: 'Công ty CP Chế biến Thực phẩm Đà Lạt Tự Nhiên (dalatnaturalfood.vn)',
    icon: 'leaf',
    certifications: [
      'FSSC 22000 (cấp hệ thống nhà máy)',
      'FDA Registration (đăng ký cơ sở xuất khẩu Hoa Kỳ)',
      'HALAL (theo website nguồn)',
      'VietGAP / TCVN 11892-1:2017',
      'D&B D-U-N-S®',
    ],
    certNoteVi:
      'Lưu ý: Các chứng nhận trên là cấp doanh nghiệp / hệ thống nhà máy theo dalatnaturalfood.vn — không tự động gắn cho từng SKU riêng lẻ khi chưa có hồ sơ công bố.',
    historyBlock: {
      founded: 'Thành lập 11/12/2009 tại xã Đức Trọng, Lâm Đồng',
      regions: 'Vùng nguyên liệu Lâm Đồng & Đắk Lắk',
      scope: 'Cung cấp nông sản sấy nội địa & xuất khẩu (IQF / Private Label)',
      excludedNote: 'Giai đoạn này tạm không nhập nhóm cấp đông IQF (xuất khẩu/B2B) và 3 mã thức ăn thú cưng (1201–1203 chưa có giá lẻ).',
    },
  },
};

const WISHLIST_STORAGE_KEY = 'nexa_roar_wishlist_v1';

export const MultiBrandStorePage: React.FC<{
  brandKey: MultiBrandKey;
  initialProductLine?: string;
}> = ({ brandKey, initialProductLine }) => {
  const { bootstrap, locale } = useNexa();
  const en = locale === 'en';
  const cfg = BRAND_CONFIGS[brandKey];

  const [query, setQuery] = useState('');
  const [productLine, setProductLine] = useState(initialProductLine || 'all');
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

  useEffect(() => {
    setProductLine(initialProductLine || 'all');
    setGroup('all');
  }, [brandKey, initialProductLine]);

  const brandObj = useMemo(
    () => (bootstrap?.brands || []).find((b) => b.id === cfg.brandId),
    [bootstrap?.brands, cfg.brandId],
  );

  const brandProducts = useMemo<Product[]>(
    () => (bootstrap?.products || []).filter((p) => p.brandId === cfg.brandId),
    [bootstrap?.products, cfg.brandId],
  );

  const productLines = useMemo(() => {
    if (brandObj?.productLines && brandObj.productLines.length > 0) {
      return brandObj.productLines.map((pl) => ({
        id: pl.id,
        name: pl.name,
        count: brandProducts.filter((p) => p.productLineId === pl.id).length,
      }));
    }
    return [];
  }, [brandObj?.productLines, brandProducts]);

  const lineScopedProducts = useMemo(
    () =>
      productLine === 'all'
        ? brandProducts
        : brandProducts.filter((p) => p.productLineId === productLine),
    [brandProducts, productLine],
  );

  const groups = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of lineScopedProducts) {
      const key = p.subCategory || 'Khác';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [lineScopedProducts]);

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
    const list = lineScopedProducts.filter((p) => {
      if (group !== 'all' && (p.subCategory || 'Khác') !== group) return false;
      if (lifecycleFilter === 'coming_soon' && p.lifecycleStatus !== 'COMING_SOON') return false;
      if (lifecycleFilter === 'pending' && p.lifecycleStatus === 'COMING_SOON') return false;
      if (!q) return true;
      const hay = `${p.nameVi} ${p.nameEn} ${p.specSummary} ${p.subCategory || ''} ${p.productLineName || ''} ${p.sourceProductCode || ''} ${p.fragrance || ''}`.toLowerCase();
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
  }, [lineScopedProducts, group, lifecycleFilter, query, sort, selectedVariantByProduct]);

  const HeaderIcon = cfg.icon === 'droplets' ? Droplets : cfg.icon === 'leaf' ? Leaf : SprayCan;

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
            <div className="flex items-center gap-3">
              {cfg.logoUrl && (
                <img
                  src={cfg.logoUrl}
                  alt={cfg.title}
                  className="h-12 w-auto rounded-xl bg-white p-1.5 object-contain shadow-sm"
                />
              )}
              <div>
                <p className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] ${cfg.accentTextClass}`}>
                  <HeaderIcon className="h-3.5 w-3.5" />
                  <span>{en ? cfg.eyebrowEn : cfg.eyebrowVi}</span>
                </p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">{cfg.title}</h1>
                {cfg.subtitleTitle && (
                  <p className="text-xs font-medium text-white/85">{cfg.subtitleTitle}</p>
                )}
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/88">{en ? cfg.subtitleEn : cfg.subtitleVi}</p>
            <p className="mt-1.5 text-xs text-white/75">{cfg.supplierLabel}</p>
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
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap gap-2">
              {cfg.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-[11px] font-medium text-white/95"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D8F3DC]" />
                  {cert}
                </span>
              ))}
            </div>
            {cfg.certNoteVi && <p className="text-[11px] text-white/75">{cfg.certNoteVi}</p>}
          </div>
        )}
      </section>

      {/* Dalat Natural Food Brand Profile Block */}
      {cfg.historyBlock && (
        <section className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#DCE7DF] bg-[#F4F9F5] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2F7A4A]">Lịch sử</p>
            <p className="mt-1 text-xs font-medium text-[#0A1D4F]">{cfg.historyBlock.founded}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2F7A4A]">Vùng nguyên liệu</p>
            <p className="mt-1 text-xs font-medium text-[#0A1D4F]">{cfg.historyBlock.regions}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#2F7A4A]">Năng lực</p>
            <p className="mt-1 text-xs font-medium text-[#0A1D4F]">{cfg.historyBlock.scope}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#92400E]">Phạm vi loại trừ</p>
            <p className="mt-1 text-xs text-[#55627A]">{cfg.historyBlock.excludedNote}</p>
          </div>
        </section>
      )}

      {/* Product Line Selector (e.g., ONLIN -> ONLIN / KITTDY / YURI) */}
      {productLines.length > 1 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-[#55627A]">
            {en ? 'Product line:' : 'Dòng sản phẩm:'}
          </span>
          <button
            type="button"
            onClick={() => {
              setProductLine('all');
              setGroup('all');
            }}
            className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition ${
              productLine === 'all'
                ? 'bg-[#0A1D4F] text-white'
                : 'border border-[#D4DBE7] bg-white text-[#0A1D4F] hover:bg-[#F7F8FA]'
            }`}
          >
            {en ? `All (${brandProducts.length})` : `Tất cả (${brandProducts.length})`}
          </button>
          {productLines.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => {
                setProductLine(pl.id);
                setGroup('all');
              }}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition ${
                productLine === pl.id
                  ? 'bg-[#0E7490] text-white'
                  : 'border border-[#D4DBE7] bg-white text-[#0A1D4F] hover:bg-[#F7F8FA]'
              }`}
            >
              {pl.name} ({pl.count})
            </button>
          ))}
        </div>
      )}

      {/* Group Tabs */}
      {groups.length > 1 && (
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setGroup('all')}
            className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold whitespace-nowrap transition ${
              group === 'all'
                ? 'bg-[#0A1D4F] text-white'
                : 'border border-[#E4E8F0] bg-white text-[#55627A] hover:text-[#0A1D4F]'
            }`}
          >
            {en ? `All groups (${lineScopedProducts.length})` : `Tất cả nhóm (${lineScopedProducts.length})`}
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
            placeholder={en ? 'Search name, ref SKU, fragrance...' : 'Tìm tên sản phẩm, mã SKU/PDF, hương thơm...'}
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
        {(query || productLine !== 'all' || group !== 'all' || lifecycleFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setProductLine('all');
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
                    <span className="truncate font-mono-tabular">
                      {p.productLineName && p.brandId === 'br-onlin' ? `${p.productLineName} · ` : ''}
                      {sku.skuCode}
                    </span>
                    {sku.sourcePdfCode && (
                      <span className="hidden truncate font-mono-tabular text-[#92400E] sm:inline">
                        {sku.sourcePdfCode}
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
                          {v.volumeMl ? `${v.volumeMl}ml` : v.label}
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
                      {isComingSoon ? 'Coming Soon' : en ? 'Reference price' : 'Giá tham khảo'}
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
