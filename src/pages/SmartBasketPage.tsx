import React, { useMemo, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatUnitPrice, formatVnd } from '../shared/i18n.ts';
import { ProductThumbnail } from '../components/ProductThumbnail.tsx';

export const SmartBasketPage: React.FC = () => {
  const { bootstrap, locale, replaceCart, notify } = useNexa();
  const { navigate } = useRouter();
  const params = new URLSearchParams(window.location.search);
  const initPreset = params.get('preset') || 'family';

  const [audience, setAudience] = useState<'family' | 'office' | 'student_room' | 'personal'>(
    (['family', 'office', 'student_room', 'personal'].includes(initPreset)
      ? initPreset
      : 'family') as 'family' | 'office' | 'student_room' | 'personal',
  );
  const [people, setPeople] = useState(audience === 'office' ? 12 : audience === 'family' ? 4 : 2);
  const [budget, setBudget] = useState<string>('');
  const [reminderOptIn, setReminderOptIn] = useState(false);

  const combos = bootstrap?.combos || [];
  const products = bootstrap?.products || [];

  const activeCombo = useMemo(
    () => combos.find((c) => c.audience === audience && c.status === 'DEMO_ACTIVE') || combos[0],
    [combos, audience],
  );

  const [excludedIds, setExcludedIds] = useState<string[]>([]);

  const suggestedLines = useMemo(() => {
    if (!activeCombo) return [];
    const multiplier = audience === 'office' ? Math.max(1, Math.round(people / 12)) : Math.max(1, Math.ceil(people / 4));
    return activeCombo.productIds
      .map((pid) => products.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({
        product: p,
        sku: p.skus[0],
        qty: p.categorySlug === 'gao-ngu-coc' || p.categorySlug === 'sua-dinh-duong' ? multiplier : 1,
        included: !excludedIds.includes(p.id),
      }));
  }, [activeCombo, products, people, audience, excludedIds]);

  const totalVnd = suggestedLines
    .filter((l) => l.included)
    .reduce((acc, l) => acc + l.sku.priceVnd * l.qty, 0);
  const parsedBudget = Number(budget.replace(/[^\d]/g, '')) || 0;
  const overBudget = parsedBudget > 0 && totalVnd > parsedBudget;

  const applyToCart = () => {
    const items = suggestedLines
      .filter((l) => l.included)
      .map((l) => ({ skuId: l.sku.id, quantity: l.qty }));
    if (items.length === 0) {
      notify('Vui lòng giữ ít nhất 1 sản phẩm.', 'info');
      return;
    }
    replaceCart(items);
    notify(
      reminderOptIn
        ? 'Đã đưa giỏ nhu cầu vào Giỏ hàng (bật nhắc lịch mua lại mô phỏng).'
        : 'Đã đưa giỏ nhu cầu vào Giỏ hàng.',
      'success',
    );
    navigate('/cart');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <p className="text-xs font-medium text-[#174A91]">NEXA Smart Basket · Tùy chỉnh tự do</p>
      <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
        Xây dựng giỏ hàng theo nhu cầu thực
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[#55627A]">
        Chọn nhóm nhu cầu và số người. Bạn toàn quyền bỏ bớt hoặc chỉnh sửa từng sản phẩm trước khi chốt — NEXA không tự động đặt hàng hay thu tiền định kỳ.
      </p>

      {/* Audience Tabs */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { key: 'family', label: 'Gia đình', defaultPeople: 4 },
          { key: 'office', label: 'Văn phòng', defaultPeople: 12 },
          { key: 'student_room', label: 'Khu trọ', defaultPeople: 2 },
          { key: 'personal', label: 'Cá nhân', defaultPeople: 1 },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setAudience(tab.key as typeof audience);
              setPeople(tab.defaultPeople);
              setExcludedIds([]);
            }}
            className={`min-h-[48px] rounded-xl border px-4 text-sm font-semibold transition ${
              audience === tab.key
                ? 'border-[#0A1D4F] bg-[#0A1D4F] text-white'
                : 'border-[#D4DBE7] bg-white text-[#0A1D4F] hover:bg-[#F7F8FA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5 sm:grid-cols-2">
        <div>
          <label htmlFor="sb-people" className="text-xs font-semibold text-[#0A1D4F]">
            Số người sử dụng: <span className="tabular-nums">{people}</span>
          </label>
          <input
            id="sb-people"
            type="range"
            min={1}
            max={audience === 'office' ? 40 : 10}
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            className="mt-2 w-full accent-[#0A1D4F]"
          />
        </div>
        <div>
          <label htmlFor="sb-budget" className="text-xs font-semibold text-[#0A1D4F]">
            Ngân sách dự kiến tùy chọn (VND)
          </label>
          <input
            id="sb-budget"
            type="text"
            inputMode="numeric"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="VD: 400000 (bỏ trống nếu không giới hạn)"
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm tabular-nums"
          />
        </div>
      </div>

      {/* Editable Basket List */}
      <div className="mt-6 divide-y divide-[#E4E8F0] rounded-2xl border border-[#E4E8F0] bg-white">
        {suggestedLines.map(({ product, sku, qty, included }) => (
          <div key={product.id} className="flex items-center justify-between gap-3 p-4 sm:gap-4 sm:p-5">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={included}
                onChange={() =>
                  setExcludedIds((prev) =>
                    prev.includes(product.id) ? prev.filter((id) => id !== product.id) : [...prev, product.id],
                  )
                }
                className="h-5 w-5 shrink-0 rounded border-[#D4DBE7] accent-[#0A1D4F]"
              />
              <ProductThumbnail
                product={product}
                variantImageUrl={sku.imageUrl}
                size="lg"
                className={`h-14 w-14 ${included ? '' : 'opacity-50 grayscale'}`}
              />
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-bold ${included ? 'text-[#0A1D4F]' : 'text-[#76849C] line-through'}`}>
                  {product.nameVi}
                </p>
                <p className="truncate text-xs text-[#55627A] tabular-nums">
                  {sku.label} · SL gợi ý: {qty} · {formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}
                </p>
              </div>
            </label>
            <p className="shrink-0 text-sm font-bold text-[#0A1D4F] tabular-nums">
              {formatVnd(sku.priceVnd * qty, locale)}
            </p>
          </div>
        ))}
      </div>

      {/* Opt-in reminder */}
      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
        <input
          type="checkbox"
          checked={reminderOptIn}
          onChange={(e) => setReminderOptIn(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#0A1D4F]"
        />
        <span className="text-xs leading-relaxed text-[#55627A]">
          Nhắc lịch mua lại định kỳ (tùy chọn — bạn có thể tắt bất cứ lúc nào). Không tự động đặt hàng hay trừ tiền.
        </span>
      </label>

      {/* Summary Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0A1D4F]/15 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs text-[#55627A]">Ước tính từ pricebook DEMO (kiểm tra lại khi thanh toán)</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1D4F] tabular-nums">{formatVnd(totalVnd, locale)}</p>
          {overBudget && (
            <p className="mt-1 text-xs font-semibold text-[#ED2532]">
              Vượt ngân sách tự nhập {formatVnd(totalVnd - parsedBudget, locale)}. Hãy bỏ chọn bớt mục không cần.
            </p>
          )}
          {parsedBudget > 0 && !overBudget && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#168744]">
              <Check className="h-3.5 w-3.5" /> Trong ngân sách đã đặt
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={applyToCart}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white transition hover:bg-[#174A91] whitespace-nowrap"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Đưa vào giỏ để kiểm tra</span>
        </button>
      </div>
    </div>
  );
};
