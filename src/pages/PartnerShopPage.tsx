import React, { useEffect, useState } from 'react';
import { Store } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { NexaShop } from '../shared/types.ts';
import { DemoQrGraphic, ShareButton } from '../components/ShareButton.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';

export const PartnersPage: React.FC = () => {
  const { bootstrap, user, api, notify, demoLogin } = useNexa();
  const [name, setName] = useState('Tạp hóa An Khang (Bản nháp)');
  const [shopType, setShopType] = useState<'grocery' | 'office' | 'personal' | 'community'>('grocery');
  const [district, setDistrict] = useState('Bình Thạnh');
  const [city, setCity] = useState('TP.HCM');
  const [createdShop, setCreatedShop] = useState<NexaShop | null>(null);

  const handleDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn persona để lưu bản nháp.', 'info');
      return;
    }
    const res = await api<{ shop?: NexaShop; message?: string }>('/api/shops/draft', {
      method: 'POST',
      body: JSON.stringify({ name, shopType, district, city, categories: ['gao-ngu-coc', 'ca-phe-do-uong'] }),
    });
    if (res.ok && res.data.shop) {
      setCreatedShop(res.data.shop);
      notify('Đã tạo bản nháp gian hàng (chờ duyệt trước khi công khai).', 'success');
    } else {
      notify(res.data.message || 'Không tạo được bản nháp.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168744]">NEXA Shop & S2B2C Partners</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            Khởi tạo gian hàng số trong một chạm
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#55627A]">
            Không ép nhập kho hay mua gói đầu vào. Gian hàng nháp cần được quản trị viên kiểm duyệt trước khi xuất hiện công khai.
          </p>
        </div>
        <Link to="/partner/apply" className="min-h-[44px] inline-flex items-center rounded-xl border border-[#D4DBE7] px-5 text-sm font-semibold text-[#0A1D4F] whitespace-nowrap">
          Đăng ký NCC / Creator / 3PL
        </Link>
      </div>

      {/* Featured Launch Brand Store */}
      <Link
        to="/shop/roar-coffee"
        className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6DFD3] bg-gradient-to-r from-[#2B180E] to-[#5C341D] p-5 text-white transition hover:brightness-105"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F5D28B]">
            Thương hiệu mở màn · NEXA Shop
          </p>
          <p className="mt-0.5 text-lg font-extrabold">Gian hàng chính thức ROAR Coffee (45 SP · 70 SKU)</p>
          <p className="mt-0.5 text-xs text-white/80">
            Đồng bộ từ snapshot nguồn PR #2 · Giá tham khảo, đang chờ xác nhận tồn kho thật.
          </p>
        </div>
        <span className="rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap">
          Vào gian hàng ROAR
        </span>
      </Link>

      {/* Interactive Draft Launcher + Live Preview */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleDraft} className="space-y-4 rounded-2xl border border-[#E4E8F0] bg-white p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-[#0A1D4F]">Tạo bản nháp NEXA Shop</h2>
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Tên gian hàng</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Loại điểm bán</label>
              <select value={shopType} onChange={(e) => setShopType(e.target.value as typeof shopType)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm">
                <option value="grocery">Tạp hóa truyền thống</option>
                <option value="office">Văn phòng 0 đồng</option>
                <option value="personal">Cá nhân / CTV</option>
                <option value="community">Điểm cộng đồng</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Quận / Huyện</label>
              <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Tỉnh / Thành phố</label>
            <input required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>

          {!user ? (
            <button type="button" onClick={() => void demoLogin('usr-shop-01')} className="min-h-[46px] w-full rounded-xl bg-[#168744] text-sm font-semibold text-white">
              Chọn persona Chủ Shop để lưu bản nháp
            </button>
          ) : (
            <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white hover:bg-[#174A91]">
              Lưu bản nháp & Gửi duyệt
            </button>
          )}
          {createdShop && (
            <p className="rounded-xl bg-[#168744]/10 p-3 text-xs text-[#0A1D4F]">
              Đã lưu <strong>{createdShop.name}</strong> (Trạng thái: <strong>{createdShop.status}</strong> — chưa công khai).{' '}
              <Link to={`/s/${createdShop.slug}`} className="font-semibold text-[#174A91] underline">Xem trước riêng tư</Link>
            </p>
          )}
        </form>

        {/* Live Storefront & QR Preview */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6 text-center lg:col-span-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168744]">
              <Store className="h-4 w-4" /> XEM TRƯỚC GIAN HÀNG SỐ (DEMO)
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-[#0A1D4F]">{name || 'Tên gian hàng của bạn'}</h3>
            <p className="mt-1 text-xs text-[#55627A]">{district}, {city} · Loại: {shopType}</p>
          </div>
          <div className="my-5">
            <DemoQrGraphic code={`shop:${createdShop?.slug || 'preview-draft'}`} label="QR MẪU (CHƯA CÔNG KHAI)" />
          </div>
          <p className="text-xs text-[#55627A]">
            Sau khi Admin kiểm duyệt, QR và link thật /s/:slug mới được kích hoạt công khai.
          </p>
        </div>
      </div>

      {/* Approved Demo Shops */}
      <section className="mt-12">
        <h2 className="text-lg font-bold text-[#0A1D4F]">Gian hàng mẫu đã duyệt (DEMO)</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(bootstrap?.shops || []).map((shop) => (
            <Link key={shop.id} to={`/s/${shop.slug}`} className="rounded-2xl border border-[#E4E8F0] bg-white p-5 transition hover:border-[#168744]">
              <p className="text-xs font-semibold text-[#168744]">{shop.shopType} · {shop.district}</p>
              <h3 className="mt-1.5 text-base font-bold text-[#0A1D4F]">{shop.name}</h3>
              <p className="mt-2 text-xs text-[#55627A] tabular-nums">{shop.ordersCountDemo} đơn mẫu DEMO</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export const PartnerApplyPage: React.FC = () => {
  const { user, api, notify, demoLogin } = useNexa();
  const [partnerType, setPartnerType] = useState('creator_ctv');
  const [org, setOrg] = useState('');
  const [district, setDistrict] = useState('Bình Thạnh');
  const [city, setCity] = useState('TP.HCM');
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập trước khi nộp hồ sơ.', 'info');
      return;
    }
    const res = await api<{ message?: string }>('/api/partners/apply', {
      method: 'POST',
      body: JSON.stringify({ partnerType, organizationName: org, district, city, note, consentGiven: consent }),
    });
    if (res.ok) {
      notify('Đã nộp hồ sơ chờ kiểm duyệt (không tự duyệt).', 'success');
      setOrg('');
      setNote('');
    } else {
      notify(res.data.message || 'Vui lòng điền đủ thông tin & xác nhận consent.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link to="/partners" className="text-sm font-medium text-[#174A91] hover:underline">← NEXA Shop</Link>
      <h1 className="mt-2 text-2xl font-extrabold text-[#0A1D4F]">Đăng ký đối tác S2B2C</h1>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-[#E4E8F0] bg-white p-6">
        <div>
          <label className="text-xs font-semibold text-[#0A1D4F]">Vai trò đăng ký</label>
          <select value={partnerType} onChange={(e) => setPartnerType(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm">
            <option value="nexa_shop_grocery">NEXA Shop — Tạp hóa</option>
            <option value="nexa_shop_office">NEXA Shop — Văn phòng 0 đồng</option>
            <option value="creator_ctv">Creator / CTV chia sẻ</option>
            <option value="supplier">Nhà cung cấp / OEM / OCOP</option>
            <option value="local_service">Đối tác dịch vụ địa phương (Phase 2)</option>
            <option value="logistics_3pl">Đơn vị kho vận / 3PL</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#0A1D4F]">Tên đơn vị / Gian hàng</label>
          <input required value={org} onChange={(e) => setOrg(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Quận/Huyện</label>
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Tỉnh/Thành</label>
            <input required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#0A1D4F]">Ghi chú hồ sơ</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-[#D4DBE7] p-3 text-sm" />
        </div>
        <label className="flex items-start gap-2 text-xs text-[#55627A]">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0A1D4F]" />
          <span>Tôi đồng ý để NEXA thẩm định hồ sơ này. Tôi hiểu lựa chọn này không tự động nâng quyền tài khoản.</span>
        </label>
        {!user ? (
          <button type="button" onClick={() => void demoLogin('usr-customer-a')} className="min-h-[46px] w-full rounded-xl bg-[#174A91] text-sm font-semibold text-white">
            Chọn persona Khách A để nộp thử
          </button>
        ) : (
          <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white">
            Gửi hồ sơ kiểm duyệt
          </button>
        )}
      </form>
    </div>
  );
};

export const ShopStorefrontPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { bootstrap, api, addToCart, setActiveShopSlug, locale } = useNexa();
  const [shop, setShop] = useState<NexaShop | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    void api<{ shop?: NexaShop; message?: string }>(`/api/shops/${slug}`).then((res) => {
      if (res.ok && res.data.shop) {
        setShop(res.data.shop);
        setActiveShopSlug(res.data.shop.slug);
      } else {
        setErr(res.data.message || 'Không thể truy cập gian hàng này.');
      }
    });
  }, [slug, api, setActiveShopSlug]);

  if (err) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0A1D4F]">Gian hàng chưa công khai</h1>
        <p className="mt-2 text-sm text-[#55627A]">{err}</p>
        <Link to="/partners" className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">
          Xem danh sách gian hàng đã duyệt
        </Link>
      </div>
    );
  }
  if (!shop) return <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[#55627A]">Đang tải gian hàng...</div>;

  const shopProducts = (bootstrap?.products || []).filter((p) => shop.featuredProductIds.includes(p.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-6 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
        <div>
          <p className="text-xs font-semibold text-[#168744]">NEXA Shop · {shop.status}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F]">{shop.name}</h1>
          <p className="mt-1 text-sm text-[#55627A]">{shop.addressLabel}</p>
          <div className="mt-4">
            <ShareButton title={shop.name} path={`/s/${shop.slug}`} />
          </div>
        </div>
        <DemoQrGraphic code={`shop:${shop.slug}`} label={shop.slug.slice(0, 18)} size={108} />
      </div>

      <h2 className="mt-8 text-lg font-bold text-[#0A1D4F]">Sản phẩm ưu tiên tại gian hàng</h2>
      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {shopProducts.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-2xl border border-[#E4E8F0] bg-white">
            <Link to={`/products/${p.id}`}><ProductVisual product={p} /></Link>
            <div className="p-4">
              <p className="text-sm font-bold text-[#0A1D4F]">{p.nameVi}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-bold tabular-nums">{formatVnd(p.skus[0].priceVnd, locale)}</span>
                <button type="button" onClick={() => addToCart(p.skus[0].id, 1)} className="min-h-[38px] rounded-xl bg-[#0A1D4F] px-3.5 text-xs font-semibold text-white">
                  Thêm
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
