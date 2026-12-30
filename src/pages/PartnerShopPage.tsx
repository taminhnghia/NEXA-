import React, { useEffect, useMemo, useState } from 'react';
import { Check, Store } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import {
  STORE_TEMPLATES,
  getStoreTemplateById,
  recommendEcosystemProductsForTemplate,
} from '../shared/storefrontTemplates.ts';
import type {
  NexaShop,
  ResolvedStorefrontItem,
  StoreBusinessMode,
  StoreTemplateId,
} from '../shared/types.ts';
import { DemoQrGraphic, ShareButton } from '../components/ShareButton.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';
import { StorefrontManager } from '../components/StorefrontManager.tsx';

export const PartnersPage: React.FC = () => {
  const { bootstrap, user, api, notify, demoLogin, locale } = useNexa();
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState('Tạp hóa An Khang (Bản nháp)');
  const [templateId, setTemplateId] = useState<StoreTemplateId>('general_grocery');
  const [businessMode, setBusinessMode] = useState<StoreBusinessMode>('DROPSHIP_FULFILLMENT');
  const [district, setDistrict] = useState('Bình Thạnh');
  const [city, setCity] = useState('TP.HCM');
  const [serviceArea, setServiceArea] = useState('Bình Thạnh & lân cận');
  const [openingHours, setOpeningHours] = useState('07:00 – 21:00');
  const [deliveryPolicy, setDeliveryPolicy] = useState(
    'Phí giao hàng và thực hiện đơn áp dụng theo chính sách khi mở thương mại (không mặc định miễn phí hàng hóa/vận chuyển).',
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hubFilterBrand, setHubFilterBrand] = useState('');
  const [hubSearch, setHubSearch] = useState('');
  const [createdShop, setCreatedShop] = useState<NexaShop | null>(null);
  const [managingShopId, setManagingShopId] = useState<string | null>(null);

  const activeTemplate = useMemo(() => getStoreTemplateById(templateId), [templateId]);
  const realHubProducts = useMemo(
    () => (bootstrap?.products || []).filter((p) => p.isDemo === false),
    [bootstrap?.products],
  );
  const recommended = useMemo(
    () => recommendEcosystemProductsForTemplate(templateId, bootstrap?.products || [], 12),
    [templateId, bootstrap?.products],
  );

  // Sync default recommendations when template changes (if user hasn't manually cleared)
  useEffect(() => {
    setSelectedIds(recommended.map((p) => p.id));
  }, [templateId, recommended]);

  const filteredHub = useMemo(() => {
    const q = hubSearch.trim().toLowerCase();
    return realHubProducts.filter((p) => {
      if (hubFilterBrand && p.brandId !== hubFilterBrand) return false;
      if (!q) return true;
      return `${p.nameVi} ${p.productLineName || ''} ${p.sourceProductCode || ''} ${p.skus.map((s) => s.skuCode).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [realHubProducts, hubFilterBrand, hubSearch]);

  const handleDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn persona để lưu bản nháp.', 'info');
      return;
    }
    const res = await api<{ shop?: NexaShop; linkedProductCount?: number; message?: string }>('/api/shops/draft', {
      method: 'POST',
      body: JSON.stringify({
        name,
        shopType: activeTemplate.mappedShopType,
        templateId,
        businessMode,
        district,
        city,
        serviceArea,
        openingHours,
        deliveryPolicy,
        categories: activeTemplate.defaultCategories.length > 0 ? activeTemplate.defaultCategories : ['ca-phe-do-uong'],
        selectedProductIds: selectedIds,
      }),
    });
    if (res.ok && res.data.shop) {
      setCreatedShop(res.data.shop);
      setManagingShopId(res.data.shop.id);
      setStep(7);
      notify(
        `Đã tạo bản nháp gian hàng với ${res.data.linkedProductCount || selectedIds.length} liên kết Product Hub (chờ duyệt).`,
        'success',
      );
    } else {
      notify(res.data.message || 'Không tạo được bản nháp.', 'error');
    }
  };

  const myShops = (bootstrap?.shops || []).filter((s) => user && s.ownerUserId === user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168744]">NEXA Shop V3.3 · Tạp hóa 0đ & Ecosystem Product Hub</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            Khởi tạo gian hàng 0đ dùng chung kho NEXA
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#55627A]">
            <strong>Tạp hóa 0đ</strong> là miễn phí khởi tạo gian hàng (không mặc định miễn phí hàng hóa, vận chuyển hay dịch vụ khác).
            Liên kết trực tiếp kho sản phẩm gốc mà không cần nhập lại mô tả hay nhân bản dữ liệu.
          </p>
        </div>
        <Link
          to="/partner/apply"
          className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl border border-[#D4DBE7] px-5 text-sm font-semibold text-[#0A1D4F]"
        >
          Đăng ký NCC / Creator / 3PL
        </Link>
      </div>

      {/* 4 Official Ecosystem Brand Flagship Stores */}
      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/shop/roar-coffee', label: 'ROAR Coffee', sub: '45 SP · 70 SKU · Có ảnh thật', accent: 'bg-[#2B180E] text-white' },
          { to: '/shop/onlin', label: 'ONLIN (gồm KITTDY & YURI)', sub: '80 dòng PDF tham chiếu', accent: 'bg-[#0A1D4F] text-white' },
          { to: '/shop/pure-oils', label: 'PURE Oils', sub: '27 SP · 46 SKU · Chờ ảnh thật', accent: 'bg-[#1F5A3D] text-white' },
          { to: '/shop/dalat-natural-food', label: 'Dalat Natural Food', sub: '16 SP · 32 biến thể · Có ảnh thật', accent: 'bg-[#2F7A4A] text-white' },
        ].map((b) => (
          <Link key={b.to} to={b.to} className={`rounded-2xl p-4 transition hover:brightness-110 ${b.accent}`}>
            <p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">Gian hàng chính thức</p>
            <p className="mt-1 text-base font-extrabold">{b.label}</p>
            <p className="mt-0.5 text-xs opacity-85">{b.sub}</p>
          </Link>
        ))}
      </section>

      {/* 7-Step Zero-Cost Onboarding Stepper */}
      <div className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2">
        {[
          '1. Tài khoản',
          '2. Thông tin',
          '3. Chọn mẫu (10)',
          '4. Đề xuất Hub',
          '5. Tùy chỉnh',
          '6. Xem trước QR',
          '7. Gửi duyệt',
        ].map((label, i) => {
          const s = i + 1;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(s)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                step === s ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A] hover:text-[#0A1D4F]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Wizard Form + Live Preview */}
      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleDraft} className="space-y-4 rounded-2xl border border-[#E4E8F0] bg-white p-6 lg:col-span-7">
          {step === 1 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#0A1D4F]">Bước 1: Đăng nhập hoặc đăng ký tài khoản</h2>
              <p className="text-xs text-[#55627A]">
                Sử dụng hệ thống xác thực hiện hữu (không tạo tài khoản/database riêng cho từng gian hàng).
              </p>
              {user ? (
                <p className="rounded-xl bg-[#168744]/10 p-3 text-xs text-[#0A1D4F]">
                  Đang đăng nhập: <strong>{user.name}</strong> ({user.nexaId || user.id}).
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => void demoLogin('usr-shop-01')}
                  className="min-h-[44px] rounded-xl bg-[#168744] px-5 text-xs font-semibold text-white"
                >
                  Chọn persona Chủ Shop (DEMO) để tiếp tục
                </button>
              )}
              <div className="flex justify-end">
                <button type="button" onClick={() => setStep(2)} className="min-h-[40px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">
                  Tiếp theo →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#0A1D4F]">Bước 2: Thông tin cơ bản gian hàng</h2>
              <div>
                <label className="text-xs font-semibold text-[#0A1D4F]">Tên gian hàng *</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#0A1D4F]">Quận / Huyện *</label>
                  <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A1D4F]">Tỉnh / Thành *</label>
                  <input required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A1D4F]">Khu vực phục vụ</label>
                  <input value={serviceArea} onChange={(e) => setServiceArea(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#0A1D4F]">Giờ hoạt động</label>
                  <input value={openingHours} onChange={(e) => setOpeningHours(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0A1D4F]">Mô hình kinh doanh dự kiến</label>
                <select
                  value={businessMode}
                  onChange={(e) => setBusinessMode(e.target.value as StoreBusinessMode)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm"
                >
                  <option value="DROPSHIP_FULFILLMENT">Bán không cần giữ kho (chờ thỏa thuận thực hiện đơn)</option>
                  <option value="RESALE_STOCK">Nhập hàng bán lại (chờ bảng giá nhập)</option>
                  <option value="COLLABORATOR_COMMISSION">Cộng tác viên chia sẻ (hoa hồng đang khóa chờ duyệt)</option>
                  <option value="CUSTOM_SELF_SOLD">Chủ gian hàng tự kinh doanh sản phẩm riêng</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0A1D4F]">Chính sách giao hàng</label>
                <textarea rows={2} value={deliveryPolicy} onChange={(e) => setDeliveryPolicy(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D4DBE7] p-2.5 text-xs" />
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-[#55627A]">← Quay lại</button>
                <button type="button" onClick={() => setStep(3)} className="min-h-[40px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">Tiếp theo →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#0A1D4F]">Bước 3: Chọn 1 trong 10 mẫu gian hàng</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {STORE_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        active ? 'border-[#0A1D4F] bg-[#0A1D4F]/5 ring-1 ring-[#0A1D4F]' : 'border-[#E4E8F0] hover:border-[#174A91]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#0A1D4F]">{tpl.nameVi}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#55627A]">{tpl.descriptionVi}</p>
                      {tpl.complianceNote && (
                        <p className="mt-1 text-[10px] font-medium text-[#92400E]">{tpl.complianceNote}</p>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#55627A]">← Quay lại</button>
                <button type="button" onClick={() => setStep(4)} className="min-h-[40px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">Xem đề xuất Hub →</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#0A1D4F]">Bước 4: NEXA đề xuất từ Ecosystem Product Hub</h2>
              <p className="rounded-xl bg-[#F7F8FA] p-3 text-xs text-[#55627A]">
                Mẫu <strong>{activeTemplate.nameVi}</strong> gợi ý <strong>{recommended.length} sản phẩm thật</strong> (cơ cấu tham khảo 80% Hệ sinh thái / 20% sản phẩm riêng — không bắt buộc, không tạo sản phẩm giả).
              </p>
              <div className="grid max-h-[280px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {recommended.map((p) => (
                  <div key={p.id} className="rounded-xl border border-[#E4E8F0] p-2.5 text-xs">
                    <p className="truncate font-bold text-[#0A1D4F]">{p.nameVi}</p>
                    <p className="text-[10px] text-[#55627A]">
                      {p.productLineName || p.subCategory} · {formatVnd(p.skus[0]?.priceVnd || 0, locale)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-[#55627A]">← Quay lại</button>
                <button type="button" onClick={() => setStep(5)} className="min-h-[40px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">Điều chỉnh thủ công →</button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#0A1D4F]">
                Bước 5: Chọn / bỏ chọn từ Product Hub ({selectedIds.length} đã chọn)
              </h2>
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  value={hubSearch}
                  onChange={(e) => setHubSearch(e.target.value)}
                  placeholder="Tìm tên, SKU, mã nguồn..."
                  className="min-h-[38px] flex-1 rounded-lg border border-[#D4DBE7] px-3 text-xs"
                />
                <select
                  value={hubFilterBrand}
                  onChange={(e) => setHubFilterBrand(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-[#D4DBE7] bg-white px-2.5 text-xs"
                >
                  <option value="">Tất cả thương hiệu</option>
                  <option value="br-roar">ROAR Coffee</option>
                  <option value="br-onlin">ONLIN (gồm KITTDY/YURI)</option>
                  <option value="br-pure">PURE Oils</option>
                  <option value="br-dnf">Dalat Natural Food</option>
                </select>
                <button
                  type="button"
                  onClick={() => setSelectedIds(filteredHub.slice(0, 20).map((p) => p.id))}
                  className="min-h-[38px] rounded-lg border border-[#0A1D4F] px-2.5 text-[11px] font-semibold text-[#0A1D4F]"
                >
                  Chọn nhanh 20
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-2.5 text-[11px] text-[#55627A]"
                >
                  Bỏ chọn
                </button>
              </div>
              <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
                {filteredHub.slice(0, 60).map((p) => {
                  const checked = selectedIds.includes(p.id);
                  return (
                    <label key={p.id} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#E4E8F0] px-3 py-2 text-xs">
                      <span className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedIds((prev) =>
                              e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id),
                            )
                          }
                          className="h-4 w-4 accent-[#0A1D4F]"
                        />
                        <span className="truncate font-semibold text-[#0A1D4F]">{p.nameVi}</span>
                      </span>
                      <span className="shrink-0 font-mono-tabular text-[11px] text-[#55627A]">
                        {formatVnd(p.skus[0]?.priceVnd || 0, locale)}
                      </span>
                    </label>
                  );
                })}
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(4)} className="text-xs font-semibold text-[#55627A]">← Quay lại</button>
                <button type="button" onClick={() => setStep(6)} className="min-h-[40px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">Xem trước gian hàng →</button>
              </div>
            </div>
          )}

          {step >= 6 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0A1D4F]">
                {step === 6 ? 'Bước 6: Xác nhận xem trước trước khi gửi duyệt' : 'Bước 7: Xuất bản theo điều kiện phê duyệt'}
              </h2>
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-[#F7F8FA] p-4 text-xs">
                <div><dt className="text-[#55627A]">Tên gian hàng</dt><dd className="font-bold text-[#0A1D4F]">{name}</dd></div>
                <div><dt className="text-[#55627A]">Mẫu áp dụng</dt><dd className="font-bold text-[#0A1D4F]">{activeTemplate.nameVi}</dd></div>
                <div><dt className="text-[#55627A]">Khu vực</dt><dd className="font-bold text-[#0A1D4F]">{serviceArea}</dd></div>
                <div><dt className="text-[#55627A]">Sản phẩm liên kết Hub</dt><dd className="font-bold text-[#168744]">{selectedIds.length} SP (không nhân bản)</dd></div>
              </dl>
              {!user ? (
                <button type="button" onClick={() => void demoLogin('usr-shop-01')} className="min-h-[46px] w-full rounded-xl bg-[#168744] text-sm font-semibold text-white">
                  Chọn persona Chủ Shop để lưu bản nháp
                </button>
              ) : (
                <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white hover:bg-[#174A91]">
                  Lưu bản nháp & Gửi kiểm duyệt
                </button>
              )}
              {createdShop && (
                <p className="inline-flex w-full items-center gap-2 rounded-xl bg-[#168744]/10 p-3 text-xs text-[#0A1D4F]">
                  <Check className="h-4 w-4 shrink-0 text-[#168744]" />
                  <span>
                    Đã lưu <strong>{createdShop.name}</strong> (Trạng thái: <strong>{createdShop.status}</strong>).{' '}
                    <Link to={`/s/${createdShop.slug}`} className="font-semibold text-[#174A91] underline">Xem trước riêng tư</Link>
                  </span>
                </p>
              )}
            </div>
          )}
        </form>

        {/* Live Storefront & QR Preview */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6 text-center lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168744]">
              <Store className="h-4 w-4" /> XEM TRƯỚC GIAN HÀNG 0Đ (DEMO)
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-[#0A1D4F]">{name || 'Tên gian hàng của bạn'}</h3>
            <p className="mt-1 text-xs text-[#55627A]">
              {activeTemplate.nameVi} · {district}, {city}
            </p>
            <p className="mt-1 text-[11px] text-[#55627A]">Giờ mở cửa: {openingHours}</p>
          </div>
          <div className="my-5">
            <DemoQrGraphic code={`shop:${createdShop?.slug || 'preview-draft'}`} label="QR MẪU (CHƯA CÔNG KHAI)" />
          </div>
          <p className="text-xs text-[#55627A]">
            Dùng chung routing <code className="font-mono-tabular">/s/:slug</code>. Chỉ công khai sau khi Admin duyệt.
          </p>
        </div>
      </div>

      {/* Storefront Manager for Owner's Draft / Approved Shop */}
      {managingShopId && (
        <section className="mt-10">
          <StorefrontManager shopId={managingShopId} />
        </section>
      )}

      {/* Approved Demo Shops + Owner's Manage Switcher */}
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#0A1D4F]">Gian hàng mẫu đã duyệt (DEMO)</h2>
          {myShops.length > 0 && (
            <button
              type="button"
              onClick={() => setManagingShopId(myShops[0].id)}
              className="rounded-xl border border-[#0A1D4F] px-3 py-1.5 text-xs font-semibold text-[#0A1D4F]"
            >
              Mở quản lý gian hàng của tôi
            </button>
          )}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(bootstrap?.shops || []).map((shop) => (
            <div key={shop.id} className="rounded-2xl border border-[#E4E8F0] bg-white p-5 transition hover:border-[#168744]">
              <Link to={`/s/${shop.slug}`}>
                <p className="text-xs font-semibold text-[#168744]">{shop.shopType} · {shop.district}</p>
                <h3 className="mt-1.5 text-base font-bold text-[#0A1D4F]">{shop.name}</h3>
                <p className="mt-2 text-xs text-[#55627A] tabular-nums">{shop.ordersCountDemo} đơn mẫu DEMO</p>
              </Link>
              {user && (user.id === shop.ownerUserId || user.roles.includes('admin') || user.roles.includes('superadmin')) && (
                <button
                  type="button"
                  onClick={() => setManagingShopId(shop.id)}
                  className="mt-3 text-xs font-semibold text-[#174A91] hover:underline"
                >
                  Quản lý sản phẩm & mẫu →
                </button>
              )}
            </div>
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
  const [items, setItems] = useState<ResolvedStorefrontItem[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    void api<{ shop?: NexaShop; items?: ResolvedStorefrontItem[]; message?: string }>(
      `/api/shops/${slug}/catalog`,
    ).then((res) => {
      if (res.ok && res.data.shop) {
        setShop(res.data.shop);
        setItems(res.data.items || []);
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-6 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
        <div>
          <p className="text-xs font-semibold text-[#168744]">NEXA Shop V3.3 · {shop.status}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F]">{shop.name}</h1>
          <p className="mt-1 text-sm text-[#55627A]">
            {shop.serviceArea || shop.addressLabel}
            {shop.openingHours ? ` · ${shop.openingHours}` : ''}
          </p>
          {shop.deliveryPolicy && (
            <p className="mt-1 max-w-xl text-xs text-[#55627A]">{shop.deliveryPolicy}</p>
          )}
          <div className="mt-4">
            <ShareButton title={shop.name} path={`/s/${shop.slug}`} />
          </div>
        </div>
        <DemoQrGraphic code={`shop:${shop.slug}`} label={shop.slug.slice(0, 18)} size={108} />
      </div>

      <h2 className="mt-8 text-lg font-bold text-[#0A1D4F]">
        Danh mục gian hàng ({items.length} sản phẩm kế thừa Product Hub & riêng)
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const hubProd =
            item.sourceType === 'ECOSYSTEM'
              ? bootstrap?.products.find((p) => p.id === item.productId)
              : undefined;
          const firstVar = item.variants[0];
          return (
            <div key={item.storeProductId} className="overflow-hidden rounded-2xl border border-[#E4E8F0] bg-white">
              {hubProd ? (
                <Link to={`/products/${hubProd.id}`}>
                  <ProductVisual product={hubProd} />
                </Link>
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-[#F7F8FA] px-4 text-center text-xs font-semibold text-[#55627A]">
                  Sản phẩm riêng của gian hàng
                </div>
              )}
              <div className="p-4">
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    item.sourceType === 'ECOSYSTEM'
                      ? 'bg-[#174A91]/10 text-[#174A91]'
                      : 'bg-[#D6A532]/20 text-[#6B500F]'
                  }`}
                >
                  {item.sourceType === 'ECOSYSTEM' ? item.brandName : 'SẢN PHẨM RIÊNG'}
                </span>
                <p className="mt-1.5 text-sm font-bold text-[#0A1D4F]">{item.nameVi}</p>
                {item.blockedReason && (
                  <p className="mt-1 text-[11px] text-[#92400E]">{item.blockedReason}</p>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold tabular-nums">
                    {formatVnd(firstVar?.storeDisplayPriceVnd || 0, locale)}
                  </span>
                  {item.orderable && firstVar ? (
                    <button
                      type="button"
                      onClick={() => addToCart(firstVar.variantId, 1)}
                      className="min-h-[38px] rounded-xl bg-[#0A1D4F] px-3.5 text-xs font-semibold text-white"
                    >
                      Thêm
                    </button>
                  ) : (
                    <span className="rounded-xl bg-[#E4E8F0] px-3 py-1.5 text-[11px] font-semibold text-[#55627A]">
                      Chờ mở bán
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
