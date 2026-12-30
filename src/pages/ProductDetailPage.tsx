import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatUnitPrice, formatVnd, getDict } from '../shared/i18n.ts';
import { ProductVisual } from '../components/ProductVisual.tsx';
import { ShareButton } from '../components/ShareButton.tsx';

export const ProductDetailPage: React.FC<{ productId: string }> = ({ productId }) => {
  const { bootstrap, locale, addToCart, notify, api, user } = useNexa();
  const t = getDict(locale);
  const product = bootstrap?.products.find((p) => p.id === productId || p.slug === productId);
  const [selectedSkuIdx, setSelectedSkuIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportMsg, setReportMsg] = useState('');

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0A1D4F]">Không tìm thấy sản phẩm</h1>
        <Link to="/market" className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white">
          Về cửa hàng
        </Link>
      </div>
    );
  }

  const sku = product.skus[selectedSkuIdx] || product.skus[0];
  const avail = Math.max(0, sku.stockQty - sku.reservedQty);
  const brand = bootstrap?.brands.find((b) => b.id === product.brandId);

  const submitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng chọn persona hoặc đăng nhập để gửi phản ánh thông tin.', 'info');
      return;
    }
    const res = await api('/api/support/tickets', {
      method: 'POST',
      body: JSON.stringify({
        category: 'passport',
        refCode: product.id,
        subject: `Phản ánh / đề xuất hiệu chỉnh Product Passport: ${product.nameVi}`,
        message: reportMsg,
      }),
    });
    if (res.ok) {
      notify('Đã gửi yêu cầu kiểm tra thông tin sản phẩm.', 'success');
      setReportMsg('');
      setReportOpen(false);
    } else {
      notify('Chưa gửi được yêu cầu. Vui lòng thử lại.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/market" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55627A] hover:text-[#0A1D4F]">
        <ArrowLeft className="h-4 w-4" />
        <span>{t.common.back} cửa hàng</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#E4E8F0]">
            <ProductVisual product={product} className="aspect-[4/3]" />
          </div>
          <p className="mt-2.5 text-xs text-[#55627A]">
            Hình minh họa bao bì mẫu DEMO. Ảnh sản phẩm thực sẽ cập nhật sau khi xác minh nhà cung cấp.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#174A91]">
              {brand?.name || 'NEXA'} · {product.passport.originRegion}
            </p>
            <ShareButton title={product.nameVi} path={`/products/${product.id}`} compact />
          </div>

          <h1 className="mt-2 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            {locale === 'en' ? product.nameEn : product.nameVi}
          </h1>
          <p className="mt-2 text-sm text-[#55627A]">{product.specSummary}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#0A1D4F] tabular-nums">
              {formatVnd(sku.priceVnd, locale)}
            </span>
            <span className="text-sm font-medium text-[#174A91] tabular-nums">
              ({formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)})
            </span>
          </div>

          <p className="mt-1.5 text-xs text-[#55627A]">
            SKU: {sku.skuCode} · {avail > 0 ? `Còn ${avail} khả dụng (DEMO)` : 'Chưa mở bán / Hết hàng'} · Không áp dụng cam kết điểm thưởng tiền mặt
          </p>

          {/* Variant Selector */}
          <div className="mt-6">
            <p className="text-xs font-semibold text-[#0A1D4F]">Chọn quy cách</p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {product.skus.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedSkuIdx(idx)}
                  className={`min-h-[44px] rounded-xl border px-4 text-sm font-semibold transition ${
                    selectedSkuIdx === idx
                      ? 'border-[#0A1D4F] bg-[#0A1D4F] text-white'
                      : 'border-[#D4DBE7] bg-white text-[#0A1D4F] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Add */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex min-h-[48px] items-center rounded-xl border border-[#D4DBE7] bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Giảm số lượng"
                className="h-12 w-12 text-lg font-semibold text-[#0A1D4F]"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, avail), q + 1))}
                aria-label="Tăng số lượng"
                className="h-12 w-12 text-lg font-semibold text-[#0A1D4F]"
              >
                +
              </button>
            </div>
            <button
              type="button"
              disabled={avail === 0}
              onClick={() => addToCart(sku.id, qty)}
              className="min-h-[48px] flex-1 rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white transition hover:bg-[#174A91] active:scale-[0.98] disabled:bg-[#C5CFE0]"
            >
              {avail === 0 ? 'Chưa mở bán' : t.common.addToCart}
            </button>
          </div>

          {/* Description */}
          <div className="mt-8 border-t border-[#E4E8F0] pt-6">
            <h2 className="text-sm font-bold text-[#0A1D4F]">Mô tả & Thành phần</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#55627A]">{product.descriptionVi}</p>
            <p className="mt-3 text-xs leading-relaxed text-[#55627A]">
              <strong className="text-[#0A1D4F]">Thành phần:</strong> {product.ingredients}
            </p>
          </div>
        </div>
      </div>

      {/* Product Passport */}
      <section className="mt-12 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#174A91]" />
            <h2 className="text-lg font-bold text-[#0A1D4F]">NEXA Product Passport</h2>
          </div>
          <span className="text-xs font-semibold text-[#55627A]">
            {product.passport.verificationStatus === 'verified_demo'
              ? 'Trạng thái: Đã xác minh mẫu (DEMO)'
              : product.passport.verificationStatus === 'supplied_unverified'
                ? 'Trạng thái: Nhà cung cấp tự khai (chưa kiểm chứng)'
                : 'Trạng thái: Chưa có dữ liệu xác thực'}
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-[#55627A]">Vùng nguồn gốc</dt>
            <dd className="mt-1 font-semibold text-[#0A1D4F]">{product.passport.originRegion}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#55627A]">Số lô / Revision</dt>
            <dd className="mt-1 font-mono-tabular font-semibold text-[#0A1D4F]">
              {product.passport.lotCode} · r{product.passport.revision}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#55627A]">Hạn dùng tham khảo</dt>
            <dd className="mt-1 font-semibold text-[#0A1D4F]">{product.passport.shelfLife}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#55627A]">Chính sách đổi trả</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#0A1D4F]">{product.passport.returnPolicy}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E8F0] pt-4">
          <p className="text-xs text-[#55627A]">{product.passport.storageGuide}</p>
          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="text-xs font-semibold text-[#174A91] hover:underline"
          >
            Báo sai lệch / Yêu cầu xác minh thêm
          </button>
        </div>

        {reportOpen && (
          <form onSubmit={submitCorrection} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              required
              value={reportMsg}
              onChange={(e) => setReportMsg(e.target.value)}
              placeholder="Mô tả thông tin cần kiểm chứng lại..."
              className="min-h-[42px] flex-1 rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm"
            />
            <button type="submit" className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white whitespace-nowrap">
              Gửi yêu cầu
            </button>
          </form>
        )}
      </section>
    </div>
  );
};
