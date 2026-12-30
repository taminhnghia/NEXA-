import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Lock, PackagePlus, Plus, Star } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import { STORE_TEMPLATES } from '../shared/storefrontTemplates.ts';
import type {
  NexaShop,
  Product,
  ResolvedStorefrontItem,
  StorePolicySnapshot,
  StoreTemplateId,
} from '../shared/types.ts';

interface ManageResponse {
  shop: NexaShop;
  items: ResolvedStorefrontItem[];
  mixSummary: {
    total: number;
    ecosystemCount: number;
    customCount: number;
    ecosystemPct: number;
    customPct: number;
    targetEcosystemPct: number;
    targetCustomPct: number;
    guidanceNote: string;
  };
  policies: StorePolicySnapshot[];
}

export const StorefrontManager: React.FC<{ shopId: string }> = ({ shopId }) => {
  const { api, notify, locale } = useNexa();
  const [data, setData] = useState<ManageResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'selected' | 'hub' | 'custom' | 'policies'>('selected');
  const [hubQuery, setHubQuery] = useState('');
  const [hubBrand, setHubBrand] = useState('');
  const [hubResults, setHubResults] = useState<Product[]>([]);
  const [bulkPicked, setBulkPicked] = useState<string[]>([]);
  const [templateChoice, setTemplateChoice] = useState<StoreTemplateId>('general_grocery');

  const [cp, setCp] = useState({
    nameVi: '',
    brandName: '',
    categorySlug: 'hat-dinh-duong',
    internalSku: '',
    barcode: '',
    descriptionVi: '',
    unitLabel: 'Gói 250g',
    priceVnd: 50000,
    stockQty: 10,
    supplierSource: '',
    deliveryMethod: 'Gian hàng tự giao khu vực gần',
    legalNote: '',
  });

  const load = async () => {
    const res = await api<ManageResponse>(`/api/shops/${shopId}/manage`);
    if (res.ok) {
      setData(res.data);
      if (res.data.shop.templateId) setTemplateChoice(res.data.shop.templateId);
    }
  };

  const loadHub = async () => {
    const params = new URLSearchParams();
    if (hubQuery.trim()) params.set('q', hubQuery.trim());
    if (hubBrand) params.set('brandId', hubBrand);
    const res = await api<{ products: Product[] }>(`/api/hub/products?${params.toString()}`);
    if (res.ok) setHubResults(res.data.products);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId]);

  useEffect(() => {
    if (activeTab === 'hub') void loadHub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, hubBrand]);

  if (!data) {
    return (
      <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6 text-xs text-[#55627A]">
        Đang tải không gian quản lý gian hàng...
      </div>
    );
  }

  const linkedHubIds = new Set(data.items.filter((i) => i.sourceType === 'ECOSYSTEM').map((i) => i.productId));

  const linkProducts = async (ids: string[]) => {
    if (ids.length === 0) return;
    const res = await api(`/api/shops/${data.shop.id}/products/link`, {
      method: 'POST',
      body: JSON.stringify({ productIds: ids }),
    });
    if (res.ok) {
      notify(`Đã liên kết ${ids.length} sản phẩm từ Product Hub (không nhân bản dữ liệu gốc).`, 'success');
      setBulkPicked([]);
      await load();
    } else {
      notify('Không liên kết được sản phẩm.', 'error');
    }
  };

  const toggleProp = async (item: ResolvedStorefrontItem, patch: Record<string, unknown>) => {
    const res = await api(`/api/shops/${data.shop.id}/products/${item.storeProductId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) await load();
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= data.items.length) return;
    const ids = data.items.map((i) => i.storeProductId);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    const res = await api(`/api/shops/${data.shop.id}/products/reorder`, {
      method: 'POST',
      body: JSON.stringify({ orderedStoreProductIds: ids }),
    });
    if (res.ok) await load();
  };

  const createCustomProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<{ message?: string }>(`/api/shops/${data.shop.id}/custom-products`, {
      method: 'POST',
      body: JSON.stringify(cp),
    });
    if (res.ok) {
      notify('Đã thêm sản phẩm riêng (cô lập trong gian hàng này, không đưa vào Hub chung).', 'success');
      setCp({
        ...cp,
        nameVi: '',
        brandName: '',
        internalSku: '',
        barcode: '',
        descriptionVi: '',
        supplierSource: '',
        legalNote: '',
      });
      setActiveTab('selected');
      await load();
    } else {
      notify(res.data.message || 'Lỗi tạo sản phẩm riêng.', 'error');
    }
  };

  const applyTemplate = async (addRecommended: boolean) => {
    const res = await api(`/api/shops/${data.shop.id}/apply-template`, {
      method: 'POST',
      body: JSON.stringify({ templateId: templateChoice, addRecommended }),
    });
    if (res.ok) {
      notify('Đã đổi mẫu gian hàng (bảo toàn toàn bộ sản phẩm riêng & cấu hình đã lưu).', 'success');
      await load();
    }
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[#E4E8F0] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E8F0] pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#168744]">
            Quản lý gian hàng Tạp hóa 0đ · {data.shop.status}
          </p>
          <h3 className="text-lg font-extrabold text-[#0A1D4F]">{data.shop.name}</h3>
          <p className="text-xs text-[#55627A]">
            Cơ cấu hiện tại: <strong>{data.mixSummary.ecosystemCount}</strong> Hệ sinh thái ({data.mixSummary.ecosystemPct}%) ·{' '}
            <strong>{data.mixSummary.customCount}</strong> Sản phẩm riêng ({data.mixSummary.customPct}%) — gợi ý 80/20 không bắt buộc.
          </p>
        </div>
        <Link
          to={`/s/${data.shop.slug}`}
          className="inline-flex min-h-[38px] items-center rounded-xl border border-[#D4DBE7] px-3.5 text-xs font-semibold text-[#0A1D4F]"
        >
          Xem gian hàng →
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { k: 'selected', label: `Sản phẩm đang bày (${data.items.length})` },
          { k: 'hub', label: 'Chọn từ Product Hub' },
          { k: 'custom', label: 'Thêm sản phẩm riêng' },
          { k: 'policies', label: 'Mẫu & Chính sách' },
        ].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setActiveTab(t.k as typeof activeTab)}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition ${
              activeTab === t.k ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A] hover:text-[#0A1D4F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Selected Storefront Products */}
      {activeTab === 'selected' && (
        <div className="space-y-2">
          {data.items.map((item, idx) => (
            <div
              key={item.storeProductId}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-xs ${
                item.visible ? 'border-[#E4E8F0] bg-white' : 'border-dashed border-[#D4DBE7] bg-[#F7F8FA] opacity-75'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      item.sourceType === 'ECOSYSTEM'
                        ? 'bg-[#174A91]/10 text-[#174A91]'
                        : 'bg-[#D6A532]/20 text-[#6B500F]'
                    }`}
                  >
                    {item.sourceType === 'ECOSYSTEM' ? 'HUB NEXA' : 'SẢN PHẨM RIÊNG'}
                  </span>
                  <span className="truncate font-bold text-[#0A1D4F]">{item.nameVi}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#55627A]">
                  {item.brandName} · {item.variants.length} biến thể ·{' '}
                  {formatVnd(item.variants[0]?.storeDisplayPriceVnd || 0, locale)}
                  {item.sourcePriceChangedAlert ? ' · ⚠️ Nguồn đã cập nhật' : ''}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => void moveOrder(idx, -1)} aria-label="Lên" className="rounded-lg border border-[#D4DBE7] p-1.5 text-[#55627A] hover:text-[#0A1D4F]">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => void moveOrder(idx, 1)} aria-label="Xuống" className="rounded-lg border border-[#D4DBE7] p-1.5 text-[#55627A] hover:text-[#0A1D4F]">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleProp(item, { isFeatured: !item.isFeatured })}
                  aria-label="Nổi bật"
                  className={`rounded-lg border p-1.5 ${item.isFeatured ? 'border-[#D6A532] bg-[#D6A532]/15 text-[#92400E]' : 'border-[#D4DBE7] text-[#55627A]'}`}
                >
                  <Star className="h-3.5 w-3.5" fill={item.isFeatured ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={() => void toggleProp(item, { visible: !item.visible })}
                  aria-label="Ẩn/Hiện"
                  className="rounded-lg border border-[#D4DBE7] p-1.5 text-[#55627A] hover:text-[#0A1D4F]"
                >
                  {item.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Browse Ecosystem Product Hub */}
      {activeTab === 'hub' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={hubQuery}
              onChange={(e) => setHubQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void loadHub()}
              placeholder="Tìm tên, SKU, mã nguồn, barcode..."
              className="min-h-[38px] flex-1 rounded-xl border border-[#D4DBE7] px-3 text-xs"
            />
            <select
              value={hubBrand}
              onChange={(e) => setHubBrand(e.target.value)}
              className="min-h-[38px] rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs"
            >
              <option value="">Tất cả 4 thương hiệu</option>
              <option value="br-roar">ROAR Coffee</option>
              <option value="br-onlin">ONLIN (gồm KITTDY/YURI)</option>
              <option value="br-pure">PURE Oils</option>
              <option value="br-dnf">Dalat Natural Food</option>
            </select>
            <button type="button" onClick={() => void loadHub()} className="min-h-[38px] rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white">
              Lọc
            </button>
          </div>
          {bulkPicked.length > 0 && (
            <div className="flex items-center justify-between rounded-xl bg-[#174A91]/8 px-3 py-2 text-xs">
              <span>Đã chọn {bulkPicked.length} sản phẩm để liên kết hàng loạt</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => setBulkPicked([])} className="font-semibold text-[#55627A]">Bỏ chọn</button>
                <button type="button" onClick={() => void linkProducts(bulkPicked)} className="rounded-lg bg-[#168744] px-3 py-1 font-semibold text-white">
                  Liên kết ngay
                </button>
              </div>
            </div>
          )}
          <div className="max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
            {hubResults.slice(0, 60).map((p) => {
              const linked = linkedHubIds.has(p.id);
              const picked = bulkPicked.includes(p.id);
              return (
                <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#E4E8F0] p-2.5 text-xs">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={picked}
                      onChange={(e) =>
                        setBulkPicked((prev) =>
                          e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id),
                        )
                      }
                      className="h-4 w-4 accent-[#0A1D4F]"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0A1D4F]">{p.nameVi}</p>
                      <p className="truncate text-[10px] text-[#55627A]">
                        {p.productLineName || p.subCategory} · {p.skus.length} SKU · từ {formatVnd(p.skus[0]?.priceVnd || 0, locale)}
                      </p>
                    </div>
                  </label>
                  {linked ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#168744]/10 px-2 py-1 text-[10px] font-bold text-[#168744]">
                      <Check className="h-3 w-3" /> Đã liên kết
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void linkProducts([p.id])}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#0A1D4F] px-2.5 py-1 text-[10px] font-semibold text-[#0A1D4F]"
                    >
                      <Plus className="h-3 w-3" /> Thêm
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Store-Only Product Form */}
      {activeTab === 'custom' && (
        <form onSubmit={createCustomProduct} className="space-y-3 text-xs">
          <p className="rounded-xl border border-[#D6A532]/35 bg-[#D6A532]/10 p-3 text-[#6B500F]">
            Sản phẩm riêng <strong>chỉ thuộc gian hàng này</strong>, không tự đưa vào Ecosystem Product Hub. Muốn cung ứng cho toàn mạng lưới NEXA cần đăng ký nhà cung cấp và phê duyệt riêng.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input required placeholder="Tên sản phẩm *" value={cp.nameVi} onChange={(e) => setCp({ ...cp, nameVi: e.target.value })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input required placeholder="Thương hiệu *" value={cp.brandName} onChange={(e) => setCp({ ...cp, brandName: e.target.value })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input required placeholder="SKU nội bộ gian hàng *" value={cp.internalSku} onChange={(e) => setCp({ ...cp, internalSku: e.target.value })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input placeholder="Mã vạch (nếu có)" value={cp.barcode} onChange={(e) => setCp({ ...cp, barcode: e.target.value })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input required placeholder="Đơn vị tính (vd: Gói 250g)" value={cp.unitLabel} onChange={(e) => setCp({ ...cp, unitLabel: e.target.value })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input required type="number" min={1000} placeholder="Giá bán VND *" value={cp.priceVnd} onChange={(e) => setCp({ ...cp, priceVnd: Number(e.target.value) })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input required type="number" min={0} placeholder="Tồn kho riêng *" value={cp.stockQty} onChange={(e) => setCp({ ...cp, stockQty: Number(e.target.value) })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            <input required placeholder="Nguồn cung cấp *" value={cp.supplierSource} onChange={(e) => setCp({ ...cp, supplierSource: e.target.value })} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
          </div>
          <input required placeholder="Phương thức giao hàng *" value={cp.deliveryMethod} onChange={(e) => setCp({ ...cp, deliveryMethod: e.target.value })} className="min-h-[38px] w-full rounded-lg border border-[#D4DBE7] px-3" />
          <textarea rows={2} placeholder="Mô tả & thông tin pháp lý cần thiết..." value={cp.descriptionVi} onChange={(e) => setCp({ ...cp, descriptionVi: e.target.value })} className="w-full rounded-lg border border-[#D4DBE7] p-2.5" />
          <button type="submit" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0A1D4F] px-5 font-semibold text-white">
            <PackagePlus className="h-4 w-4" /> Lưu sản phẩm riêng
          </button>
        </form>
      )}

      {/* Template Switcher & Locked Business Policies */}
      {activeTab === 'policies' && (
        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
            <p className="font-bold text-[#0A1D4F]">Đổi mẫu gian hàng (không ghi đè sản phẩm riêng đã lưu)</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <select
                value={templateChoice}
                onChange={(e) => setTemplateChoice(e.target.value as StoreTemplateId)}
                className="min-h-[38px] flex-1 rounded-lg border border-[#D4DBE7] bg-white px-3"
              >
                {STORE_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.nameVi}</option>
                ))}
              </select>
              <button type="button" onClick={() => void applyTemplate(false)} className="min-h-[38px] rounded-lg border border-[#0A1D4F] bg-white px-3 font-semibold text-[#0A1D4F]">
                Chỉ đổi bố cục
              </button>
              <button type="button" onClick={() => void applyTemplate(true)} className="min-h-[38px] rounded-lg bg-[#0A1D4F] px-3 font-semibold text-white">
                Đổi & bổ sung gợi ý
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {data.policies.map((pol) => (
              <div key={pol.code} className="rounded-xl border border-[#E4E8F0] bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 font-bold text-[#0A1D4F]">
                    <Lock className="h-3.5 w-3.5 text-[#ED2532]" /> {pol.titleVi}
                  </p>
                  <span className="rounded bg-[#ED2532]/10 px-2 py-0.5 text-[10px] font-bold text-[#ED2532]">
                    {pol.status}
                  </span>
                </div>
                <p className="mt-1 text-[#55627A]">{pol.noteVi}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
