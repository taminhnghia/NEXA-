import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Factory, Gift, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';

export const PureOemPage: React.FC = () => {
  const { api, notify, user } = useNexa();
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState('');
  const [serviceLine, setServiceLine] = useState('Tinh dầu thiên nhiên (OEM/ODM)');
  const [volumeNote, setVolumeNote] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn persona ở mục Cá nhân để lưu yêu cầu tư vấn.', 'info');
      return;
    }
    setSubmitting(true);
    const res = await api('/api/support/tickets', {
      method: 'POST',
      body: JSON.stringify({
        category: 'oem_pure',
        refCode: 'PURE-OEM',
        subject: `Yêu cầu tư vấn OEM/ODM PURE — ${serviceLine} (${company || 'Khách doanh nghiệp'})`,
        message: `Đơn vị: ${company}\nLiên hệ: ${contact}\nSản lượng dự kiến: ${volumeNote || 'Chưa xác định'}\nChi tiết: ${message}`,
      }),
    });
    setSubmitting(false);
    if (res.ok) {
      setSubmitted(true);
      notify('Đã ghi nhận yêu cầu tư vấn OEM/ODM (chế độ DEMO).', 'success');
    } else {
      notify('Chưa gửi được yêu cầu. Vui lòng thử lại.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/shop/pure-oils"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55627A] hover:text-[#0A1D4F]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Quay lại gian hàng PURE Oils</span>
      </Link>

      {/* Hero */}
      <section className="mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[#163117] via-[#224A22] to-[#2D5A27] p-6 text-white sm:p-10">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#C8E6A4]">
          <Factory className="h-4 w-4" />
          <span>OEM / ODM Showcase · PURE Global</span>
        </p>
        <h1 className="mt-2 max-w-2xl text-2xl font-extrabold leading-tight sm:text-4xl">
          Gia công tinh dầu, thảo mộc &amp; set quà tặng thương hiệu riêng
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/88">
          Trang giới thiệu năng lực tổng hợp từ Profile PURE VN V1 - 0512. Hiện không niêm yết giá gia công tự động; mọi báo giá OEM/ODM, MOQ và hồ sơ pháp lý được xác nhận trực tiếp từ nhà máy.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8E6A4]" />
            ISO 9001:2015 (hồ sơ tr.18)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C8E6A4]" />
            FDA MoCRA Registration (FEI 3049786815 — đăng ký cơ sở)
          </span>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Leaf,
            title: 'Tinh dầu thiên nhiên',
            desc: 'Đóng chai thương hiệu riêng hoặc cung cấp nguyên liệu B2B can 1L.',
          },
          {
            icon: Sparkles,
            title: 'Chăm sóc cơ thể & thảo mộc',
            desc: 'Hỗ trợ R&D công thức theo tiêu chuẩn bao bì và công bố sản phẩm.',
          },
          {
            icon: Factory,
            title: 'Gia dụng PURE Fresh',
            desc: 'Các dòng xịt khử mùi, xịt phòng, lau sàn chiết xuất tinh dầu.',
          },
          {
            icon: Gift,
            title: 'Quà tặng doanh nghiệp',
            desc: 'Thiết kế hộp quà theo mùa (An Gia, An Yên, Travel Kit theo yêu cầu).',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F9F2] text-[#2D5A27]">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-[#0A1D4F]">{item.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#55627A]">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Consultation Form */}
      <section className="mt-8 rounded-2xl border border-[#E4E8F0] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-extrabold text-[#0A1D4F]">Gửi yêu cầu tư vấn OEM / ODM</h2>
        <p className="mt-1 text-xs text-[#55627A]">
          Biểu mẫu chỉ ghi nhận yêu cầu nội bộ (chế độ DEMO). Không tự gửi email/SMS ra ngoài và không tạo báo giá giả.
        </p>

        {submitted ? (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#168744]/25 bg-[#168744]/6 p-4 text-sm text-[#0A1D4F]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#168744]" />
            <div>
              <p className="font-bold">Đã ghi nhận yêu cầu tư vấn</p>
              <p className="mt-1 text-xs text-[#55627A]">
                Đội ngũ vận hành sẽ đối chiếu năng lực sản xuất và phản hồi khi kênh liên hệ chính thức được mở.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setCompany('');
                  setContact('');
                  setVolumeNote('');
                  setMessage('');
                }}
                className="mt-3 text-xs font-semibold text-[#174A91] underline"
              >
                Gửi yêu cầu khác
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Tên doanh nghiệp / Thương hiệu</label>
              <input
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="VD: Công ty ABC"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Người liên hệ / SĐT hoặc Email</label>
              <input
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="VD: Anh Minh · 0900 xxx xxx"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Nhóm gia công quan tâm</label>
              <select
                value={serviceLine}
                onChange={(e) => setServiceLine(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm"
              >
                <option>Tinh dầu thiên nhiên (OEM/ODM)</option>
                <option>Chăm sóc cơ thể &amp; thảo mộc</option>
                <option>Gia dụng thiên nhiên PURE Fresh</option>
                <option>Nguyên liệu công nghiệp B2B (1L+)</option>
                <option>Set quà tặng doanh nghiệp</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0A1D4F]">Sản lượng dự kiến (tùy chọn)</label>
              <input
                value={volumeNote}
                onChange={(e) => setVolumeNote(e.target.value)}
                placeholder="VD: 500 chai / đợt"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-[#0A1D4F]">Mô tả nhu cầu</label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ghi rõ mùi hương, dung tích, yêu cầu bao bì hoặc thời gian dự kiến..."
                className="mt-1 w-full rounded-xl border border-[#D4DBE7] p-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[46px] rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white transition hover:bg-[#174A91] disabled:opacity-60"
              >
                {submitting ? 'Đang gửi...' : 'Gửi yêu cầu tư vấn (DEMO)'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
