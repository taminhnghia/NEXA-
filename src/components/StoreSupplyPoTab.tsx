import React, { useEffect, useState } from 'react';
import { Box, CheckCircle2, ClipboardList, PackageCheck, Plus, Trash2, Warehouse } from 'lucide-react';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import { ProductVisual } from './ProductVisual.tsx';
import type { Product, PurchaseOrder, StoreInventoryBucket } from '../shared/types.ts';

interface SupplyVariant {
  skuId: string;
  skuCode: string;
  label: string;
  packPerCarton: number;
  cartonWeightKg: number | null;
  referenceRetailPriceVnd: number;
  wholesalePriceVnd: number | null;
  priceStatus: string;
  availability: string;
}

interface SupplyItem {
  productId: string;
  nameVi: string;
  brandId: string;
  productLineName?: string;
  supplierId: string;
  supplierName: string;
  moqNote: string;
  imageUrl?: string;
  glyphType: Product['glyphType'];
  accentColor: string;
  catalogGroup?: Product['catalogGroup'];
  lifecycleStatus?: Product['lifecycleStatus'];
  isDemo: boolean;
  variants: SupplyVariant[];
}

interface PoDraftLine {
  skuId: string;
  skuCode: string;
  productNameVi: string;
  variantLabel: string;
  supplierId: string;
  supplierName: string;
  packPerCarton: number;
  orderUnit: 'unit' | 'carton';
  orderedQty: number;
  referenceRetailPriceVnd: number;
  imageUrl?: string;
  glyphType: Product['glyphType'];
  accentColor: string;
}

interface InventoryView {
  storeOwned: StoreInventoryBucket[];
  nexaHubRef: Array<{
    productId: string;
    variantId: string;
    skuCode: string;
    productNameVi: string;
    imageUrl?: string;
    ownerType: 'NEXA_HUB_REF';
    availability: string;
    isDemo: boolean;
    hubStockDisplay: number | null;
    noteVi: string;
  }>;
  supplierRef: Array<{
    supplierId: string;
    supplierName: string;
    ownerType: 'SUPPLIER_REF';
    verificationStatus: string;
    priceListStatus: string;
    noteVi: string;
  }>;
  separationNote: string;
}

export const StoreSupplyPoTab: React.FC<{ shopId: string; mode: 'supply_po' | 'inventory' }> = ({ shopId, mode }) => {
  const { api, notify, locale } = useNexa();
  const [supplyItems, setSupplyItems] = useState<SupplyItem[]>([]);
  const [brandFilter, setBrandFilter] = useState('');
  const [query, setQuery] = useState('');
  const [poList, setPoList] = useState<PurchaseOrder[]>([]);
  const [poCart, setPoCart] = useState<PoDraftLine[]>([]);
  const [poNote, setPoNote] = useState('');
  const [inventory, setInventory] = useState<InventoryView | null>(null);
  const [receivingPoId, setReceivingPoId] = useState<string | null>(null);
  const [receipts, setReceipts] = useState<Record<string, { receivedQty: number; defectiveQty: number; lotCode: string; expiryDate: string }>>({});
  const [adjustVariant, setAdjustVariant] = useState('');
  const [adjustQty, setAdjustQty] = useState(5);
  const [adjustLot, setAdjustLot] = useState('');
  const [adjustExp, setAdjustExp] = useState('');
  const [adjustReason, setAdjustReason] = useState('Kiểm kê thực tế tại gian hàng');

  const loadSupply = async () => {
    const params = new URLSearchParams();
    if (brandFilter) params.set('brandId', brandFilter);
    if (query.trim()) params.set('q', query.trim());
    const res = await api<{ items: SupplyItem[] }>(`/api/supply/catalog?${params.toString()}`);
    if (res.ok) setSupplyItems(res.data.items);
  };

  const loadPos = async () => {
    const res = await api<{ purchaseOrders: PurchaseOrder[] }>(`/api/shops/${shopId}/purchase-orders`);
    if (res.ok) setPoList(res.data.purchaseOrders);
  };

  const loadInventory = async () => {
    const res = await api<InventoryView>(`/api/shops/${shopId}/inventory`);
    if (res.ok) setInventory(res.data);
  };

  useEffect(() => {
    if (mode === 'supply_po') {
      void loadSupply();
      void loadPos();
    } else {
      void loadInventory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId, mode, brandFilter]);

  const addToPoCart = (item: SupplyItem, v: SupplyVariant, orderUnit: 'unit' | 'carton') => {
    setPoCart((prev) => {
      if (prev.length > 0 && prev[0].supplierId !== item.supplierId) {
        notify('Mỗi đơn nhập PO chỉ thuộc 1 nhà cung cấp. Vui lòng hoàn tất hoặc xóa giỏ PO hiện tại trước.', 'error');
        return prev;
      }
      const existing = prev.find((l) => l.skuId === v.skuId && l.orderUnit === orderUnit);
      if (existing) {
        return prev.map((l) =>
          l.skuId === v.skuId && l.orderUnit === orderUnit ? { ...l, orderedQty: l.orderedQty + 1 } : l,
        );
      }
      return [
        ...prev,
        {
          skuId: v.skuId,
          skuCode: v.skuCode,
          productNameVi: item.nameVi,
          variantLabel: v.label,
          supplierId: item.supplierId,
          supplierName: item.supplierName,
          packPerCarton: v.packPerCarton,
          orderUnit,
          orderedQty: 1,
          referenceRetailPriceVnd: v.referenceRetailPriceVnd,
          imageUrl: item.imageUrl,
          glyphType: item.glyphType,
          accentColor: item.accentColor,
        },
      ];
    });
  };

  const submitPoDraft = async (status: 'DRAFT_PO' | 'QUOTE_REQUESTED') => {
    if (poCart.length === 0) return;
    const res = await api<{ message?: string }>(`/api/shops/${shopId}/purchase-orders`, {
      method: 'POST',
      body: JSON.stringify({
        supplierId: poCart[0].supplierId,
        status,
        note: poNote,
        items: poCart.map((l) => ({ skuId: l.skuId, orderUnit: l.orderUnit, orderedQty: l.orderedQty })),
      }),
    });
    if (res.ok) {
      notify(
        status === 'QUOTE_REQUESTED'
          ? 'Đã tạo yêu cầu báo giá nhập hàng nháp (chưa gửi tới NCC thật).'
          : 'Đã lưu đơn nhập hàng nháp PO (tách biệt khỏi đơn bán lẻ).',
        'success',
      );
      setPoCart([]);
      setPoNote('');
      await loadPos();
    } else {
      notify(res.data.message || 'Không tạo được đơn nhập PO.', 'error');
    }
  };

  const transitionPo = async (poId: string, status: 'QUOTE_REQUESTED' | 'CONFIRMED_DRAFT' | 'CANCELLED') => {
    const res = await api(`/api/shops/${shopId}/purchase-orders/${poId}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Đã cập nhật trạng thái PO: ${status}.`, 'success');
      await loadPos();
    }
  };

  const openReceive = (po: PurchaseOrder) => {
    const initial: typeof receipts = {};
    for (const l of po.lines) {
      initial[l.id] = {
        receivedQty: l.receivedQty || l.totalUnits,
        defectiveQty: l.defectiveQty || 0,
        lotCode: '',
        expiryDate: '',
      };
    }
    setReceipts(initial);
    setReceivingPoId(po.id);
  };

  const confirmReceive = async (po: PurchaseOrder) => {
    const payload = po.lines.map((l) => ({
      lineId: l.id,
      receivedQty: receipts[l.id]?.receivedQty ?? 0,
      defectiveQty: receipts[l.id]?.defectiveQty ?? 0,
      lotCode: receipts[l.id]?.lotCode || undefined,
      expiryDate: receipts[l.id]?.expiryDate || undefined,
    }));
    const res = await api(`/api/shops/${shopId}/purchase-orders/${po.id}/receive`, {
      method: 'POST',
      body: JSON.stringify({ receipts: payload }),
    });
    if (res.ok) {
      notify('Đã đối soát nhận hàng & cập nhật tồn kho riêng gian hàng (STORE_OWNED).', 'success');
      setReceivingPoId(null);
      await loadPos();
    } else {
      notify('Đối soát nhận hàng thất bại.', 'error');
    }
  };

  const submitAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustVariant.trim()) return;
    const res = await api<{ message?: string }>(`/api/shops/${shopId}/inventory/adjust`, {
      method: 'POST',
      body: JSON.stringify({
        variantId: adjustVariant.trim(),
        qtyDelta: adjustQty,
        lotCode: adjustLot || undefined,
        expiryDate: adjustExp || undefined,
        reason: adjustReason,
      }),
    });
    if (res.ok) {
      notify('Đã cập nhật tồn kho riêng gian hàng (STORE_OWNED).', 'success');
      setAdjustVariant('');
      setAdjustLot('');
      setAdjustExp('');
      await loadInventory();
    } else {
      notify(res.data.message || 'Không điều chỉnh được tồn kho.', 'error');
    }
  };

  if (mode === 'inventory') {
    return (
      <div className="space-y-4 text-xs">
        <div className="rounded-xl border border-[#174A91]/25 bg-[#174A91]/5 p-3 text-[#0A1D4F]">
          <p className="font-bold">Tách bạch 3 nhóm sở hữu tồn kho</p>
          <p className="mt-0.5 text-[11px] text-[#55627A]">
            {inventory?.separationNote || 'Tồn kho gian hàng sở hữu, tham chiếu NEXA Hub và tham chiếu NCC luôn tách riêng, KHÔNG cộng dồn.'}
          </p>
        </div>

        {/* STORE_OWNED */}
        <div className="space-y-2 rounded-xl border border-[#E4E8F0] p-3.5">
          <div className="flex items-center gap-1.5 font-bold text-[#0A1D4F]">
            <Warehouse className="h-4 w-4 text-[#168744]" />
            <span>Tồn kho gian hàng sở hữu (STORE_OWNED · {inventory?.storeOwned.length || 0} SKU)</span>
          </div>
          {!inventory || inventory.storeOwned.length === 0 ? (
            <p className="text-[11px] text-[#55627A]">Chưa có tồn kho riêng. Hãy đối soát một đơn nhập PO hoặc nhập kiểm kê bên dưới.</p>
          ) : (
            <div className="space-y-2">
              {inventory.storeOwned.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E4E8F0] p-2.5">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E4E8F0]">
                    <ProductVisual
                      product={{
                        nameVi: b.productNameVi,
                        imageUrl: b.imageUrl,
                        brandId: b.productId.startsWith('roar-')
                          ? 'br-roar'
                          : b.productId.startsWith('onlin-')
                            ? 'br-onlin'
                            : b.productId.startsWith('pure-')
                              ? 'br-pure'
                              : b.productId.startsWith('dnf-')
                                ? 'br-dnf'
                                : 'demo-seed',
                        glyphType: 'combo',
                        accentColor: '#174A91',
                        isDemo: false,
                      }}
                      className="h-full w-full"
                      compact
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#0A1D4F]">{b.productNameVi}</p>
                    <p className="text-[10px] text-[#55627A]">
                      {b.skuCode} · Lô: {b.lotCode || 'Chưa nhập'} · HSD: {b.expiryDate || 'Chưa nhập'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-semibold tabular-nums">
                    <span className="rounded bg-[#168744]/10 px-2 py-0.5 text-[#168744]">Đạt: {b.storeOnHandQty}</span>
                    {b.defectiveQty > 0 && <span className="rounded bg-[#ED2532]/10 px-2 py-0.5 text-[#ED2532]">Lỗi: {b.defectiveQty}</span>}
                    {b.expiredQty > 0 && <span className="rounded bg-[#D6A532]/20 px-2 py-0.5 text-[#6B500F]">Hết hạn: {b.expiredQty}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={submitAdjust} className="mt-3 grid grid-cols-1 gap-2 border-t border-[#E4E8F0] pt-3 sm:grid-cols-5">
            <input
              required
              placeholder="SKU / Variant ID *"
              value={adjustVariant}
              onChange={(e) => setAdjustVariant(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[#D4DBE7] px-2.5 sm:col-span-2"
            />
            <input
              required
              type="number"
              value={adjustQty}
              onChange={(e) => setAdjustQty(Number(e.target.value))}
              placeholder="SL +/-"
              className="min-h-[36px] rounded-lg border border-[#D4DBE7] px-2.5"
            />
            <input
              placeholder="Mã lô (tùy chọn)"
              value={adjustLot}
              onChange={(e) => setAdjustLot(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[#D4DBE7] px-2.5"
            />
            <input
              placeholder="HSD (vd: 2027-06)"
              value={adjustExp}
              onChange={(e) => setAdjustExp(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[#D4DBE7] px-2.5"
            />
            <input
              required
              placeholder="Lý do điều chỉnh *"
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[#D4DBE7] px-2.5 sm:col-span-4"
            />
            <button type="submit" className="min-h-[36px] rounded-lg bg-[#0A1D4F] px-3 font-semibold text-white">
              Điều chỉnh
            </button>
          </form>
        </div>

        {/* NEXA_HUB_REF & SUPPLIER_REF */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#E4E8F0] p-3.5">
            <p className="font-bold text-[#0A1D4F]">Tham chiếu NEXA Hub (không thuộc gian hàng)</p>
            <div className="mt-2 max-h-[220px] space-y-1.5 overflow-y-auto pr-1">
              {(inventory?.nexaHubRef || []).slice(0, 20).map((r) => (
                <div key={`${r.variantId}`} className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F8FA] p-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0A1D4F]">{r.productNameVi}</p>
                    <p className="text-[10px] text-[#55627A]">{r.skuCode}</p>
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold text-[#174A91]">
                    {r.hubStockDisplay !== null ? `DEMO: ${r.hubStockDisplay}` : 'Chờ xác nhận kho thật'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E4E8F0] p-3.5">
            <p className="font-bold text-[#0A1D4F]">Tham chiếu Nhà cung cấp (SUPPLIER_REF)</p>
            <div className="mt-2 max-h-[220px] space-y-1.5 overflow-y-auto pr-1">
              {(inventory?.supplierRef || []).map((s) => (
                <div key={s.supplierId} className="rounded-lg bg-[#F7F8FA] p-2">
                  <p className="font-semibold text-[#0A1D4F]">{s.supplierName}</p>
                  <p className="text-[10px] text-[#55627A]">{s.noteVi} · Bảng giá: {s.priceListStatus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-xl border border-[#D6A532]/40 bg-[#D6A532]/10 p-3 text-[#6B500F]">
        <strong>Cổng an toàn PO:</strong> Giá bán lẻ chỉ để tham khảo. Giá sỉ/chiết khấu để trống chờ bảng giá NCC chính thức được Owner duyệt. Đơn nhập PO luôn giữ trạng thái <code>sentToRealSupplier = false</code> và tách biệt hoàn toàn khỏi đơn bán lẻ.
      </div>

      {/* PO Cart */}
      {poCart.length > 0 && (
        <div className="space-y-2.5 rounded-xl border-2 border-[#0A1D4F]/20 bg-[#F7F8FA] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-bold text-[#0A1D4F]">
              <ClipboardList className="h-4 w-4" /> Giỏ đơn nhập PO nháp · {poCart[0].supplierName}
            </p>
            <button type="button" onClick={() => setPoCart([])} className="text-[11px] font-semibold text-[#ED2532]">
              Xóa giỏ PO
            </button>
          </div>
          {poCart.map((l) => (
            <div key={`${l.skuId}-${l.orderUnit}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[#0A1D4F]">{l.productNameVi}</p>
                <p className="text-[10px] text-[#55627A]">
                  {l.skuCode} · {l.orderedQty} {l.orderUnit === 'carton' ? `thùng (×${l.packPerCarton} đv)` : 'đơn vị'} · Giá sỉ: chờ báo giá
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPoCart((prev) => prev.filter((x) => !(x.skuId === l.skuId && x.orderUnit === l.orderUnit)))}
                className="rounded border border-[#E4E8F0] p-1 text-[#55627A] hover:text-[#ED2532]"
                aria-label="Bỏ dòng"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <input
            placeholder="Ghi chú yêu cầu báo giá / giao nhận..."
            value={poNote}
            onChange={(e) => setPoNote(e.target.value)}
            className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-3"
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void submitPoDraft('DRAFT_PO')} className="min-h-[38px] rounded-lg border border-[#0A1D4F] bg-white px-3.5 font-semibold text-[#0A1D4F]">
              Lưu bản nháp PO
            </button>
            <button type="button" onClick={() => void submitPoDraft('QUOTE_REQUESTED')} className="min-h-[38px] rounded-lg bg-[#0A1D4F] px-3.5 font-semibold text-white">
              Tạo yêu cầu báo giá (Nháp)
            </button>
          </div>
        </div>
      )}

      {/* Existing POs */}
      {poList.length > 0 && (
        <div className="space-y-2">
          <p className="font-bold text-[#0A1D4F]">Danh sách Đơn nhập PO của gian hàng ({poList.length})</p>
          {poList.map((po) => (
            <div key={po.id} className="rounded-xl border border-[#E4E8F0] bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tabular font-bold text-[#0A1D4F]">{po.poCode}</span>
                  <span className="ml-2 text-[11px] text-[#55627A]">{po.supplierName} · {po.lines.length} dòng</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-[#174A91]/10 px-2 py-0.5 text-[10px] font-bold text-[#174A91]">{po.status}</span>
                  <span className="rounded bg-[#F0F3F8] px-2 py-0.5 text-[10px] font-semibold text-[#55627A]">Chưa gửi NCC thật</span>
                </div>
              </div>
              <p className="mt-1 text-[11px] text-[#55627A]">
                Tổng tham khảo bán lẻ: {formatVnd(po.totalReferenceValueVnd, locale)} · Giá sỉ xác nhận: <strong>Chờ NCC báo giá</strong>
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {po.status === 'DRAFT_PO' && (
                  <button type="button" onClick={() => void transitionPo(po.id, 'QUOTE_REQUESTED')} className="rounded-lg border border-[#D4DBE7] px-2.5 py-1 font-semibold text-[#0A1D4F]">
                    Chuyển yêu cầu báo giá
                  </button>
                )}
                {(po.status === 'DRAFT_PO' || po.status === 'QUOTE_REQUESTED') && (
                  <button type="button" onClick={() => void transitionPo(po.id, 'CONFIRMED_DRAFT')} className="rounded-lg border border-[#174A91] px-2.5 py-1 font-semibold text-[#174A91]">
                    Xác nhận nháp
                  </button>
                )}
                {po.status !== 'CANCELLED' && po.status !== 'RECEIVED_RECONCILED' && (
                  <button type="button" onClick={() => openReceive(po)} className="inline-flex items-center gap-1 rounded-lg bg-[#168744] px-2.5 py-1 font-semibold text-white">
                    <PackageCheck className="h-3.5 w-3.5" /> Đối soát nhận hàng
                  </button>
                )}
              </div>

              {receivingPoId === po.id && (
                <div className="mt-3 space-y-2 rounded-lg border border-[#168744]/30 bg-[#168744]/5 p-2.5">
                  {po.lines.map((l) => (
                    <div key={l.id} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      <div className="col-span-2 flex items-center text-[11px] font-semibold text-[#0A1D4F]">
                        {l.skuCode} (đặt {l.totalUnits} đv)
                      </div>
                      <input
                        type="number"
                        min={0}
                        max={l.totalUnits}
                        value={receipts[l.id]?.receivedQty ?? l.totalUnits}
                        onChange={(e) => setReceipts((r) => ({ ...r, [l.id]: { ...r[l.id], receivedQty: Number(e.target.value) } }))}
                        placeholder="Thực nhận"
                        className="min-h-[32px] rounded border border-[#D4DBE7] bg-white px-2"
                      />
                      <input
                        type="number"
                        min={0}
                        value={receipts[l.id]?.defectiveQty ?? 0}
                        onChange={(e) => setReceipts((r) => ({ ...r, [l.id]: { ...r[l.id], defectiveQty: Number(e.target.value) } }))}
                        placeholder="SL lỗi"
                        className="min-h-[32px] rounded border border-[#D4DBE7] bg-white px-2"
                      />
                      <input
                        placeholder="Lô / HSD"
                        value={receipts[l.id]?.lotCode ?? ''}
                        onChange={(e) => setReceipts((r) => ({ ...r, [l.id]: { ...r[l.id], lotCode: e.target.value } }))}
                        className="min-h-[32px] rounded border border-[#D4DBE7] bg-white px-2"
                      />
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => void confirmReceive(po)} className="inline-flex items-center gap-1 rounded-lg bg-[#168744] px-3 py-1.5 font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Lưu đối soát vào kho riêng
                    </button>
                    <button type="button" onClick={() => setReceivingPoId(null)} className="rounded-lg border border-[#D4DBE7] bg-white px-3 py-1.5 font-semibold text-[#55627A]">
                      Đóng
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* NEXA Supply Catalog Browser */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void loadSupply()}
            placeholder="Tìm trong kho nguồn NEXA Supply..."
            className="min-h-[38px] flex-1 rounded-xl border border-[#D4DBE7] px-3"
          />
          <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className="min-h-[38px] rounded-xl border border-[#D4DBE7] bg-white px-3">
            <option value="">Tất cả thương hiệu</option>
            <option value="br-roar">ROAR Coffee</option>
            <option value="br-onlin">ONLIN (gồm KITTDY/YURI)</option>
            <option value="br-pure">PURE Oils</option>
            <option value="br-dnf">Dalat Natural Food</option>
          </select>
          <button type="button" onClick={() => void loadSupply()} className="min-h-[38px] rounded-xl bg-[#0A1D4F] px-4 font-semibold text-white">
            Lọc
          </button>
        </div>

        <div className="max-h-[400px] space-y-2 overflow-y-auto pr-1">
          {supplyItems.slice(0, 40).map((item) => {
            const v = item.variants[0];
            if (!v) return null;
            return (
              <div key={item.productId} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E4E8F0] p-2.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E4E8F0]">
                  <ProductVisual
                    product={{
                      nameVi: item.nameVi,
                      imageUrl: item.imageUrl,
                      brandId: item.brandId,
                      glyphType: item.glyphType,
                      accentColor: item.accentColor,
                      catalogGroup: item.catalogGroup,
                      lifecycleStatus: item.lifecycleStatus,
                      isDemo: item.isDemo,
                    }}
                    className="h-full w-full"
                    compact
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#0A1D4F]">{item.nameVi}</p>
                  <p className="truncate text-[10px] text-[#55627A]">
                    {item.supplierName} · {v.skuCode} · Lẻ tham khảo: {formatVnd(v.referenceRetailPriceVnd, locale)}
                    {v.packPerCarton > 1 ? ` · Thùng ${v.packPerCarton} đv` : ''}
                  </p>
                  <p className="text-[10px] text-[#92400E]">Giá sỉ: Chờ bảng giá chính thức · {item.moqNote}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => addToPoCart(item, v, 'unit')}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#0A1D4F] px-2 py-1 text-[10px] font-semibold text-[#0A1D4F]"
                  >
                    <Plus className="h-3 w-3" /> Lẻ
                  </button>
                  {v.packPerCarton > 1 && (
                    <button
                      type="button"
                      onClick={() => addToPoCart(item, v, 'carton')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0A1D4F] px-2 py-1 text-[10px] font-semibold text-white"
                    >
                      <Box className="h-3 w-3" /> Thùng
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
