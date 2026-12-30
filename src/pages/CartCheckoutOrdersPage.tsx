import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { CartQuote, Order } from '../shared/types.ts';
import { ProductVisual } from '../components/ProductVisual.tsx';

export const CartPage: React.FC = () => {
  const { bootstrap, cart, updateCartQty, removeFromCart, locale, api, activeShopSlug, user } = useNexa();
  const { navigate } = useRouter();
  const [voucher, setVoucher] = useState('');
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const loadQuote = async (code?: string) => {
    if (cart.length === 0) {
      setQuote(null);
      setQuoteError(null);
      return;
    }
    setLoading(true);
    setQuoteError(null);
    try {
      const res = await api<CartQuote & { message?: string }>('/api/cart/quote', {
        method: 'POST',
        body: JSON.stringify({ items: cart, voucherCode: code ?? voucher }),
      });
      if (res.ok) setQuote(res.data);
      else setQuoteError(res.data.message || 'Không tính được báo giá từ máy chủ. Vui lòng thử lại.');
    } catch {
      setQuoteError('Lỗi kết nối khi kiểm tra giỏ hàng.');
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]);

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0A1D4F]">Giỏ hàng đang trống</h1>
        <p className="mt-2 text-sm text-[#55627A]">Bạn có thể thêm sản phẩm thiết yếu hoặc dùng Smart Basket để lên giỏ nhanh.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/market" className="min-h-[44px] inline-flex items-center rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white">
            Xem cửa hàng
          </Link>
          <Link to="/smart-basket" className="min-h-[44px] inline-flex items-center rounded-xl border border-[#D4DBE7] px-5 text-sm font-semibold text-[#0A1D4F]">
            Smart Basket
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0A1D4F]">Giỏ hàng (Xác minh phía máy chủ)</h1>
      {activeShopSlug && (
        <p className="mt-1 text-xs text-[#168744]">
          Đơn hàng gắn nguồn gian hàng mẫu: <span className="font-semibold">{activeShopSlug}</span> (tự nguyện, có thể bỏ)
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="divide-y divide-[#E4E8F0] rounded-2xl border border-[#E4E8F0] bg-white lg:col-span-7">
          {quoteError && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#ED2532]/5 p-4 text-xs text-[#ED2532]" role="alert">
              <span>{quoteError}</span>
              <button type="button" onClick={() => void loadQuote()} className="font-bold underline">Thử lại</button>
            </div>
          )}
          {(quote?.lines || []).map((line) => {
            const prod = bootstrap?.products.find((p) => p.id === line.productId);
            return (
              <div key={line.skuId} className="flex items-start justify-between gap-3 p-4 sm:gap-4 sm:p-5">
                {prod && (
                  <Link to={`/products/${line.productId}`} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E4E8F0]">
                    <ProductVisual product={prod} className="h-full w-full" compact />
                  </Link>
                )}
                <div className="min-w-0 flex-1">
                  <Link to={`/products/${line.productId}`} className="text-sm font-bold text-[#0A1D4F] hover:text-[#174A91]">
                    {line.productNameVi}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#55627A] tabular-nums">
                    {line.skuLabel} · {formatVnd(line.unitPriceVnd, locale)} ({line.unitPricePerStdLabel})
                  </p>
                  {!line.inStock && (
                    <p className="mt-1 text-xs font-semibold text-[#ED2532]">
                      Chỉ còn {line.availableStock} khả dụng
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-2.5">
                    <div className="inline-flex items-center rounded-xl border border-[#D4DBE7] bg-white">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        onClick={() => updateCartQty(line.skuId, line.quantity - 1)}
                        className="h-10 w-10 text-base font-semibold active:scale-95"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-bold tabular-nums">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label="Tăng số lượng"
                        onClick={() => updateCartQty(line.skuId, line.quantity + 1)}
                        className="h-10 w-10 text-base font-semibold active:scale-95"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(line.skuId)}
                      aria-label="Xóa sản phẩm"
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-[#55627A] hover:bg-[#F0F3F8] hover:text-[#ED2532]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="shrink-0 text-sm font-bold text-[#0A1D4F] tabular-nums">
                  {formatVnd(line.lineTotalVnd, locale)}
                </p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
            <h2 className="text-base font-bold text-[#0A1D4F]">Tóm tắt đơn hàng DEMO</h2>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={voucher}
                onChange={(e) => setVoucher(e.target.value)}
                placeholder="Mã mẫu: NEXADEMO20K"
                className="min-h-[42px] flex-1 rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => void loadQuote(voucher)}
                className="min-h-[42px] rounded-xl border border-[#0A1D4F] bg-white px-4 text-xs font-semibold text-[#0A1D4F] whitespace-nowrap"
              >
                Áp dụng
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-[#55627A]">Thử mã: NEXADEMO20K (đơn ≥ 250k) hoặc GIADINH40K (đơn ≥ 450k)</p>

            {quote?.warnings && quote.warnings.length > 0 && (
              <div className="mt-3 space-y-1 rounded-xl border border-[#ED2532]/25 bg-[#ED2532]/5 p-3 text-xs text-[#ED2532]">
                {quote.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-[#E4E8F0] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#55627A]">Tạm tính</dt>
                <dd className="font-semibold tabular-nums">{formatVnd(quote?.subtotalVnd || 0, locale)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#55627A]">Giảm giá voucher DEMO</dt>
                <dd className="font-semibold text-[#168744] tabular-nums">
                  −{formatVnd(quote?.voucherDiscountVnd || 0, locale)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#55627A]">Phí giao hàng dự kiến</dt>
                <dd className="font-semibold tabular-nums">
                  {quote?.shippingFeeVnd === 0 ? 'Miễn phí' : formatVnd(quote?.shippingFeeVnd || 0, locale)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E8F0] pt-3 text-base font-extrabold text-[#0A1D4F]">
                <dt>Tổng cộng (mô phỏng)</dt>
                <dd className="tabular-nums">{loading ? '...' : formatVnd(quote?.totalVnd || 0, locale)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate(`/checkout${voucher ? `?voucher=${encodeURIComponent(voucher)}` : ''}`)}
              className="mt-5 min-h-[48px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white transition hover:bg-[#174A91]"
            >
              {user ? 'Tiếp tục xác nhận đơn DEMO' : 'Đăng nhập / Chọn Persona để đặt thử'}
            </button>
            <p className="mt-2 text-center text-[11px] text-[#55627A]">
              Chưa thu tiền thật. Giá và tồn kho được kiểm tra lại trên máy chủ.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { cart, clearCart, user, api, notify, locale, activeShopSlug, demoLogin, bootstrap } = useNexa();
  const { navigate } = useRouter();
  const voucherParam = new URLSearchParams(window.location.search).get('voucher') || '';

  const [recipient, setRecipient] = useState(user?.name.replace(' (DEMO)', '') || 'Nguyễn Minh An');
  const [phone, setPhone] = useState(user?.phone || '0900 000 101');
  const [street, setStreet] = useState('45 đường mẫu Điện Biên Phủ');
  const [ward, setWard] = useState('Phường 15');
  const [district, setDistrict] = useState(user?.district || 'Bình Thạnh');
  const [city, setCity] = useState(user?.city || 'TP.HCM');
  const [submitting, setSubmitting] = useState(false);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn persona DEMO trước.', 'info');
      return;
    }
    setSubmitting(true);
    const res = await api<{ order?: Order; message?: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        items: cart,
        voucherCode: voucherParam || undefined,
        shopSlug: activeShopSlug || undefined,
        shippingAddress: { recipient, phone, street, ward, district, city },
      }),
    });
    setSubmitting(false);
    if (!res.ok || !res.data.order) {
      notify(res.data.message || 'Không tạo được đơn DEMO.', 'error');
      return;
    }
    clearCart();
    notify(`Đã tạo đơn mẫu ${res.data.order.orderCode}`, 'success');
    navigate(`/orders/${res.data.order.id}`);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="text-2xl font-bold text-[#0A1D4F]">Chọn tài khoản DEMO để đặt thử</h1>
        <p className="mt-2 text-sm text-[#55627A]">
          Bản preview không thu tiền thật. Bạn có thể chọn nhanh persona Khách hàng A hoặc đăng nhập thật tại trang Cá nhân.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {bootstrap?.demoPersonas.slice(0, 2).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => void demoLogin(p.id)}
              className="min-h-[44px] rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white"
            >
              Dùng thử: {p.name}
            </button>
          ))}
          <Link to="/account" className="min-h-[44px] inline-flex items-center rounded-xl border border-[#D4DBE7] px-5 text-sm font-semibold text-[#0A1D4F]">
            Đăng ký / Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0A1D4F]">Xác nhận thông tin giao hàng (DEMO)</h1>
      <form onSubmit={submitOrder} className="mt-6 space-y-4 rounded-2xl border border-[#E4E8F0] bg-white p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Người nhận</label>
            <input required value={recipient} onChange={(e) => setRecipient(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Số điện thoại (giả lập)</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-[#0A1D4F]">Địa chỉ giao hàng (giả lập)</label>
          <input required value={street} onChange={(e) => setStreet(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Phường/Xã</label>
            <input required value={ward} onChange={(e) => setWard(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Quận/Huyện</label>
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#0A1D4F]">Tỉnh/Thành</label>
            <input required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
          </div>
        </div>
        <p className="rounded-xl bg-[#F7F8FA] p-3 text-xs text-[#55627A]">
          Bước tiếp theo sử dụng <strong>Payment Simulator</strong> nội bộ. Tuyệt đối không nhập thẻ ngân hàng hoặc chuyển tiền thật trong bản preview.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="min-h-[48px] flex-1 rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white transition hover:bg-[#174A91] disabled:bg-[#C5CFE0]"
          >
            {submitting ? 'Đang tạo đơn...' : `Tạo đơn mẫu (${cart.length} dòng hàng)`}
          </button>
          <Link to="/cart" className="min-h-[48px] inline-flex items-center rounded-xl border border-[#D4DBE7] px-5 text-sm font-semibold text-[#0A1D4F]">
            Quay lại
          </Link>
        </div>
      </form>
      <p className="mt-3 text-xs text-[#55627A]">Locale: {locale.toUpperCase()} · Server-side price lock active</p>
    </div>
  );
};

export const OrdersPage: React.FC<{ orderId?: string }> = ({ orderId }) => {
  const { user, api, notify, locale, replaceCart } = useNexa();
  const { navigate } = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastPayKey, setLastPayKey] = useState<string | null>(null);

  const fetchOrders = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    if (orderId) {
      const res = await api<{ order: Order }>(`/api/orders/${orderId}`);
      if (res.ok) setSelected(res.data.order);
    } else {
      const res = await api<{ orders: Order[] }>('/api/orders');
      if (res.ok) setOrders(res.data.orders);
    }
    setLoading(false);
  };

  useEffect(() => {
    void fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, orderId]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0A1D4F]">Vui lòng đăng nhập để xem đơn hàng</h1>
        <Link to="/account" className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white">
          Đến trang Cá nhân
        </Link>
      </div>
    );
  }

  const simulatePayment = async (id: string, outcome: 'success' | 'fail', replayKey?: string) => {
    const key = replayKey || `pay-${id}-${Date.now()}`;
    const res = await api<{ order: Order; replayed?: boolean; message?: string }>(`/api/orders/${id}/pay`, {
      method: 'POST',
      body: JSON.stringify({ outcome, idempotencyKey: key }),
    });
    if (res.ok) {
      setSelected(res.data.order);
      setLastPayKey(key);
      notify(res.data.replayed ? 'Đã chặn replay thanh toán trùng (idempotent)!' : `Kết quả mô phỏng: ${outcome}`, 'success');
    } else {
      notify(res.data.message || 'Không thể xử lý.', 'error');
    }
  };

  const cancelOrder = async (id: string) => {
    const res = await api<{ order: Order }>(`/api/orders/${id}/cancel`, { method: 'POST' });
    if (res.ok) {
      setSelected(res.data.order);
      notify('Đã hủy đơn, giải phóng tồn kho & đảo điểm mô phỏng.', 'info');
    }
  };

  if (orderId) {
    if (loading) return <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-[#55627A]">Đang tải đơn hàng...</div>;
    if (!selected) return <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-[#ED2532]">Không tìm thấy hoặc không có quyền xem đơn hàng này.</div>;
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link to="/orders" className="text-sm font-medium text-[#174A91] hover:underline">← Tất cả đơn hàng</Link>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#55627A]">Mã đơn mẫu DEMO</p>
            <h1 className="font-mono-tabular text-2xl font-extrabold text-[#0A1D4F]">{selected.orderCode}</h1>
          </div>
          <span className="text-sm font-bold text-[#174A91]">{selected.status}</span>
        </div>

        {/* Payment Simulator Controls */}
        {selected.paymentStatus !== 'PAID_SIMULATED' && selected.status !== 'CANCELLED' && selected.status !== 'REFUNDED' && (
          <div className="mt-5 rounded-2xl border border-[#174A91]/25 bg-[#174A91]/5 p-5">
            <h2 className="text-sm font-bold text-[#0A1D4F]">Payment Simulator (Không trừ tiền thật)</h2>
            <p className="mt-1 text-xs text-[#55627A]">
              Thử nghiệm luồng thanh toán thành công, thất bại, và kiểm chứng chống lặp (idempotency).
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void simulatePayment(selected.id, 'success')}
                className="min-h-[42px] rounded-xl bg-[#168744] px-4 text-xs font-semibold text-white"
              >
                Mô phỏng Thanh toán thành công
              </button>
              <button
                type="button"
                onClick={() => void simulatePayment(selected.id, 'fail')}
                className="min-h-[42px] rounded-xl border border-[#ED2532] bg-white px-4 text-xs font-semibold text-[#ED2532]"
              >
                Mô phỏng Thất bại
              </button>
            </div>
          </div>
        )}

        {lastPayKey && (
          <button
            type="button"
            onClick={() => void simulatePayment(selected.id, 'success', lastPayKey)}
            className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4DBE7] px-3 text-xs font-medium text-[#0A1D4F]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-[#168744]" /> Test replay cùng idempotency key
          </button>
        )}

        {/* Line Items */}
        <div className="mt-6 divide-y divide-[#E4E8F0] rounded-2xl border border-[#E4E8F0] bg-white">
          {selected.items.map((item) => (
            <div key={item.skuId} className="flex items-center justify-between gap-4 p-4 text-sm">
              <div>
                <p className="font-bold text-[#0A1D4F]">{item.productName}</p>
                <p className="text-xs text-[#55627A] tabular-nums">{item.skuLabel} × {item.quantity}</p>
              </div>
              <p className="font-bold tabular-nums">{formatVnd(item.lineTotalVnd, locale)}</p>
            </div>
          ))}
          <div className="flex items-center justify-between bg-[#F7F8FA] p-4 text-base font-extrabold text-[#0A1D4F]">
            <span>Tổng cộng</span>
            <span className="tabular-nums">{formatVnd(selected.totalVnd, locale)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              replaceCart(selected.items.map((i) => ({ skuId: i.skuId, quantity: i.quantity })));
              notify('Đã nạp lại giỏ hàng để bạn kiểm tra giá/tồn mới nhất.', 'info');
              navigate('/cart');
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-4 w-4" /> Mua lại đơn này
          </button>
          {selected.status !== 'COMPLETED' && selected.status !== 'CANCELLED' && selected.status !== 'REFUNDED' && (
            <button
              type="button"
              onClick={() => void cancelOrder(selected.id)}
              className="min-h-[42px] rounded-xl border border-[#ED2532] px-5 text-xs font-semibold text-[#ED2532]"
            >
              Hủy đơn & Hoàn tiền mô phỏng
            </button>
          )}
        </div>

        {/* Timeline */}
        <div className="mt-8">
          <h2 className="text-sm font-bold text-[#0A1D4F]">Lịch sử trạng thái</h2>
          <div className="mt-3 space-y-3">
            {selected.events.map((ev, i) => (
              <div key={`${ev.at}-${i}`} className="flex items-start justify-between gap-4 border-b border-[#E4E8F0] pb-2.5 text-xs">
                <div>
                  <p className="font-semibold text-[#0A1D4F]">{ev.status}</p>
                  <p className="text-[#55627A]">{ev.note}</p>
                </div>
                <span className="shrink-0 font-mono-tabular text-[#76849C]">{ev.at.slice(0, 16).replace('T', ' ')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0A1D4F]">Đơn hàng của tôi (DEMO)</h1>
      {loading ? (
        <p className="mt-6 text-sm text-[#55627A]">Đang tải...</p>
      ) : orders.length === 0 ? (
        <p className="mt-6 text-sm text-[#55627A]">Chưa có đơn hàng nào.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((ord) => (
            <div key={ord.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E8F0] bg-white p-5">
              <div>
                <p className="font-mono-tabular text-sm font-bold text-[#0A1D4F]">{ord.orderCode}</p>
                <p className="mt-0.5 text-xs text-[#55627A]">
                  {ord.items.length} sản phẩm · {ord.status} · {ord.paymentStatus}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-base font-bold text-[#0A1D4F] tabular-nums">{formatVnd(ord.totalVnd, locale)}</span>
                <Link
                  to={`/orders/${ord.id}`}
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-[#D4DBE7] px-4 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]"
                >
                  Chi tiết
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
