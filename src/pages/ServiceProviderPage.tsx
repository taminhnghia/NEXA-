import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { ServiceBooking } from '../shared/types.ts';
import { ShareButton } from '../components/ShareButton.tsx';

export const ServiceProviderPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { bootstrap, locale, user, api, notify, demoLogin } = useNexa();
  const provider = bootstrap?.serviceProviders.find((p) => p.slug === slug);
  const category = bootstrap?.serviceCategories.find((c) => c.slug === provider?.categorySlug);

  const [selectedOffId, setSelectedOffId] = useState(provider?.offerings[0]?.id || '');
  const [slot, setSlot] = useState(provider?.offerings[0]?.availableSlots[0] || '');
  const [area, setArea] = useState('Bình Thạnh, TP.HCM');
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [created, setCreated] = useState<ServiceBooking | null>(null);

  if (!provider) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0A1D4F]">Không tìm thấy đối tác dịch vụ</h1>
        <Link to="/around-me" className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#0A1D4F] px-5 text-sm font-semibold text-white">
          Về Xung quanh tôi
        </Link>
      </div>
    );
  }

  const offering = provider.offerings.find((o) => o.id === selectedOffId) || provider.offerings[0];

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn persona DEMO để gửi yêu cầu.', 'info');
      return;
    }
    const res = await api<{ booking?: ServiceBooking; message?: string }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        providerId: provider.id,
        offeringId: offering.id,
        requestedSlot: slot || offering.availableSlots[0],
        areaLabel: area,
        note,
        consentShared: consent,
      }),
    });
    if (!res.ok || !res.data.booking) {
      notify(res.data.message || 'Không gửi được yêu cầu.', 'error');
      return;
    }
    setCreated(res.data.booking);
    notify(`Đã gửi yêu cầu mô phỏng ${res.data.booking.bookingCode}`, 'success');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link to="/around-me" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55627A] hover:text-[#0A1D4F]">
        <ArrowLeft className="h-4 w-4" /> Xung quanh tôi
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#174A91]">
            {category?.nameVi} · Dữ liệu tổng hợp DEMO
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">{provider.name}</h1>
          <p className="mt-1 text-sm text-[#55627A]">{provider.addressLabel}</p>
        </div>
        <ShareButton title={provider.name} path={`/services/provider/${provider.slug}`} />
      </div>

      {(provider.safetyNote || category?.riskNotice) && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#D6A532]/40 bg-[#D6A532]/10 p-4 text-xs leading-relaxed text-[#0A1D4F]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B87A14]" />
          <span>{provider.safetyNote || category?.riskNotice}</span>
        </div>
      )}

      {created ? (
        <div className="mt-8 rounded-2xl border border-[#168744]/30 bg-[#168744]/5 p-6">
          <h2 className="text-lg font-bold text-[#0A1D4F]">
            Đã gửi yêu cầu thành công (chưa mặc định xác nhận lịch)
          </h2>
          <p className="mt-2 text-sm text-[#55627A]">
            Mã yêu cầu: <strong className="font-mono-tabular text-[#0A1D4F]">{created.bookingCode}</strong> · Trạng thái: <strong>{created.status}</strong>
          </p>
          <p className="mt-1 text-xs text-[#55627A]">
            Đối tác DEMO sẽ gửi xác nhận hoặc báo giá phiên bản. Không thu tiền trước khi bạn chấp thuận giá cuối.
          </p>
          <button
            type="button"
            onClick={() => setCreated(null)}
            className="mt-4 min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white"
          >
            Tạo yêu cầu khác
          </button>
        </div>
      ) : (
        <form onSubmit={submitBooking} className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-base font-bold text-[#0A1D4F]">Chọn dịch vụ</h2>
            {provider.offerings.map((off) => (
              <button
                key={off.id}
                type="button"
                onClick={() => {
                  setSelectedOffId(off.id);
                  setSlot(off.availableSlots[0] || '');
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  offering.id === off.id ? 'border-[#0A1D4F] bg-[#F7F8FA]' : 'border-[#E4E8F0] bg-white hover:border-[#C5CFE0]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#0A1D4F]">{off.titleVi}</p>
                    <p className="mt-1 text-xs text-[#55627A]">{off.txnType} · {off.cancelRule}</p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-[#174A91] tabular-nums">
                    {off.pricingMode === 'QUOTE_REQUIRED'
                      ? 'Cần báo giá'
                      : `${off.pricingMode === 'FROM' ? 'Từ ' : ''}${formatVnd(off.priceVnd || 0, locale)}`}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-[#E4E8F0] bg-white p-5 lg:col-span-5">
            <h2 className="text-base font-bold text-[#0A1D4F]">Gửi yêu cầu mô phỏng</h2>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Khung giờ mong muốn</label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm"
              >
                {offering.availableSlots.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Khu vực phục vụ</label>
              <input required value={area} onChange={(e) => setArea(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Ghi chú nhu cầu</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-[#D4DBE7] p-3 text-sm" placeholder="Mô tả ngắn yêu cầu của bạn..." />
            </div>
            <label className="flex items-start gap-2 text-xs text-[#55627A]">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0A1D4F]" />
              <span>Tôi đồng ý chia sẻ thông tin khu vực/yêu cầu cho đối tác DEMO để xử lý lịch hẹn này.</span>
            </label>
            {!user ? (
              <button
                type="button"
                onClick={() => void demoLogin('usr-customer-a')}
                className="min-h-[46px] w-full rounded-xl bg-[#174A91] px-4 text-sm font-semibold text-white"
              >
                Dùng persona Khách A để gửi thử
              </button>
            ) : (
              <button
                type="submit"
                className="min-h-[46px] w-full rounded-xl bg-[#0A1D4F] px-4 text-sm font-semibold text-white hover:bg-[#174A91]"
              >
                Xác nhận gửi yêu cầu DEMO
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
