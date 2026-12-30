import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Coffee,
  Lock,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Store,
} from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';

export const AboutCommercialPage: React.FC = () => {
  const { bootstrap } = useNexa();
  const roarCount = (bootstrap?.products || []).filter((p) => p.brandId === 'br-roar').length;
  const roarSkus = (bootstrap?.products || [])
    .filter((p) => p.brandId === 'br-roar')
    .reduce((acc, p) => acc + p.skus.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A1D4F] via-[#133273] to-[#174A91] p-6 text-white sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#D6A532]">
          One Touch · Smart Life · Think Forward
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
          NEXA LIFE — Hệ điều hành tiêu dùng thông minh
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
          Kết nối hàng hóa thiết yếu có truy xuất minh bạch, gian hàng đối tác NEXA Shop, trải nghiệm cá nhân hóa theo nhu cầu và mạng lưới dịch vụ địa phương — trên một giao diện di động nhanh gọn, không phô trương.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/shop/roar-coffee"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#0A1D4F] hover:bg-[#F0F3F8]"
          >
            <span>Khám phá ROAR Coffee ({roarCount} SP)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/wiki"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/20"
          >
            <BookOpen className="h-4 w-4" />
            <span>Mở NEXA Wiki</span>
          </Link>
        </div>
      </section>

      {/* Honest Launch Gate Notice */}
      <section className="mt-6 rounded-2xl border border-[#D6A532]/40 bg-[#FFF9EC] p-4 text-xs leading-relaxed text-[#6E4E09] sm:p-5 sm:text-sm">
        <p className="flex items-center gap-2 font-bold text-[#0A1D4F]">
          <Lock className="h-4 w-4 text-[#B87A14]" />
          <span>Trạng thái vận hành: PREVIEW_DEMO / Pilot Prep (Chưa mở thương mại thật)</span>
        </p>
        <p className="mt-1">
          Thanh toán thật (PayOS), gửi tin Zalo OA/SMS/Email tự động, AI trả phí, chia thưởng F1/F2, Coin/Token và indexing tìm kiếm đều đang giữ trạng thái <strong>OFF</strong> cho đến khi hoàn tất xác minh hạ tầng và phê duyệt chính thức.
        </p>
      </section>

      {/* 4 Core Pillars */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <Coffee className="h-6 w-6 text-[#5C341D]" />
          <h2 className="mt-3 text-base font-bold text-[#0A1D4F]">ROAR Coffee (Dữ liệu thật)</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">
            {roarCount} sản phẩm / {roarSkus} SKU đồng bộ từ snapshot nguồn chính thức (rang xay, hòa tan, phin giấy, hạt &amp; tiêu). Giá tham khảo; tạm khóa đặt hàng khi chờ xác nhận tồn kho thật.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <ShoppingBasket className="h-6 w-6 text-[#168744]" />
          <h2 className="mt-3 text-base font-bold text-[#0A1D4F]">Smart Basket &amp; Đơn vị giá</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">
            Lập giỏ theo gia đình, văn phòng, khu trọ hoặc cá nhân. Mọi sản phẩm đều quy đổi đơn giá chuẩn (100g / 1kg / lít) để người mua so sánh minh bạch.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <Store className="h-6 w-6 text-[#174A91]" />
          <h2 className="mt-3 text-base font-bold text-[#0A1D4F]">NEXA Shop &amp; Đối tác</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">
            Hỗ trợ tạp hóa, văn phòng và cộng đồng khởi tạo gian hàng số bằng mã QR, kiểm duyệt trước khi công khai, không ép nhập kho hay đóng phí đầu vào.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <ShieldCheck className="h-6 w-6 text-[#0A1D4F]" />
          <h2 className="mt-3 text-base font-bold text-[#0A1D4F]">Bảo mật &amp; Minh bạch</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">
            Quyền riêng tư theo nguyên tắc opt-in rõ ràng. Giá vốn nội bộ bị tách khỏi API công khai; danh tính quản trị chỉ xác minh phía máy chủ.
          </p>
        </div>
      </section>

      {/* Honest Data Separation Table */}
      <section className="mt-8 rounded-2xl border border-[#E4E8F0] bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[#0A1D4F]">Phân biệt dữ liệu thật và dữ liệu mẫu</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E4E8F0] text-[#55627A]">
                <th className="py-2 pr-4">Nhóm dữ liệu</th>
                <th className="px-3 py-2">Nguồn / Loại</th>
                <th className="px-3 py-2">Trạng thái đặt hàng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E8F0]">
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#0A1D4F]">ROAR Coffee ({roarCount} SP / {roarSkus} SKU)</td>
                <td className="px-3 py-3 text-[#168744] font-semibold">Snapshot nguồn thật (PR #2 · 381550f1)</td>
                <td className="px-3 py-3 text-[#92400E]">Tạm khóa (chờ tồn kho &amp; giá vốn thực)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#0A1D4F]">Các mặt hàng thiết yếu khác (ORYA, CORA, SUVI, ONLIN...)</td>
                <td className="px-3 py-3 text-[#55627A]">Dữ liệu mẫu DEMO nội bộ</td>
                <td className="px-3 py-3 text-[#55627A]">Chỉ mô phỏng trong sandbox</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#0A1D4F]">Thanh toán, OTP, Zalo Login/OA, Token 100M</td>
                <td className="px-3 py-3 text-[#55627A]">Chưa kết nối dịch vụ trả phí</td>
                <td className="px-3 py-3 font-semibold text-[#ED2532]">OFF (chờ cấu hình &amp; phê duyệt)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

interface WikiEntry {
  id: string;
  section: string;
  title: string;
  summary: string;
  points: string[];
}

const WIKI_ENTRIES: WikiEntry[] = [
  {
    id: 'w-overview',
    section: 'Tổng quan',
    title: 'NEXA LIFE là gì?',
    summary: 'Ứng dụng tiêu dùng thiết yếu đa tầng hướng tới trải nghiệm một chạm, minh bạch giá theo đơn vị chuẩn và bảo vệ quyền riêng tư khách hàng.',
    points: [
      'Khám phá và lập giỏ ngay bằng Guest Mode — không ép đăng ký hay tạo mật khẩu.',
      'Mọi thao tác tính tiền, áp voucher và kiểm tra tồn kho đều xác minh phía máy chủ.',
      'Thương hiệu mở màn đầu tiên là ROAR Coffee với danh mục snapshot thật.',
    ],
  },
  {
    id: 'w-roar',
    section: 'Danh mục',
    title: 'Phạm vi danh mục ROAR Coffee đã duyệt',
    summary: 'Gồm đúng 45 sản phẩm / 70 SKU: cà phê rang xay (12), cà phê hòa tan (5), phin giấy (3), hạt & chế phẩm (19) và tiêu (6).',
    points: [
      'Chưa đưa cà phê nguyên hạt rang, cà phê nhân xanh và voucher quà tặng vào danh mục bán lẻ.',
      'Mọi SKU đều có barcode, khối lượng và giá tham khảo theo snapshot nguồn.',
      'Không tự vẽ/sinh ảnh AI cho bao bì. 24 mã ảnh tượng trưng giữ nhãn "Chờ ảnh bao bì chính thức".',
    ],
  },
  {
    id: 'w-stock',
    section: 'Đặt hàng',
    title: 'Vì sao sản phẩm ROAR Coffee đang tạm khóa nút đặt hàng?',
    summary: 'Để bảo vệ khách hàng và vận hành, NEXA tuyệt đối không mở bán khi tồn kho và giá vốn thật chưa được xác nhận.',
    points: [
      'POST /api/cart/quote trả inStock = false và cảnh báo rõ ràng cho SKU UNVERIFIED.',
      'POST /api/orders từ chối HTTP 409 UNVERIFIED_STOCK nếu client cố vượt rào.',
      'Chỉ mở bán khi dữ liệu tồn kho và nhãn bao bì chính thức được đồng bộ từ ERP/kho.',
    ],
  },
  {
    id: 'w-auth-privacy',
    section: 'Tài khoản & Riêng tư',
    title: 'One-Touch Auth & Chính sách đồng ý nhận tin Zalo OA',
    summary: 'Google One Tap, Zalo OAuth v4 PKCE và OTP chỉ kích hoạt khi có khóa dịch vụ thực ở máy chủ.',
    points: [
      'Cung cấp SĐT hoặc email không đồng nghĩa đồng ý nhận quảng cáo qua Zalo.',
      'Khách hàng có thể bật/tắt từng chủ đề, giới hạn tần suất tuần hoặc hủy đăng ký toàn bộ bất kỳ lúc nào.',
      'Dữ liệu địa chỉ và yêu thích hiện lưu cục bộ trên thiết bị cho tới khi kết nối Supabase.',
    ],
  },
  {
    id: 'w-domain',
    section: 'Hạ tầng',
    title: 'Cấu hình tên miền nexalife.vn & rollback',
    summary: 'Chi tiết bản ghi DNS, Vercel Custom Domain, redirect Allowlist cho Auth và quy trình rollback tức thời.',
    points: [
      'Giai đoạn Pilot giữ X-Robots-Tag: noindex, nofollow và indexingEnabled = false.',
      'Kiểm tra trạng thái phiên bản qua /api/version và trạng thái hạ tầng qua /api/readiness.',
      'Tài liệu đầy đủ lưu trong kho mã tại docs/DOMAIN_NEXALIFE_VN.md và supabase/README_MIGRATIONS.md.',
    ],
  },
  {
    id: 'w-token',
    section: 'Chính sách',
    title: 'Quyền lợi, F1/F2 và Token Lab (Trần cứng 100 triệu)',
    summary: 'Toàn bộ chương trình chia thưởng tiền mặt, Coin, Token và Quỹ cộng đồng hiện đang khóa ở chế độ mô phỏng.',
    points: [
      'Token Lab chỉ phục vụ kiểm thử sổ cái append-only với trần cứng 100.000.000 đơn vị.',
      'Không có cam kết lợi nhuận, không rút tiền mặt, không kích hoạt khi chưa có phê duyệt chính thức.',
    ],
  },
];

export const WikiPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WIKI_ENTRIES;
    return WIKI_ENTRIES.filter((e) =>
      `${e.section} ${e.title} ${e.summary} ${e.points.join(' ')}`.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#174A91]">NEXA Knowledge Base</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">NEXA Wiki</h1>
          <p className="mt-1 text-sm text-[#55627A]">
            Tài liệu tra cứu chính sách vận hành, danh mục ROAR Coffee, bảo mật và cấu hình hệ thống.
          </p>
        </div>
        <Link to="/help" className="min-h-[40px] inline-flex items-center rounded-xl border border-[#D4DBE7] bg-white px-4 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]">
          Trung tâm trợ giúp
        </Link>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-2xl border border-[#DCE2EC] bg-white px-3.5 py-1.5">
        <Search className="h-4 w-4 shrink-0 text-[#55627A]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm trong Wiki: ROAR, Zalo, tồn kho, nexalife.vn, rollback..."
          aria-label="Tìm kiếm trong NEXA Wiki"
          className="min-h-[42px] w-full bg-transparent text-sm text-[#0A1D4F] focus:outline-none"
        />
      </div>

      <div className="mt-6 space-y-4">
        {filtered.map((entry) => (
          <article key={entry.id} className="rounded-2xl border border-[#E4E8F0] bg-white p-5 sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#174A91]">{entry.section}</p>
            <h2 className="mt-1 text-lg font-bold text-[#0A1D4F]">{entry.title}</h2>
            <p className="mt-1.5 text-sm text-[#55627A]">{entry.summary}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#0F1C3A] sm:text-sm">
              {entry.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[#E4E8F0] bg-white p-8 text-center text-sm text-[#55627A]">
            Không tìm thấy mục Wiki phù hợp với “{query}”.
          </div>
        )}
      </div>
    </div>
  );
};
