import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { CartQuote, Order } from '../shared/types.ts';
import { ProductThumbnail } from '../components/ProductThumbnail.tsx';

function getCartSignature(items: { skuId: string; quantity: number }[], voucherCode: string): string {
  const normalized = [...items]
    .sort((a, b) => a.skuId.localeCompare(b.skuId))
    .map((i) => `${i.skuId}:${i.quantity}`)
    .join('|');
  return `${normalized}::${voucherCode.trim().toUpperCase()}`;
}

export const CartPage: React.FC = () => {
  const { bootstrap, cart, updateCartQty, removeFromCart, locale, api, activeShopSlug, user } = useNexa();
  const { navigate } = useRouter();
  const [voucher, setVoucher] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState('');
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [quotedSig, setQuotedSig] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const quoteReqRef = useRef(0);

  const currentSig = useMemo(() => getCartSignature(cart, appliedVoucher), [cart, appliedVoucher]);
  const quoteIsStale = quote !== null && quotedSig !== currentSig;
  const hasOutOfStock = Boolean(quote && !quoteIsStale && quote.lines.some((l) => !l.inStock));

  const skuLookup = useMemo(() => {
    const map = new Map<
      string,
      {
        productId: string;
        productNameVi: string;
        skuLabel: string;
        unitPriceVnd: number;
      }
    >();
    for (const p of bootstrap?.products || []) {
      for (const s of p.skus) {
        map.set(s.id, {
          productId: p.id,
          productNameVi: p.nameVi,
          skuLabel: s.label,
          unitPriceVnd: s.priceVnd,
        });
      }
    }
    return map;
  }, [bootstrap?.products]);

  const loadQuote = async (codeOverride?: string) => {
    const targetCode = codeOverride !== undefined ? codeOverride.trim() : appliedVoucher;
    if (codeOverride !== undefined) {
      setAppliedVoucher(targetCode);
    }
    if (cart.length === 0) {
      quoteReqRef.current += 1;
      setQuote(null);
      setQuotedSig('');
      setQuoteError(null);
      setLoading(false);
      return;
    }

    const reqId = quoteReqRef.current + 1;
    quoteReqRef.current = reqId;
    const reqSig = getCartSignature(cart, targetCode);

    setLoading(true);
    setQuoteError(null);
    try {
      const res = await api<CartQuote & { message?: string }>('/api/cart/quote', {
        method: 'POST',
        body: JSON.stringify({ items: cart, voucherCode: targetCode || undefined }),
      });
      if (quoteReqRef.current !== reqId) return;
      if (res.ok && Array.isArray(res.data?.lines)) {
        setQuote(res.data);
        setQuotedSig(reqSig);
      } else {
        setQuoteError(res.data?.message || 'Không tính được báo giá từ máy chủ. Vui lòng thử lại.');
      }
    } catch {
      if (quoteReqRef.current !== reqId) return;
      setQuoteError('Lỗi kết nối khi kiểm tra giá và tồn kho trên máy chủ.');
    }
    if (quoteReqRef.current === reqId) {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]);

  const quoteLineMap = useMemo(() => {
    const map = new Map<string, CartQuote['lines'][number]>();
    for (const l of quote?.lines || []) {
      map.set(l.skuId, l);
    }
    return map;
  }, [quote]);

  const canProceedCheckout =
    cart.length > 0 && !loading && !quoteError && Boolean(quote) && !quoteIsStale && !hasOutOfStock;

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-[#0A1D4F]">Giỏ hàng (Xác minh phía máy chủ)</h1>
        <button
          type="button"
          onClick={() => void loadQuote()}
          disabled={loading}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-semibold text-[#0A1D4F] transition hover:bg-[#F7F8FA] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Kiểm tra lại giá</span>
        </button>
      </div>
      {activeShopSlug && (
        <p className="mt-1 text-xs text-[#168744]">
          Đơn hàng gắn nguồn gian hàng mẫu: <span className="font-semibold">{activeShopSlug}</span> (tự nguyện, có thể bỏ)
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="divide-y divide-[#E4E8F0] rounded-2xl border border-[#E4E8F0] bg-white lg:col-span-7">
          {quoteError && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#ED2532]/5 p-4 text-xs text-[#ED2532]" role="alert">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {quoteError}
              </span>
              <button type="button" onClick={() => void loadQuote()} className="font-bold underline">
                Thử lại
              </button>
            </div>
          )}
          {cart.map((item) => {
            const line = !quoteIsStale ? quoteLineMap.get(item.skuId) : undefined;
            const localMeta = skuLookup.get(item.skuId);
            const productId = line?.productId || localMeta?.productId;
            const prod = productId ? bootstrap?.products.find((p) => p.id === productId) : undefined;
            const title = line?.productNameVi || localMeta?.productNameVi || `Sản phẩm (${item.skuId})`;
            const skuLabel = line?.skuLabel || localMeta?.skuLabel || 'Quy cách đã chọn';

            return (
              <div key={item.skuId} className="flex items-start justify-between gap-3 p-4 sm:gap-4 sm:p-5">
                {productId ? (
                  <Link to={`/products/${productId}`} className="shrink-0">
                    <ProductThumbnail
                      product={prod || { nameVi: title }}
                      variantImageUrl={prod?.skus.find((s) => s.id === item.skuId)?.imageUrl}
                      size="lg"
                    />
                  </Link>
                ) : (
                  <ProductThumbnail product={{ nameVi: title }} size="lg" />
                )}
                <div className="min-w-0 flex-1">
                  {productId ? (
                    <Link to={`/products/${productId}`} className="text-sm font-bold text-[#0A1D4F] hover:text-[#174A91]">
                      {title}
                    </Link>
                  ) : (
                    <p className="text-sm font-bold text-[#0A1D4F]">{title}</p>
                  )}
                  <p className="mt-0.5 text-xs text-[#55627A] tabular-nums">
                    {skuLabel}
                    {line
                      ? ` · ${formatVnd(line.unitPriceVnd, locale)} (${line.unitPricePerStdLabel})`
                      : loading
                        ? ' · Đang xác minh giá…'
                        : quoteError
                          ? ' · Chưa thể báo giá'
                          : ' · Chờ xác minh máy chủ'}
                  </p>
                  {line && !line.inStock && (
                    <p className="mt-1 text-xs font-semibold text-[#ED2532]">
                      Chỉ còn {line.availableStock} khả dụng
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-2.5">
                    <div className="inline-flex items-center rounded-xl border border-[#D4DBE7] bg-white">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        onClick={() => updateCartQty(item.skuId, item.quantity - 1)}
                        className="h-10 w-10 text-base font-semibold active:scale-95"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Tăng số lượng"
                        onClick={() => updateCartQty(item.skuId, item.quantity + 1)}
                        className="h-10 w-10 text-base font-semibold active:scale-95"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.skuId)}
                      aria-label="Xóa sản phẩm"
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-[#55627A] hover:bg-[#F0F3F8] hover:text-[#ED2532]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="shrink-0 text-right text-sm font-bold text-[#0A1D4F] tabular-nums">
                  {line ? (
                    formatVnd(line.lineTotalVnd, locale)
                  ) : (
                    <span className="text-xs font-medium text-[#55627A]">
                      {loading ? 'Đang tính…' : 'Chưa xác minh'}
                    </span>
                  )}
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
                disabled={loading}
                onClick={() => void loadQuote(voucher)}
                className="min-h-[42px] rounded-xl border border-[#0A1D4F] bg-white px-4 text-xs font-semibold text-[#0A1D4F] whitespace-nowrap disabled:opacity-60"
              >
                Áp dụng
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-[#55627A]">Thử mã: NEXADEMO20K (đơn ≥ 250k) hoặc GIADINH40K (đơn ≥ 450k)</p>

            {quote && !quoteIsStale && quote.warnings && quote.warnings.length > 0 && (
              <div className="mt-3 space-y-1 rounded-xl border border-[#ED2532]/25 bg-[#ED2532]/5 p-3 text-xs text-[#ED2532]">
                {quote.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-[#E4E8F0] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#55627A]">Tạm tính</dt>
                <dd className="font-semibold tabular-nums">
                  {quote && !quoteIsStale && !quoteError
                    ? formatVnd(quote.subtotalVnd, locale)
                    : loading
                      ? 'Đang tính…'
                      : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#55627A]">Giảm giá voucher DEMO</dt>
                <dd className="font-semibold text-[#168744] tabular-nums">
                  {quote && !quoteIsStale && !quoteError
                    ? `−${formatVnd(quote.voucherDiscountVnd, locale)}`
                    : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#55627A]">Phí giao hàng dự kiến</dt>
                <dd className="font-semibold tabular-nums">
                  {quote && !quoteIsStale && !quoteError
                    ? quote.shippingFeeVnd === 0
                      ? 'Miễn phí'
                      : formatVnd(quote.shippingFeeVnd, locale)
                    : '—'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E8F0] pt-3 text-base font-extrabold text-[#0A1D4F]">
                <dt>Tổng cộng (mô phỏng)</dt>
                <dd className="tabular-nums">
                  {loading
                    ? 'Đang tính…'
                    : quote && !quoteIsStale && !quoteError
                      ? formatVnd(quote.totalVnd, locale)
                      : 'Chưa xác minh'}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={!canProceedCheckout}
              onClick={() => navigate(`/checkout${appliedVoucher ? `?voucher=${encodeURIComponent(appliedVoucher)}` : ''}`)}
              className="mt-5 min-h-[48px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white transition hover:bg-[#174A91] disabled:cursor-not-allowed disabled:bg-[#C5CFE0]"
            >
              {loading
                ? 'Đang xác minh giá & tồn kho...'
                : quoteError
                  ? 'Cần kiểm tra lại báo giá trước khi đặt'
                  : hasOutOfStock
                    ? 'Điều chỉnh sản phẩm hết hàng để tiếp tục'
                    : user
                      ? 'Tiếp tục xác nhận đơn DEMO'
                      : 'Đăng nhập / Chọn Persona để đặt thử'}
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

  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const reqRef = useRef(0);

  const verifyCheckoutQuote = async () => {
    if (cart.length === 0) {
      setQuote(null);
      setQuoteError(null);
      return;
    }
    const id = reqRef.current + 1;
    reqRef.current = id;
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const res = await api<CartQuote & { message?: string }>('/api/cart/quote', {
        method: 'POST',
        body: JSON.stringify({ items: cart, voucherCode: voucherParam || undefined }),
      });
      if (reqRef.current !== id) return;
      if (res.ok && Array.isArray(res.data?.lines)) {
        setQuote(res.data);
      } else {
        setQuote(null);
        setQuoteError(res.data?.message || 'Không xác minh được báo giá trên máy chủ.');
      }
    } catch {
      if (reqRef.current !== id) return;
      setQuote(null);
      setQuoteError('Lỗi kết nối khi xác minh đơn hàng.');
    }
    if (reqRef.current === id) setQuoteLoading(false);
  };

  useEffect(() => {
    void verifyCheckoutQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, voucherParam]);

  const hasOutOfStock = Boolean(quote && quote.lines.some((l) => !l.inStock));
  const canSubmit = !submitting && !quoteLoading && !quoteError && Boolean(quote) && !hasOutOfStock && cart.length > 0;

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn persona DEMO trước.', 'info');
      return;
    }
    if (!canSubmit) {
      notify('Vui lòng đợi xác minh giá/tồn kho thành công trước khi tạo đơn.', 'error');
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
      void verifyCheckoutQuote();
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

      <div className="mt-4 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-4 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-[#0A1D4F]">Báo giá xác minh máy chủ ({cart.length} dòng hàng)</span>
          <button
            type="button"
            disabled={quoteLoading}
            onClick={() => void verifyCheckoutQuote()}
            className="text-xs font-semibold text-[#174A91] underline disabled:opacity-50"
          >
            Cập nhật
          </button>
        </div>
        {quoteError ? (
          <p className="mt-2 text-xs font-semibold text-[#ED2532]">{quoteError}</p>
        ) : quoteLoading ? (
          <p className="mt-2 text-xs text-[#55627A]">Đang kiểm tra giá và tồn kho...</p>
        ) : quote ? (
          <div className="mt-2 space-y-1 text-xs text-[#55627A]">
            <div className="space-y-2 border-b border-[#E4E8F0] pb-2.5">
              {quote.lines.map((line) => {
                const prod = bootstrap?.products.find((p) => p.id === line.productId);
                return (
                  <div key={line.skuId} className="flex items-center gap-2.5">
                    <ProductThumbnail product={prod || { nameVi: line.productNameVi }} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#0A1D4F]">{line.productNameVi}</p>
                      <p className="truncate text-[11px] text-[#55627A] tabular-nums">{line.skuLabel} × {line.quantity}</p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-[#0A1D4F] tabular-nums">
                      {formatVnd(line.lineTotalVnd, locale)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between">
              <span>Tạm tính</span>
              <span className="font-semibold text-[#0A1D4F] tabular-nums">{formatVnd(quote.subtotalVnd, locale)}</span>
            </div>
            <div className="flex justify-between">
              <span>Giảm voucher</span>
              <span className="font-semibold text-[#168744] tabular-nums">−{formatVnd(quote.voucherDiscountVnd, locale)}</span>
            </div>
            <div className="flex justify-between">
              <span>Phí giao hàng</span>
              <span className="font-semibold text-[#0A1D4F] tabular-nums">
                {quote.shippingFeeVnd === 0 ? 'Miễn phí' : formatVnd(quote.shippingFeeVnd, locale)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E4E8F0] pt-1.5 text-sm font-extrabold text-[#0A1D4F]">
              <span>Tổng cộng (mô phỏng)</span>
              <span className="tabular-nums">{formatVnd(quote.totalVnd, locale)}</span>
            </div>
            {hasOutOfStock && (
              <p className="pt-1 font-semibold text-[#ED2532]">Có sản phẩm vượt tồn kho khả dụng. Vui lòng quay lại giỏ hàng để điều chỉnh.</p>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#55627A]">Chưa có dữ liệu báo giá.</p>
        )}
      </div>

      <form onSubmit={submitOrder} className="mt-5 space-y-4 rounded-2xl border border-[#E4E8F0] bg-white p-6">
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
            disabled={!canSubmit}
            className="min-h-[48px] flex-1 rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white transition hover:bg-[#174A91] disabled:cursor-not-allowed disabled:bg-[#C5CFE0]"
          >
            {submitting
              ? 'Đang tạo đơn...'
              : quoteLoading
                ? 'Đang xác minh báo giá...'
                : hasOutOfStock
                  ? 'Cần điều chỉnh tồn kho'
                  : quoteError
                    ? 'Chưa thể tạo đơn (lỗi báo giá)'
                    : `Tạo đơn mẫu (${cart.length} dòng hàng)`}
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
  const { user, api, notify, locale, replaceCart, bootstrap } = useNexa();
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
          {selected.items.map((item) => {
            const prod = bootstrap?.products.find((p) => p.skus.some((s) => s.id === item.skuId));
            return (
              <div key={item.skuId} className="flex items-center gap-3 p-4 text-sm">
                <ProductThumbnail product={prod || { nameVi: item.productName }} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-[#0A1D4F]">{item.productName}</p>
                  <p className="text-xs text-[#55627A] tabular-nums">{item.skuLabel} × {item.quantity}</p>
                </div>
                <p className="shrink-0 font-bold tabular-nums">{formatVnd(item.lineTotalVnd, locale)}</p>
              </div>
            );
          })}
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
