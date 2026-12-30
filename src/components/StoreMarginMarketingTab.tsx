import React, { useState } from 'react';
import { Bot, Calculator, Copy, Megaphone, Sparkles } from 'lucide-react';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { MarginCalcResult, ResolvedStorefrontItem, StoreMarketingDraft } from '../shared/types.ts';

interface BusinessAssistantResponse {
  mode: string;
  autoExecuted: boolean;
  disclaimerVi: string;
  reply: string;
  insights: Array<{ topic: string; summary: string; actionHint: string }>;
}

export const StoreMarginMarketingTab: React.FC<{
  shopId: string;
  shopSlug: string;
  items: ResolvedStorefrontItem[];
}> = ({ shopId, shopSlug, items }) => {
  const { api, notify, locale } = useNexa();

  const [form, setForm] = useState({
    sellingPriceVnd: 120000,
    unitCostVnd: 0,
    quantity: 10,
    shippingCostVnd: 25000,
    handlingFeeVnd: 0,
    commissionPct: 0,
    fixedCostVnd: 0,
  });
  const [marginResult, setMarginResult] = useState<MarginCalcResult | null>(null);

  const [channel, setChannel] = useState<'facebook' | 'zalo' | 'product_intro'>('facebook');
  const [productId, setProductId] = useState('');
  const [draft, setDraft] = useState<StoreMarketingDraft | null>(null);

  const [aiQuery, setAiQuery] = useState('');
  const [aiRes, setAiRes] = useState<BusinessAssistantResponse | null>(null);

  const storeUrl = `https://nexalife-nine.vercel.app/s/${shopSlug}`;

  const calcMargin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<MarginCalcResult>(`/api/shops/${shopId}/margin-calc`, {
      method: 'POST',
      body: JSON.stringify(form),
    });
    if (res.ok) setMarginResult(res.data);
    else notify('Không tính được biên lợi nhuận.', 'error');
  };

  const buildDraft = async () => {
    const res = await api<StoreMarketingDraft>(`/api/shops/${shopId}/marketing-draft`, {
      method: 'POST',
      body: JSON.stringify({ channel, productId: productId || undefined }),
    });
    if (res.ok) setDraft(res.data);
  };

  const askAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<BusinessAssistantResponse>(`/api/shops/${shopId}/assistant/business`, {
      method: 'POST',
      body: JSON.stringify({ query: aiQuery }),
    });
    if (res.ok) setAiRes(res.data);
  };

  const copyText = (text: string) => {
    void navigator.clipboard?.writeText(text);
    notify('Đã sao chép nội dung.', 'success');
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Margin & Breakeven Calculator */}
      <form onSubmit={calcMargin} className="space-y-3 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
        <div className="flex items-center gap-1.5 font-bold text-[#0A1D4F]">
          <Calculator className="h-4 w-4 text-[#174A91]" />
          <span>Công cụ ước tính Lợi nhuận & Điểm hòa vốn (integer VND phía máy chủ)</span>
        </div>
        <p className="text-[11px] text-[#55627A]">
          Hệ thống KHÔNG tự bịa giá vốn hoặc tỷ lệ hoa hồng. Bạn tự nhập số liệu giả định để ước tính.
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#55627A]">Giá bán dự kiến (VND)</span>
            <input type="number" min={0} value={form.sellingPriceVnd} onChange={(e) => setForm({ ...form, sellingPriceVnd: Number(e.target.value) })} className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#55627A]">Giá vốn tự nhập (VND)</span>
            <input type="number" min={0} value={form.unitCostVnd} onChange={(e) => setForm({ ...form, unitCostVnd: Number(e.target.value) })} className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#55627A]">Số lượng dự kiến</span>
            <input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#55627A]">Phí giao hàng tổng (VND)</span>
            <input type="number" min={0} value={form.shippingCostVnd} onChange={(e) => setForm({ ...form, shippingCostVnd: Number(e.target.value) })} className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#55627A]">Tỷ lệ chiết khấu/phí (%)</span>
            <input type="number" min={0} max={100} step={0.1} value={form.commissionPct} onChange={(e) => setForm({ ...form, commissionPct: Number(e.target.value) })} className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-[#55627A]">Chi phí cố định (VND)</span>
            <input type="number" min={0} value={form.fixedCostVnd} onChange={(e) => setForm({ ...form, fixedCostVnd: Number(e.target.value) })} className="min-h-[36px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5" />
          </label>
        </div>
        <button type="submit" className="min-h-[38px] rounded-xl bg-[#0A1D4F] px-4 font-semibold text-white">
          Tính ước tính
        </button>

        {marginResult && (
          <div className="space-y-2 rounded-xl border border-[#174A91]/25 bg-white p-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div><p className="text-[10px] text-[#55627A]">Doanh thu dự kiến</p><p className="font-bold text-[#0A1D4F] tabular-nums">{formatVnd(marginResult.revenueVnd, locale)}</p></div>
              <div><p className="text-[10px] text-[#55627A]">Giá vốn (COGS)</p><p className="font-bold text-[#0A1D4F] tabular-nums">{formatVnd(marginResult.cogsVnd, locale)}</p></div>
              <div><p className="text-[10px] text-[#55627A]">Lợi nhuận gộp</p><p className="font-bold text-[#168744] tabular-nums">{formatVnd(marginResult.grossProfitVnd, locale)} ({marginResult.grossMarginPct}%)</p></div>
              <div><p className="text-[10px] text-[#55627A]">Còn lại sau phí</p><p className={`font-bold tabular-nums ${marginResult.netAfterCostsVnd >= 0 ? 'text-[#168744]' : 'text-[#ED2532]'}`}>{formatVnd(marginResult.netAfterCostsVnd, locale)} ({marginResult.netMarginPct}%)</p></div>
            </div>
            <p className="text-[11px] text-[#55627A]">
              Điểm hòa vốn: <strong>{marginResult.breakEvenUnits !== null ? `${marginResult.breakEvenUnits} đơn vị` : 'Chưa áp dụng (nhập chi phí cố định > 0)'}</strong> · {marginResult.disclaimerVi}
            </p>
          </div>
        )}
      </form>

      {/* Marketing Toolkit */}
      <div className="space-y-3 rounded-xl border border-[#E4E8F0] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold text-[#0A1D4F]">
            <Megaphone className="h-4 w-4 text-[#D6A532]" />
            <span>Bộ công cụ tiếp thị gian hàng (bản nháp cục bộ — không tự đăng)</span>
          </div>
          <button type="button" onClick={() => copyText(storeUrl)} className="inline-flex items-center gap-1 rounded-lg border border-[#D4DBE7] px-2.5 py-1 text-[11px] font-semibold text-[#0A1D4F]">
            <Copy className="h-3 w-3" /> Sao chép link gian hàng
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="min-h-[36px] rounded-lg border border-[#D4DBE7] bg-white px-3">
            <option value="facebook">Bài đăng Facebook</option>
            <option value="zalo">Tin nhắn Zalo</option>
            <option value="product_intro">Giới thiệu sản phẩm</option>
          </select>
          <select value={productId} onChange={(e) => setProductId(e.target.value)} className="min-h-[36px] flex-1 rounded-lg border border-[#D4DBE7] bg-white px-3">
            <option value="">Giới thiệu chung gian hàng</option>
            {items.filter((i) => i.sourceType === 'ECOSYSTEM').slice(0, 30).map((i) => (
              <option key={i.storeProductId} value={i.productId}>{i.nameVi}</option>
            ))}
          </select>
          <button type="button" onClick={() => void buildDraft()} className="min-h-[36px] rounded-lg bg-[#174A91] px-4 font-semibold text-white">
            Tạo bản nháp
          </button>
        </div>
        {draft && (
          <div className="space-y-2 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-[#0A1D4F]">{draft.title}</p>
              <button type="button" onClick={() => copyText(`${draft.body}\n\n${draft.hashtags.join(' ')}`)} className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[10px] font-semibold text-[#0A1D4F] border border-[#D4DBE7]">
                <Copy className="h-3 w-3" /> Chép
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-[#2D384C]">{draft.body}</pre>
            <p className="text-[10px] text-[#55627A]">{draft.hashtags.join(' ')} · autoPublished = false</p>
          </div>
        )}
      </div>

      {/* Deterministic AI Business Assistant */}
      <form onSubmit={askAssistant} className="space-y-2.5 rounded-xl border border-[#E4E8F0] bg-white p-4">
        <div className="flex items-center gap-1.5 font-bold text-[#0A1D4F]">
          <Bot className="h-4 w-4 text-[#168744]" />
          <span>Trợ lý vận hành NEXA (cục bộ miễn phí, không tự đặt đơn)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder="Hỏi: gợi ý nhập hàng, cơ cấu danh mục, phối combo an toàn..."
            className="min-h-[38px] flex-1 rounded-xl border border-[#D4DBE7] px-3"
          />
          <button type="submit" className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#168744] px-4 font-semibold text-white">
            <Sparkles className="h-3.5 w-3.5" /> Phân tích
          </button>
        </div>
        {aiRes && (
          <div className="space-y-2 rounded-xl bg-[#F7F8FA] p-3">
            <p className="font-semibold text-[#0A1D4F]">{aiRes.reply}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {aiRes.insights.map((ins) => (
                <div key={ins.topic} className="rounded-lg border border-[#E4E8F0] bg-white p-2.5">
                  <p className="font-bold text-[#174A91]">{ins.topic}</p>
                  <p className="mt-0.5 text-[11px] text-[#2D384C]">{ins.summary}</p>
                  <p className="mt-1 text-[10px] text-[#55627A]">→ {ins.actionHint}</p>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[#55627A]">{aiRes.disclaimerVi}</p>
          </div>
        )}
      </form>
    </div>
  );
};
