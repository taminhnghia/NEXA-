import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShoppingBag, Store, Users } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';

export const StartHubPage: React.FC = () => {
  const { onboarding } = useNexa();
  const cards = [
    { key: 'shopper', title: 'Mua sắm thông minh', desc: 'Duyệt hàng thiết yếu, so sánh đ/kg · đ/lít, lập Smart Basket.', to: '/onboarding/shopper', icon: ShoppingBag, color: '#174A91' },
    { key: 'nexa_shop', title: 'Mở NEXA Shop', desc: 'Chọn mô hình điểm bán, xem preview gian hàng số & QR DEMO.', to: '/onboarding/nexa_shop', icon: Store, color: '#168744' },
    { key: 'partner', title: 'Trở thành đối tác', desc: 'Nhà cung cấp, CTV/Creator, 3PL hoặc dịch vụ địa phương.', to: '/onboarding/partner', icon: Users, color: '#0A1D4F' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#174A91]">NEXA One Touch Onboarding</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#0A1D4F]">Chọn hành trình của bạn</h1>
      <p className="mt-2 max-w-2xl text-sm text-[#55627A]">
        Không tự động đăng ký, không tự cấp quyền, không yêu cầu đặt cọc. Bạn có thể tạm dừng và quay lại tiếp tục bất kỳ lúc nào.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          const saved = onboarding[c.key];
          return (
            <Link key={c.key} to={c.to} className="flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-6 transition hover:border-[#174A91]">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${c.color}14`, color: c.color }}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#0A1D4F]">{c.title}</h2>
                <p className="mt-1.5 text-sm text-[#55627A]">{c.desc}</p>
                {saved && (
                  <p className="mt-3 text-xs font-semibold text-[#168744]">
                    Đã lưu tiến độ: Bước {saved.currentStep + 1}
                  </p>
                )}
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1D4F]">
                <span>{saved ? 'Tiếp tục' : 'Bắt đầu'}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const OnboardingJourneyPage: React.FC<{ journey: string }> = ({ journey }) => {
  const { onboarding, saveOnboarding, notify } = useNexa();
  const { navigate } = useRouter();
  const safeJourney = (['shopper', 'nexa_shop', 'partner'].includes(journey) ? journey : 'shopper') as
    | 'shopper'
    | 'nexa_shop'
    | 'partner';

  const saved = onboarding[safeJourney];
  const [step, setStep] = useState(saved?.currentStep ?? 0);
  const [name, setName] = useState(saved?.draftData?.name || '');
  const [area, setArea] = useState(saved?.draftData?.area || 'Bình Thạnh, TP.HCM');
  const [consent, setConsent] = useState(false);

  const stepsMap = {
    shopper: ['Chọn nhu cầu tiêu dùng', 'Xem gợi ý & so sánh giá', 'Sẵn sàng mua sắm'],
    nexa_shop: ['Chọn loại điểm bán', 'Đặt tên gian hàng nháp', 'Gửi duyệt & nhận QR DEMO'],
    partner: ['Chọn vai trò đối tác', 'Điền khu vực hoạt động', 'Xác nhận điều khoản & nộp hồ sơ'],
  };
  const steps = stepsMap[safeJourney];

  const persistStep = (nextStep: number, status: 'in_progress' | 'completed' | 'skipped' = 'in_progress') => {
    saveOnboarding({
      journey: safeJourney,
      currentStep: nextStep,
      stepsStatus: { ...(saved?.stepsStatus || {}), [String(step)]: status },
      draftData: { name, area },
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link to="/start" className="text-sm font-medium text-[#174A91] hover:underline">← Đổi hành trình</Link>
      <h1 className="mt-3 text-2xl font-extrabold text-[#0A1D4F]">
        {safeJourney === 'shopper' ? 'Bắt đầu mua sắm thông minh' : safeJourney === 'nexa_shop' ? 'Mở bản nháp NEXA Shop' : 'Đăng ký đối tác S2B2C'}
      </h1>

      {/* Progress */}
      <div className="mt-6 flex items-center gap-2">
        {steps.map((label, idx) => (
          <div key={label} className="flex-1">
            <div className={`h-1.5 rounded-full ${idx <= step ? 'bg-[#0A1D4F]' : 'bg-[#E4E8F0]'}`} />
            <p className={`mt-1.5 text-[11px] ${idx === step ? 'font-bold text-[#0A1D4F]' : 'text-[#76849C]'}`}>
              {idx + 1}. {label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[#E4E8F0] bg-white p-6">
        {step === 0 && (
          <div className="space-y-4">
            <p className="text-sm text-[#55627A]">
              Nhập tên gợi nhớ (không bắt buộc nếu chỉ xem trước). Trạng thái sẽ tự lưu cục bộ để bạn quay lại bất kỳ lúc nào.
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={safeJourney === 'nexa_shop' ? 'VD: Tạp hóa Minh Tâm' : 'VD: Gia đình An / Cửa hàng mẫu'}
              className="min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm"
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  persistStep(1);
                  setStep(1);
                }}
                className="min-h-[44px] rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white"
              >
                Tiếp tục
              </button>
              <button
                type="button"
                onClick={() => {
                  persistStep(1, 'skipped');
                  setStep(1);
                }}
                className="min-h-[44px] rounded-xl border border-[#D4DBE7] px-5 text-sm font-medium text-[#55627A]"
              >
                Bỏ qua bước này
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <label className="text-xs font-semibold text-[#0A1D4F]">Khu vực phục vụ / sinh sống</label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm"
            />
            <label className="flex items-start gap-2.5 text-xs text-[#55627A]">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0A1D4F]" />
              <span>Tôi hiểu đây là chế độ PREVIEW DEMO; chưa tự động tạo cam kết thương mại, tự động chia sẻ vị trí hoặc kích hoạt quyền quản trị.</span>
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="min-h-[44px] rounded-xl border border-[#D4DBE7] px-5 text-sm font-medium text-[#0A1D4F]"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={() => {
                  persistStep(2);
                  setStep(2);
                }}
                className="min-h-[44px] rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white"
              >
                Lưu & Tiếp tục
              </button>
            </div>
          </div>
        )}

        {step >= 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#168744]">
              <CheckCircle2 className="h-6 w-6" />
              <h2 className="text-lg font-bold text-[#0A1D4F]">Sẵn sàng chuyển sang bước thực hiện</h2>
            </div>
            <p className="text-sm text-[#55627A]">
              Tên nháp: <strong>{name || 'Chưa đặt tên'}</strong> · Khu vực: <strong>{area}</strong>
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  persistStep(2, 'completed');
                  notify('Đã lưu trạng thái hành trình.', 'success');
                  if (safeJourney === 'shopper') navigate('/smart-basket');
                  else if (safeJourney === 'nexa_shop') navigate('/partners');
                  else navigate('/partner/apply');
                }}
                className="min-h-[46px] rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white"
              >
                {safeJourney === 'shopper'
                  ? 'Mở Smart Basket ngay'
                  : safeJourney === 'nexa_shop'
                    ? 'Tạo gian hàng & xem QR DEMO'
                    : 'Mở biểu mẫu đăng ký đối tác'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
