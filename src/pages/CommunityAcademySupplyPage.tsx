import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Heart, LogOut, MapPin, Shield, Trash2, Truck } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { UserProfile, UserRole, WarehouseHub } from '../shared/types.ts';
import { ShareButton } from '../components/ShareButton.tsx';
import {
  CustomerConnectPanel,
  IntelligentOnboardingCard,
  LinkedIdentitiesCard,
  OneTouchAuthPanel,
} from '../components/CustomerConnectPanel.tsx';

export const CommunityPage: React.FC = () => {
  const { bootstrap, user, api, notify, locale } = useNexa();
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);

  const rsvp = async (eventId: string) => {
    if (!user) {
      notify('Vui lòng đăng nhập hoặc chọn Persona để đăng ký tham gia sự kiện DEMO.', 'info');
      return;
    }
    const res = await api<{ ok?: boolean }>(`/api/community/events/${eventId}/register`, { method: 'POST' });
    if (res.ok) {
      setRegisteredIds((prev) => [...prev, eventId]);
      notify('Đã đăng ký tham gia tự nguyện (miễn phí).', 'success');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#168744]">NEXA Community & Impact</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">Hoạt động cộng đồng & Đào tạo</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#55627A]">
            Tài trợ dự kiến từ một phần lợi nhuận thương mại thực tế đủ điều kiện (tỷ lệ trích chưa chốt). Không bắt buộc mua hàng hay tuyển người để tham gia.
          </p>
        </div>
        <Link to="/academy" className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-[#D4DBE7] px-4 text-xs font-semibold text-[#0A1D4F] whitespace-nowrap">
          <BookOpen className="h-4 w-4" /> Mở NEXA Academy
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {(bootstrap?.communityEvents || []).map((ev) => {
          const joined = registeredIds.includes(ev.id);
          return (
            <div key={ev.id} className="flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <div>
                <p className="text-xs font-medium text-[#55627A]">{ev.dateLabel} · {ev.locationLabel}</p>
                <h2 className="mt-2 text-lg font-bold text-[#0A1D4F]">{ev.titleVi}</h2>
                <p className="mt-2 text-sm text-[#55627A]">{ev.descriptionVi}</p>
                <p className="mt-3 text-xs text-[#55627A] tabular-nums">
                  Dự toán mô phỏng: {formatVnd(ev.estimatedBudgetVnd, locale)} · Đã đăng ký mẫu: {ev.registeredCountDemo}/{ev.capacity}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-3 border-t border-[#E4E8F0] pt-4">
                <button
                  type="button"
                  disabled={joined || ev.status === 'DRAFT'}
                  onClick={() => void rsvp(ev.id)}
                  className="min-h-[42px] flex-1 rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white disabled:bg-[#C5CFE0]"
                >
                  {joined ? 'Đã đăng ký (Miễn phí)' : ev.status === 'DRAFT' ? 'Bản nháp chờ duyệt' : 'Đăng ký tự nguyện (DEMO)'}
                </button>
                <ShareButton title={ev.titleVi} path="/community" compact />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AcademyPage: React.FC = () => {
  const { bootstrap, notify } = useNexa();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold text-[#174A91]">NEXA Academy</p>
      <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">Tài liệu hướng dẫn & Kiểm tra nhanh</h1>
      <div className="mt-6 space-y-6">
        {(bootstrap?.academy || []).map((course) => {
          const picked = selectedAnswers[course.id];
          const isCorrect = picked === course.quiz.correctIndex;
          return (
            <div key={course.id} className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <p className="text-xs text-[#55627A]">{course.durationMinutes} phút · Đối tượng: {course.audience}</p>
              <h2 className="mt-1 text-lg font-bold text-[#0A1D4F]">{course.titleVi}</h2>
              <div className="mt-4 space-y-3 border-t border-[#E4E8F0] pt-4">
                {course.lessons.map((l) => (
                  <div key={l.id}>
                    <h3 className="text-sm font-semibold text-[#0A1D4F]">{l.titleVi}</h3>
                    <p className="mt-0.5 text-sm text-[#55627A]">{l.bodyVi}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl bg-[#F7F8FA] p-4">
                <p className="text-xs font-bold text-[#0A1D4F]">Câu hỏi nhanh: {course.quiz.questionVi}</p>
                <div className="mt-2.5 flex flex-col gap-2">
                  {course.quiz.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedAnswers((prev) => ({ ...prev, [course.id]: idx }));
                        if (idx === course.quiz.correctIndex) notify('Chính xác!', 'success');
                      }}
                      className={`min-h-[40px] rounded-xl border px-3.5 text-left text-xs font-medium ${
                        picked === idx
                          ? idx === course.quiz.correctIndex
                            ? 'border-[#168744] bg-[#168744]/10 text-[#168744]'
                            : 'border-[#ED2532] bg-[#ED2532]/10 text-[#ED2532]'
                          : 'border-[#D4DBE7] bg-white text-[#0A1D4F]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {picked !== undefined && (
                  <p className={`mt-2 text-xs font-semibold ${isCorrect ? 'text-[#168744]' : 'text-[#ED2532]'}`}>
                    {isCorrect ? 'Bạn đã hiểu đúng nguyên tắc cốt lõi của NEXA.' : 'Chưa đúng — hãy xem lại bài học phía trên.'}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface SupplyOverviewData {
  suppliers: Array<{
    id: string;
    name: string;
    region: string;
    status: string;
    contractStatus: string;
    priceListStatus?: string;
    legalDocsStatus?: string;
  }>;
  warehouses: WarehouseHub[];
  skus: { id: string; skuCode: string; productName: string; label: string; stockQty: number; reservedQty: number }[];
  movements: { id: string; skuCode: string; hubCode: string; type: string; qtyDelta: number; ref: string; createdAt: string }[];
}

export const SupplyWarehousePage: React.FC = () => {
  const { user, api, notify } = useNexa();
  const [data, setData] = useState<SupplyOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await api<SupplyOverviewData & { message?: string }>('/api/supply/overview');
    if (res.ok) {
      setData(res.data);
      setError(null);
    } else {
      setError(res.data.message || 'Cần quyền supplier, warehouse hoặc admin để truy cập.');
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const inboundOne = async (skuId: string) => {
    const res = await api('/api/warehouse/movement', {
      method: 'POST',
      body: JSON.stringify({ skuId, hubCode: 'HUB-HCM-01', type: 'INBOUND', qtyDelta: 10, ref: `PO-DEMO-${Date.now().toString().slice(-4)}` }),
    });
    if (res.ok) {
      notify('Đã nhập thêm +10 tồn kho DEMO.', 'success');
      void load();
    } else {
      notify('Không có quyền hoặc thao tác không hợp lệ.', 'error');
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Truck className="mx-auto h-8 w-8 text-[#55627A]" />
        <h1 className="mt-3 text-xl font-bold text-[#0A1D4F]">Cổng Nhà cung cấp & Kho vận (403)</h1>
        <p className="mt-2 text-sm text-[#55627A]">{error}</p>
        <Link to="/account" className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">
          Chuyển sang persona Kho / NCC
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0A1D4F]">Supply & Warehouse Portal (DEMO)</h1>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(data?.warehouses || []).map((w) => (
          <div key={w.id} className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
            <p className="font-mono-tabular text-xs font-bold text-[#174A91]">{w.code}</p>
            <p className="mt-1 text-base font-bold text-[#0A1D4F]">{w.name}</p>
            <p className="mt-1 text-xs text-[#55627A] tabular-nums">Sử dụng: {w.capacityPct}% · Adapter 3PL: thủ công DEMO</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[#E4E8F0] bg-white p-4">
        <h2 className="text-sm font-bold text-[#0A1D4F]">Danh bạ Supplier Hub Hệ sinh thái ({data?.suppliers?.length || 0})</h2>
        <p className="mt-0.5 text-xs text-[#55627A]">Không tự bịa MOQ, liên hệ hay chiết khấu. Các trường chưa xác minh giữ trạng thái chờ duyệt.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-[#55627A]">
              <tr>
                <th className="px-3 py-2">Nhà cung cấp</th>
                <th className="px-3 py-2">Khu vực</th>
                <th className="px-3 py-2">Hồ sơ pháp lý</th>
                <th className="px-3 py-2">Bảng giá sỉ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E8F0]">
              {(data?.suppliers || []).slice(0, 12).map((sup) => (
                <tr key={sup.id}>
                  <td className="px-3 py-2 font-semibold text-[#0A1D4F]">{sup.name}</td>
                  <td className="px-3 py-2 text-[#55627A]">{sup.region}</td>
                  <td className="px-3 py-2 text-[#55627A]">{sup.legalDocsStatus || sup.status}</td>
                  <td className="px-3 py-2 text-[#92400E]">{sup.priceListStatus || sup.contractStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E4E8F0] bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-xs text-[#55627A]">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Sản phẩm</th>
              <th className="px-4 py-3 text-right">Tồn kho</th>
              <th className="px-4 py-3 text-right">Đang giữ</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E8F0]">
            {(data?.skus || []).slice(0, 14).map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-mono-tabular text-xs font-semibold">{s.skuCode}</td>
                <td className="px-4 py-3 text-xs font-medium text-[#0A1D4F]">{s.productName} ({s.label})</td>
                <td className="px-4 py-3 text-right font-mono-tabular">{s.stockQty}</td>
                <td className="px-4 py-3 text-right font-mono-tabular text-[#174A91]">{s.reservedQty}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => void inboundOne(s.id)} className="rounded-lg border border-[#D4DBE7] px-2.5 py-1 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]">
                    +10 Nhập kho
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const HelpCenterPage: React.FC = () => {
  const { bootstrap, user, api, notify } = useNexa();
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Vui lòng đăng nhập để gửi phiếu hỗ trợ.', 'info');
      return;
    }
    const res = await api('/api/support/tickets', {
      method: 'POST',
      body: JSON.stringify({ category: 'other', subject, message: msg }),
    });
    if (res.ok) {
      notify('Đã tạo phiếu hỗ trợ thành công.', 'success');
      setSubject('');
      setMsg('');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0A1D4F]">Trung tâm Trợ giúp & Chính sách</h1>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link to="/about" className="rounded-xl border border-[#E4E8F0] bg-white p-3.5 text-xs font-bold text-[#0A1D4F] hover:border-[#174A91]">Giới thiệu NEXA</Link>
        <Link to="/wiki" className="rounded-xl border border-[#E4E8F0] bg-white p-3.5 text-xs font-bold text-[#0A1D4F] hover:border-[#174A91]">NEXA Wiki</Link>
        <Link to="/shop/roar-coffee" className="rounded-xl border border-[#E4E8F0] bg-white p-3.5 text-xs font-bold text-[#0A1D4F] hover:border-[#174A91]">ROAR Coffee</Link>
        <Link to="/account" className="rounded-xl border border-[#E4E8F0] bg-white p-3.5 text-xs font-bold text-[#0A1D4F] hover:border-[#174A91]">Tài khoản & Đồng ý</Link>
      </div>
      <div className="mt-6 space-y-4">
        {(bootstrap?.faqs || []).map((f) => (
          <div key={f.id} className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
            <h2 className="text-sm font-bold text-[#0A1D4F]">{f.questionVi}</h2>
            <p className="mt-1.5 text-sm text-[#55627A]">{f.answerVi}</p>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="mt-8 space-y-3 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
        <h2 className="text-base font-bold text-[#0A1D4F]">Gửi yêu cầu hỗ trợ / khiếu nại</h2>
        <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Tiêu đề ngắn..." className="min-h-[42px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm" />
        <textarea required value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} placeholder="Mô tả vấn đề cần hỗ trợ..." className="w-full rounded-xl border border-[#D4DBE7] bg-white p-3 text-sm" />
        <button type="submit" className="min-h-[44px] rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white">Gửi phiếu hỗ trợ</button>
      </form>
    </div>
  );
};

const ADDRESS_BOOK_KEY = 'nexa_saved_addresses_v1';
const WISHLIST_KEY = 'nexa_roar_wishlist_v1';

interface SavedAddressItem {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  detail: string;
  isDefault: boolean;
}

const SavedAddressesAndWishlist: React.FC = () => {
  const { bootstrap, notify, locale } = useNexa();
  const [addresses, setAddresses] = useState<SavedAddressItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(ADDRESS_BOOK_KEY);
      return raw ? (JSON.parse(raw) as SavedAddressItem[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [label, setLabel] = useState('Nhà riêng');
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [detail, setDetail] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(ADDRESS_BOOK_KEY, JSON.stringify(addresses));
    } catch {
      // Ignore quota errors
    }
  }, [addresses]);

  const addAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim() || !phone.trim() || !detail.trim()) return;
    const item: SavedAddressItem = {
      id: `addr-${Date.now()}`,
      label: label.trim() || 'Địa chỉ',
      recipient: recipient.trim(),
      phone: phone.trim(),
      detail: detail.trim(),
      isDefault: addresses.length === 0,
    };
    setAddresses((prev) => [item, ...prev]);
    setRecipient('');
    setPhone('');
    setDetail('');
    setAdding(false);
    notify('Đã lưu địa chỉ trên thiết bị (chưa đồng bộ cloud).', 'success');
  };

  const removeAddress = (id: string) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return next;
    });
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const removeWishlist = (productId: string) => {
    const next = wishlistIds.filter((id) => id !== productId);
    setWishlistIds(next);
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const savedProducts = (bootstrap?.products || []).filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Saved Addresses */}
      <section className="rounded-2xl border border-[#E4E8F0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#174A91]" />
            <h3 className="text-base font-bold text-[#0A1D4F]">Sổ địa chỉ nhận hàng</h3>
          </div>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="text-xs font-semibold text-[#174A91] hover:underline"
          >
            {adding ? 'Đóng' : '+ Thêm địa chỉ'}
          </button>
        </div>
        <p className="mt-1 text-[11px] text-[#55627A]">
          Lưu cục bộ trên thiết bị này; sẽ đồng bộ tài khoản sau khi kết nối Supabase.
        </p>

        {adding && (
          <form onSubmit={addAddress} className="mt-3 space-y-2.5 rounded-xl bg-[#F7F8FA] p-3.5">
            <div className="grid grid-cols-2 gap-2">
              <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Nhãn (Nhà/Văn phòng)" className="min-h-[40px] rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs" />
              <input required value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Người nhận" className="min-h-[40px] rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs" />
            </div>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" className="min-h-[40px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs" />
            <input required value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Số nhà, đường, phường, quận, tỉnh/TP" className="min-h-[40px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs" />
            <button type="submit" className="min-h-[40px] w-full rounded-xl bg-[#0A1D4F] text-xs font-semibold text-white">
              Lưu địa chỉ
            </button>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="mt-3 text-xs text-[#55627A]">Chưa có địa chỉ nào được lưu.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {addresses.map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-[#E4E8F0] p-3 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-[#0A1D4F]">
                    {a.label} · {a.recipient}
                    {a.isDefault && <span className="ml-2 rounded bg-[#168744]/10 px-1.5 py-0.5 text-[10px] text-[#168744]">Mặc định</span>}
                  </p>
                  <p className="mt-0.5 text-[#55627A]">{a.phone}</p>
                  <p className="mt-0.5 text-[#55627A]">{a.detail}</p>
                  {!a.isDefault && (
                    <button type="button" onClick={() => setDefaultAddress(a.id)} className="mt-1 font-semibold text-[#174A91] hover:underline">
                      Đặt làm mặc định
                    </button>
                  )}
                </div>
                <button type="button" aria-label="Xóa địa chỉ" onClick={() => removeAddress(a.id)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#55627A] hover:bg-[#F0F3F8] hover:text-[#ED2532]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Wishlist */}
      <section className="rounded-2xl border border-[#E4E8F0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-[#ED2532]" />
            <h3 className="text-base font-bold text-[#0A1D4F]">Sản phẩm yêu thích ({savedProducts.length})</h3>
          </div>
          <Link to="/shop/roar-coffee" className="text-xs font-semibold text-[#174A91] hover:underline">
            Xem ROAR Coffee
          </Link>
        </div>
        {savedProducts.length === 0 ? (
          <p className="mt-3 text-xs text-[#55627A]">
            Chưa có sản phẩm yêu thích. Chạm biểu tượng trái tim trên gian hàng ROAR Coffee để lưu lại.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {savedProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E8F0] p-3 text-xs">
                <Link to={`/products/${p.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-bold text-[#0A1D4F] hover:text-[#174A91]">{p.nameVi}</p>
                  <p className="mt-0.5 font-semibold text-[#5C341D] tabular-nums">{formatVnd(p.skus[0].priceVnd, locale)}</p>
                </Link>
                <button type="button" aria-label="Bỏ yêu thích" onClick={() => removeWishlist(p.id)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#ED2532] hover:bg-[#FEE2E2]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const { bootstrap, user, demoLogin, register, login, logout, switchRole, api, setUserDirect, notify } = useNexa();
  const [authTab, setAuthTab] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    const res =
      authTab === 'register'
        ? await register({ name, email, password })
        : await login(email, password);
    if (!res.ok) setErrMsg(res.error || 'Chưa thành công.');
  };

  const toggleConsent = async (key: keyof UserProfile['consents']) => {
    if (!user) return;
    const res = await api<{ user: UserProfile }>('/api/account/consents', {
      method: 'PATCH',
      body: JSON.stringify({ [key]: !user.consents[key] }),
    });
    if (res.ok) {
      setUserDirect(res.data.user);
      notify('Đã cập nhật tùy chọn quyền riêng tư.', 'success');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">NEXA Life ID — Tài khoản cá nhân</h1>
        <p className="text-xs text-[#55627A]">Dùng nút cài app ở thanh đầu trang để thêm vào màn hình chính.</p>
      </div>

      {user ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold text-[#174A91]">
                  {user.isDemo ? 'DEMO PERSONA' : 'TÀI KHOẢN'} · Vai trò đang dùng: {user.activeRole}
                </p>
                <span className="rounded-lg bg-[#0A1D4F] px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[#D6A532]">
                  {user.nexaId}
                </span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#0A1D4F]">{user.name}</h2>
              <p className="text-xs text-[#55627A]">{user.email} · Mã giới thiệu mẫu: {user.referralCode}</p>
              {user.isOwnerBootstrap && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#B87A14]">
                  <Shield className="h-3.5 w-3.5" /> Trạng thái Owner: {user.ownerVerificationStatus}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-4 text-xs font-semibold text-[#0A1D4F]"
            >
              <LogOut className="h-4 w-4" /> Đăng xuất
            </button>
          </div>

          {/* Multi-role switcher */}
          {user.roles.length > 1 && (
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
              <p className="text-xs font-semibold text-[#0A1D4F]">Chuyển vai trò đã được cấp (kiểm tra quyền phía server)</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {user.roles.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => void switchRole(r as UserRole)}
                    className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold ${
                      user.activeRole === r ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#0A1D4F]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Account Links */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Link to="/orders" className="rounded-2xl border border-[#E4E8F0] bg-white p-4 text-sm font-bold text-[#0A1D4F] hover:border-[#174A91]">Đơn hàng & Mua lại</Link>
            <Link to="/rewards" className="rounded-2xl border border-[#E4E8F0] bg-white p-4 text-sm font-bold text-[#0A1D4F] hover:border-[#174A91]">Quyền lợi & Điểm</Link>
            <Link to="/partners" className="rounded-2xl border border-[#E4E8F0] bg-white p-4 text-sm font-bold text-[#0A1D4F] hover:border-[#174A91]">Gian hàng NEXA Shop</Link>
            <Link to="/supplier" className="rounded-2xl border border-[#E4E8F0] bg-white p-4 text-sm font-bold text-[#0A1D4F] hover:border-[#174A91]">Kho vận / NCC</Link>
          </div>
          {user.roles.some((r) => ['superadmin', 'admin', 'finance'].includes(r)) && (
            <Link to="/admin" className="flex items-center justify-between rounded-2xl bg-[#0A1D4F] p-5 text-white">
              <div>
                <p className="text-xs text-[#D6A532]">Khu vực quản trị</p>
                <p className="mt-0.5 text-base font-bold">Mở NEXA Admin OS, Growth & Owner Setup</p>
              </div>
              <CheckCircle2 className="h-6 w-6 text-[#D6A532]" />
            </Link>
          )}

          {/* Intelligent Onboarding, Linked Identities & Customer Connect */}
          <IntelligentOnboardingCard />
          <LinkedIdentitiesCard />
          <CustomerConnectPanel />

          {/* Consent Manager */}
          <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
            <h3 className="text-base font-bold text-[#0A1D4F]">Quản lý quyền riêng tư (Consent)</h3>
            <div className="mt-4 divide-y divide-[#E4E8F0] text-sm">
              {[
                { key: 'referralAttribution' as const, label: 'Cho phép gắn nguồn giới thiệu F1–F2 tự nguyện' },
                { key: 'analytics' as const, label: 'Cho phép đo lường trải nghiệm ẩn danh' },
                { key: 'reorderReminders' as const, label: 'Nhắc lịch mua lại định kỳ (opt-in)' },
                { key: 'marketing' as const, label: 'Nhận thông báo chương trình cộng đồng / ưu đãi' },
              ].map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center justify-between gap-4 py-3">
                  <span className="text-[#0A1D4F]">{item.label}</span>
                  <input type="checkbox" checked={user.consents[item.key]} onChange={() => void toggleConsent(item.key)} className="h-5 w-5 accent-[#0A1D4F]" />
                </label>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* One-Touch Auth (Honest NOT_CONFIGURED guards + Guest Mode) */}
            <div className="lg:col-span-7">
              <OneTouchAuthPanel />
            </div>

            {/* Demo Persona Switcher (PREVIEW_DEMO only — customer/creator only) */}
            <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6 lg:col-span-5">
              <p className="text-xs font-semibold text-[#174A91]">Chỉ bật trong môi trường PREVIEW_DEMO</p>
              <h2 className="mt-1 text-lg font-bold text-[#0A1D4F]">Trải nghiệm nhanh theo khách hàng mẫu</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#55627A]">
                Chỉ cung cấp persona khách hàng/creator mẫu. Tài khoản Owner và Admin bị khóa khỏi chế độ demo — chỉ cấp quyền sau xác thực máy chủ.
              </p>
              <div className="mt-4 space-y-2.5">
                {(bootstrap?.demoPersonas || []).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => void demoLogin(p.id)}
                    className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#D4DBE7] bg-white px-4 text-left text-sm transition hover:border-[#0A1D4F] active:scale-[0.99]"
                  >
                    <div>
                      <p className="font-bold text-[#0A1D4F]">{p.name}</p>
                      <p className="text-[11px] text-[#55627A]">{p.roles.join(' · ')}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#174A91]">Vào thử</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Standard Register / Login (Optional fallback in local dev) */}
          <details className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
            <summary className="cursor-pointer text-sm font-bold text-[#0A1D4F]">
              Tùy chọn bổ sung: Đăng ký / Đăng nhập bằng email & mật khẩu (không bắt buộc)
            </summary>
            <div className="mt-4 max-w-md">
              <div className="flex gap-2 rounded-xl bg-[#F0F3F8] p-1">
                <button type="button" onClick={() => setAuthTab('register')} className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold ${authTab === 'register' ? 'bg-white text-[#0A1D4F] shadow-sm' : 'text-[#55627A]'}`}>Đăng ký mới</button>
                <button type="button" onClick={() => setAuthTab('login')} className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold ${authTab === 'login' ? 'bg-white text-[#0A1D4F] shadow-sm' : 'text-[#55627A]'}`}>Đăng nhập</button>
              </div>
              <form onSubmit={handleAuth} className="mt-4 space-y-3">
                {authTab === 'register' && (
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ và tên" className="min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                )}
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mật khẩu (tối thiểu 6 ký tự)" className="min-h-[44px] w-full rounded-xl border border-[#D4DBE7] px-3 text-sm" />
                {errMsg && <p className="text-xs font-semibold text-[#ED2532]">{errMsg}</p>}
                <button type="submit" className="min-h-[44px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white">
                  {authTab === 'register' ? 'Tạo tài khoản (quyền customer)' : 'Đăng nhập'}
                </button>
              </form>
            </div>
          </details>
        </div>
      )}

      <SavedAddressesAndWishlist />
    </div>
  );
};
