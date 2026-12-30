import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Link2,
  Mail,
  MessageSquare,
  ShieldAlert,
  Smartphone,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useNexa } from '../lib/context.tsx';
import type {
  AuthProviderId,
  AuthProviderStatus,
  CommunicationPreferences,
  ConnectChannel,
  ConnectTopic,
  NotificationLogEntry,
  UserProfile,
} from '../shared/types.ts';

const NEED_OPTIONS: { id: NonNullable<UserProfile['primaryNeed']>; label: string; desc: string }[] = [
  { id: 'family', label: 'Gia đình', desc: 'Gạo, sữa, bếp & chăm sóc nhà' },
  { id: 'personal', label: 'Cá nhân', desc: 'Tối giản, đồ uống & cá nhân' },
  { id: 'office', label: 'Văn phòng', desc: 'Pantry, cà phê & giấy ăn' },
  { id: 'student_room', label: 'Khu trọ', desc: 'Combo tiết kiệm theo đơn vị' },
];

const TOPIC_ITEMS: { key: ConnectTopic; label: string; note: string; zaloTag: 'TRANSACTION' | 'CUSTOMER_CARE' | 'PROMOTION' }[] = [
  { key: 'welcome', label: 'Tin nhắn chào mừng', note: 'Hướng dẫn NEXA ID & quyền riêng tư', zaloTag: 'CUSTOMER_CARE' },
  { key: 'orderUpdates', label: 'Xác nhận & trạng thái đơn hàng', note: 'Cập nhật giao nhận thiết yếu', zaloTag: 'TRANSACTION' },
  { key: 'personalizedOffers', label: 'Ưu đãi phù hợp nhu cầu', note: 'Chỉ gửi khi bật đồng ý riêng', zaloTag: 'PROMOTION' },
  { key: 'reorderReminders', label: 'Nhắc mua lại sản phẩm định kỳ', note: 'Theo chu kỳ tiêu dùng gia đình', zaloTag: 'CUSTOMER_CARE' },
  { key: 'rewardsUpdates', label: 'Điểm thưởng & quyền lợi thành viên', note: 'Minh bạch sổ cái mô phỏng', zaloTag: 'CUSTOMER_CARE' },
  { key: 'communityUpdates', label: 'Thông báo hoạt động cộng đồng', note: 'Workshop miễn phí & môi trường', zaloTag: 'PROMOTION' },
];

const STATUS_BADGE: Record<NotificationLogEntry['deliveryStatus'], { label: string; tone: string }> = {
  SIMULATED_IN_APP: { label: 'Gửi mô phỏng (In-App)', tone: 'bg-[#168744]/10 text-[#168744]' },
  OPENED: { label: 'Đã mở', tone: 'bg-[#174A91]/10 text-[#174A91]' },
  REPLIED: { label: 'Đã phản hồi', tone: 'bg-[#0A1D4F]/10 text-[#0A1D4F]' },
  BLOCKED_NO_CONSENT: { label: 'Chặn — thiếu đồng ý', tone: 'bg-[#ED2532]/10 text-[#ED2532]' },
  BLOCKED_UNSUBSCRIBED: { label: 'Chặn — đã hủy đăng ký', tone: 'bg-[#ED2532]/10 text-[#ED2532]' },
  BLOCKED_FREQ_CAP: { label: 'Chặn — đạt trần tuần', tone: 'bg-[#D6A532]/20 text-[#9A6B0A]' },
  BLOCKED_GATE_LOCKED: { label: 'Chặn — cổng gửi thật khóa', tone: 'bg-[#F0F3F8] text-[#55627A]' },
};

export const OneTouchAuthPanel: React.FC = () => {
  const { notify } = useNexa();
  const [providers, setProviders] = useState<AuthProviderStatus[]>([]);
  const [phoneInput, setPhoneInput] = useState('');
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [activePrompt, setActivePrompt] = useState<'phone_otp' | 'email_otp' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<AuthProviderId | null>(null);

  useEffect(() => {
    void fetch('/api/auth/providers')
      .then((r) => r.json())
      .then((d: { providers?: AuthProviderStatus[] }) => {
        if (d.providers) setProviders(d.providers);
      })
      .catch(() => {});
  }, []);

  const triggerProvider = async (id: AuthProviderId) => {
    setFeedback(null);
    if (id === 'guest') {
      notify('Bạn đang ở chế độ Guest Mode — mua sắm & lập giỏ hàng ngay không cần tài khoản.', 'info');
      return;
    }
    if (id === 'phone_otp') {
      setActivePrompt((p) => (p === 'phone_otp' ? null : 'phone_otp'));
      return;
    }
    if (id === 'email_otp') {
      setActivePrompt((p) => (p === 'email_otp' ? null : 'email_otp'));
      return;
    }
    setBusyId(id);
    try {
      const endpoint = id === 'zalo' ? '/api/auth/zalo/start' : '/api/auth/google/start';
      const res = await fetch(endpoint, { method: id === 'zalo' ? 'GET' : 'POST' });
      const data = (await res.json()) as { message?: string; authorizeUrl?: string; requiredEnvKeys?: string[] };
      if (!res.ok) {
        const keys = data.requiredEnvKeys?.length ? ` (Cần cấu hình: ${data.requiredEnvKeys.join(', ')})` : '';
        setFeedback(`${data.message || 'Dịch vụ chưa sẵn sàng.'}${keys}`);
        return;
      }
      if (data.authorizeUrl) {
        window.location.href = data.authorizeUrl;
      }
    } catch {
      setFeedback('Không thể kiểm tra trạng thái nhà cung cấp xác thực.');
    } finally {
      setBusyId(null);
    }
  };

  const submitOtpRequest = async (e: React.FormEvent, mode: 'phone_otp' | 'email_otp') => {
    e.preventDefault();
    setFeedback(null);
    setBusyId(mode);
    try {
      const url = mode === 'phone_otp' ? '/api/auth/otp/phone/request' : '/api/auth/otp/email/request';
      const body = mode === 'phone_otp' ? { phone: phoneInput } : { email: emailOtpInput };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { message?: string; requiredEnvKeys?: string[] };
      const keys = data.requiredEnvKeys?.length ? ` (Cần cấu hình: ${data.requiredEnvKeys.join(', ')})` : '';
      setFeedback(`${data.message || 'Dịch vụ OTP chưa sẵn sàng.'}${keys}`);
    } catch {
      setFeedback('Không thể gửi yêu cầu OTP lúc này.');
    } finally {
      setBusyId(null);
    }
  };

  const getIcon = (id: AuthProviderId) => {
    if (id === 'google') return <Sparkles className="h-4 w-4 text-[#174A91]" />;
    if (id === 'zalo') return <MessageSquare className="h-4 w-4 text-[#174A91]" />;
    if (id === 'phone_otp') return <Smartphone className="h-4 w-4 text-[#168744]" />;
    if (id === 'email_otp') return <Mail className="h-4 w-4 text-[#0A1D4F]" />;
    return <UserCheck className="h-4 w-4 text-[#55627A]" />;
  };

  return (
    <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
      <p className="text-xs font-semibold text-[#174A91]">One-Touch Authentication</p>
      <h2 className="mt-1 text-lg font-bold text-[#0A1D4F]">Đăng nhập không mật khẩu (khi thực sự cần)</h2>
      <p className="mt-1 text-xs leading-relaxed text-[#55627A]">
        Không bắt buộc tạo mật khẩu. Các phương thức chưa kết nối khóa dịch vụ hiển thị rõ trạng thái{' '}
        <span className="font-semibold text-[#0A1D4F]">NOT_CONFIGURED</span> và tuyệt đối không giả lập đăng nhập thành công.
      </p>

      <div className="mt-4 space-y-2.5">
        {providers.map((p) => {
          const ready = p.status === 'READY_GUEST' || p.status === 'CONFIGURED';
          return (
            <button
              key={p.id}
              type="button"
              disabled={busyId === p.id}
              onClick={() => void triggerProvider(p.id)}
              className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-[#D4DBE7] bg-white px-4 py-2.5 text-left transition hover:border-[#0A1D4F] active:scale-[0.99] disabled:opacity-60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F3F8]">
                  {getIcon(p.id)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0A1D4F]">{p.labelVi}</p>
                  <p className="truncate text-[11px] text-[#55627A]">{p.officialFlowNote}</p>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                  ready ? 'bg-[#168744]/10 text-[#168744]' : 'bg-[#F0F3F8] text-[#55627A]'
                }`}
              >
                {p.status === 'READY_GUEST' ? 'Sẵn sàng' : p.status === 'CONFIGURED' ? 'Đã cấu hình' : 'Chưa cấu hình'}
              </span>
            </button>
          );
        })}
      </div>

      {activePrompt === 'phone_otp' && (
        <form onSubmit={(e) => void submitOtpRequest(e, 'phone_otp')} className="mt-3 flex flex-wrap gap-2 rounded-xl bg-[#F7F8FA] p-3">
          <input
            required
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="Nhập SĐT (VD: 0901234567)"
            className="min-h-[40px] flex-1 rounded-lg border border-[#D4DBE7] bg-white px-3 text-xs"
          />
          <button type="submit" disabled={busyId === 'phone_otp'} className="min-h-[40px] rounded-lg bg-[#0A1D4F] px-4 text-xs font-semibold text-white">
            Kiểm tra & Gửi OTP
          </button>
        </form>
      )}

      {activePrompt === 'email_otp' && (
        <form onSubmit={(e) => void submitOtpRequest(e, 'email_otp')} className="mt-3 flex flex-wrap gap-2 rounded-xl bg-[#F7F8FA] p-3">
          <input
            required
            type="email"
            value={emailOtpInput}
            onChange={(e) => setEmailOtpInput(e.target.value)}
            placeholder="Nhập email nhận Magic Link / OTP"
            className="min-h-[40px] flex-1 rounded-lg border border-[#D4DBE7] bg-white px-3 text-xs"
          />
          <button type="submit" disabled={busyId === 'email_otp'} className="min-h-[40px] rounded-lg bg-[#0A1D4F] px-4 text-xs font-semibold text-white">
            Kiểm tra & Gửi liên kết
          </button>
        </form>
      )}

      {feedback && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D6A532]/40 bg-[#D6A532]/10 p-3 text-xs text-[#0A1D4F]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6B0A]" />
          <p>{feedback}</p>
        </div>
      )}
    </div>
  );
};

export const IntelligentOnboardingCard: React.FC = () => {
  const { user, bootstrap, api, setUserDirect, notify } = useNexa();
  const [selectedNeed, setSelectedNeed] = useState<UserProfile['primaryNeed']>(user?.primaryNeed || 'family');
  const [selectedCats, setSelectedCats] = useState<string[]>(user?.preferredCategories || []);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const toggleCat = (slug: string) => {
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((c) => c !== slug) : prev.length < 5 ? [...prev, slug] : prev,
    );
  };

  const saveProfile = async (markComplete: boolean) => {
    setSaving(true);
    const res = await api<{ user: UserProfile }>('/api/account/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        primaryNeed: selectedNeed,
        preferredCategories: selectedCats,
        onboardingCompleted: markComplete,
      }),
    });
    setSaving(false);
    if (res.ok && res.data.user) {
      setUserDirect(res.data.user);
      notify(markComplete ? 'Đã lưu cá nhân hóa theo nhu cầu.' : 'Đã bỏ qua — bạn có thể hoàn thiện sau.', 'success');
    } else {
      notify('Không thể cập nhật hồ sơ.', 'error');
    }
  };

  return (
    <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#168744]">Intelligent Onboarding</p>
          <h3 className="text-base font-bold text-[#0A1D4F]">Cá nhân hóa trải nghiệm (có thể hoàn thiện sau)</h3>
        </div>
        {user.onboardingCompleted && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#168744]">
            <CheckCircle2 className="h-4 w-4" /> Đã thiết lập
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {NEED_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setSelectedNeed(opt.id)}
            className={`rounded-xl border p-3 text-left transition ${
              selectedNeed === opt.id ? 'border-[#0A1D4F] bg-[#0A1D4F]/5' : 'border-[#E4E8F0] bg-white hover:border-[#174A91]'
            }`}
          >
            <p className="text-sm font-bold text-[#0A1D4F]">{opt.label}</p>
            <p className="mt-0.5 text-[11px] text-[#55627A]">{opt.desc}</p>
          </button>
        ))}
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-[#55627A]">Nhóm hàng quan tâm (tối đa 5):</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(bootstrap?.categories || []).map((c) => {
            const active = selectedCats.includes(c.slug);
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => toggleCat(c.slug)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  active ? 'border-[#174A91] bg-[#174A91] text-white' : 'border-[#D4DBE7] bg-white text-[#0A1D4F]'
                }`}
              >
                {c.nameVi}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveProfile(true)}
          className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white disabled:opacity-60"
        >
          Lưu sở thích mua sắm
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveProfile(false)}
          className="min-h-[42px] rounded-xl border border-[#D4DBE7] bg-white px-4 text-xs font-semibold text-[#55627A]"
        >
          Hoàn thiện sau
        </button>
      </div>
    </section>
  );
};

export const LinkedIdentitiesCard: React.FC = () => {
  const { user, api, notify } = useNexa();
  const [data, setData] = useState<{ nexaId: string; linkedIdentities: NonNullable<UserProfile['linkedIdentities']>; providers: AuthProviderStatus[] } | null>(null);
  const [linkMsg, setLinkMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void api<{ nexaId: string; linkedIdentities: NonNullable<UserProfile['linkedIdentities']>; providers: AuthProviderStatus[] }>('/api/account/identities').then((r) => {
      if (r.ok) setData(r.data);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const requestLink = async (provider: Exclude<AuthProviderId, 'guest'>) => {
    setLinkMsg(null);
    const res = await api<{ message?: string }>('/api/account/identities/link-request', {
      method: 'POST',
      body: JSON.stringify({ provider }),
    });
    if (!res.ok) {
      setLinkMsg(res.data.message || 'Cần cấu hình dịch vụ xác thực trước khi liên kết.');
      return;
    }
    notify('Đã khởi tạo yêu cầu xác minh.', 'info');
  };

  if (!user) return null;

  return (
    <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-[#174A91]" />
        <h3 className="text-base font-bold text-[#0A1D4F]">Đồng bộ phương thức đăng nhập</h3>
      </div>
      <p className="mt-1 text-xs text-[#55627A]">
        Tài khoản NEXA ID <span className="font-mono-tabular font-bold text-[#0A1D4F]">{data?.nexaId || user.nexaId}</span> chỉ gộp thêm danh tính sau khi xác minh quyền sở hữu phía máy chủ.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {(data?.providers || []).filter((p) => p.id !== 'guest').map((p) => {
          const linked = (data?.linkedIdentities || []).find((li) => li.provider === p.id);
          return (
            <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="truncate font-bold text-[#0A1D4F]">{p.labelVi}</p>
                <p className="truncate text-[11px] text-[#55627A]">
                  {linked ? `Đã gắn: ${linked.verifiedLabel}` : 'Chưa liên kết'}
                </p>
              </div>
              {linked ? (
                <span className="shrink-0 font-semibold text-[#168744]">OK</span>
              ) : (
                <button
                  type="button"
                  onClick={() => void requestLink(p.id as Exclude<AuthProviderId, 'guest'>)}
                  className="shrink-0 rounded-lg border border-[#D4DBE7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0A1D4F]"
                >
                  Liên kết
                </button>
              )}
            </div>
          );
        })}
      </div>

      {linkMsg && <p className="mt-3 text-xs font-medium text-[#9A6B0A]">{linkMsg}</p>}
    </section>
  );
};

export const CustomerConnectPanel: React.FC = () => {
  const { user, api, notify } = useNexa();
  const [prefs, setPrefs] = useState<CommunicationPreferences | null>(null);
  const [outboundGate, setOutboundGate] = useState(false);
  const [messages, setMessages] = useState<NotificationLogEntry[]>([]);
  const [testChannel, setTestChannel] = useState<ConnectChannel>('zalo_oa');
  const [testTopic, setTestTopic] = useState<ConnectTopic>('personalizedOffers');
  const [busy, setBusy] = useState(false);

  const loadConnect = useCallback(async () => {
    if (!user) return;
    const [pRes, mRes] = await Promise.all([
      api<{ preferences: CommunicationPreferences; outboundGateEnabled: boolean }>('/api/connect/preferences'),
      api<{ messages: NotificationLogEntry[] }>('/api/connect/messages'),
    ]);
    if (pRes.ok) {
      setPrefs(pRes.data.preferences);
      setOutboundGate(pRes.data.outboundGateEnabled);
    }
    if (mRes.ok) {
      setMessages(mRes.data.messages || []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    void loadConnect();
  }, [loadConnect]);

  const patchPrefs = async (payload: Partial<CommunicationPreferences>) => {
    setBusy(true);
    const res = await api<{ preferences: CommunicationPreferences }>('/api/connect/preferences', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setBusy(false);
    if (res.ok) {
      setPrefs(res.data.preferences);
      notify('Đã lưu tùy chọn NEXA Customer Connect.', 'success');
    } else {
      notify('Không thể cập nhật tùy chọn nhận tin.', 'error');
    }
  };

  const unsubscribeAll = async () => {
    setBusy(true);
    const res = await api<{ preferences: CommunicationPreferences }>('/api/connect/unsubscribe', { method: 'POST' });
    setBusy(false);
    if (res.ok) {
      setPrefs(res.data.preferences);
      notify('Đã hủy đăng ký toàn bộ thông báo khuyến mãi & CSKH.', 'info');
    }
  };

  const runPreview = async () => {
    setBusy(true);
    const topicMeta = TOPIC_ITEMS.find((t) => t.key === testTopic);
    const res = await api<{ entry: NotificationLogEntry }>('/api/connect/preview', {
      method: 'POST',
      body: JSON.stringify({
        channel: testChannel,
        topic: testTopic,
        zaloTemplateTag: testChannel === 'zalo_oa' ? topicMeta?.zaloTag || 'CUSTOMER_CARE' : undefined,
      }),
    });
    setBusy(false);
    if (res.ok && res.data.entry) {
      setMessages((prev) => [res.data.entry, ...prev]);
      notify(`Kết quả kiểm tra: ${res.data.entry.deliveryStatus}`, res.data.entry.deliveryStatus === 'SIMULATED_IN_APP' ? 'success' : 'info');
    }
  };

  if (!user || !prefs) return null;

  return (
    <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#174A91]" />
            <h3 className="text-base font-bold text-[#0A1D4F]">NEXA Customer Connect — Kênh & Đồng ý nhận tin</h3>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#55627A]">
            Cung cấp email hoặc số điện thoại <strong>không đồng nghĩa</strong> với việc đồng ý nhận tin quảng cáo trên Zalo OA.
            Cổng gửi tin thật (Zalo / Email): <span className="font-semibold text-[#ED2532]">{outboundGate ? 'ON' : 'ĐANG KHÓA (chờ TIM duyệt)'}</span>.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void unsubscribeAll()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#ED2532]/40 bg-[#ED2532]/5 px-3.5 text-xs font-semibold text-[#ED2532]"
        >
          <XCircle className="h-3.5 w-3.5" /> Hủy đăng ký tất cả
        </button>
      </div>

      {/* Channels */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-3.5 text-xs">
          <div>
            <p className="font-bold text-[#0A1D4F]">Thông báo trong ứng dụng</p>
            <p className="text-[11px] text-[#55627A]">Mô phỏng an toàn</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.channels.inApp}
            disabled={busy}
            onChange={(e) => void patchPrefs({ channels: { ...prefs.channels, inApp: e.target.checked } })}
            className="h-5 w-5 accent-[#0A1D4F]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-3.5 text-xs">
          <div>
            <p className="font-bold text-[#0A1D4F]">Email</p>
            <p className="text-[11px] text-[#55627A]">Cổng gửi thật đang khóa</p>
          </div>
          <input
            type="checkbox"
            checked={prefs.channels.email}
            disabled={busy}
            onChange={(e) => void patchPrefs({ channels: { ...prefs.channels, email: e.target.checked } })}
            className="h-5 w-5 accent-[#0A1D4F]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#174A91]/30 bg-[#174A91]/5 p-3.5 text-xs">
          <div>
            <p className="font-bold text-[#0A1D4F]">Zalo OA / ZBS (Opt-in riêng)</p>
            <p className="text-[11px] text-[#55627A]">
              {prefs.channels.zaloOa && prefs.zaloOaConsentAt ? 'Đã ghi nhận đồng ý' : 'Chưa đồng ý nhận qua Zalo'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.channels.zaloOa}
            disabled={busy}
            onChange={(e) => void patchPrefs({ channels: { ...prefs.channels, zaloOa: e.target.checked } })}
            className="h-5 w-5 accent-[#174A91]"
          />
        </label>
      </div>

      {/* Topics */}
      <div className="divide-y divide-[#E4E8F0] rounded-xl border border-[#E4E8F0] px-4">
        {TOPIC_ITEMS.map((item) => (
          <label key={item.key} className="flex cursor-pointer items-center justify-between gap-3 py-3 text-xs">
            <div>
              <p className="font-bold text-[#0A1D4F]">{item.label}</p>
              <p className="text-[11px] text-[#55627A]">{item.note} · Tag ZBS: {item.zaloTag}</p>
            </div>
            <input
              type="checkbox"
              checked={prefs.topics[item.key]}
              disabled={busy}
              onChange={(e) => void patchPrefs({ topics: { ...prefs.topics, [item.key]: e.target.checked } })}
              className="h-5 w-5 accent-[#168744]"
            />
          </label>
        ))}
      </div>

      {/* Frequency Cap */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F7F8FA] p-4 text-xs">
        <div>
          <p className="font-bold text-[#0A1D4F]">Giới hạn tần suất nhận tin</p>
          <p className="text-[11px] text-[#55627A]">Tối đa {prefs.maxMessagesPerWeek} tin/tuần (tự chặn khi vượt trần)</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={7}
            value={prefs.maxMessagesPerWeek}
            onChange={(e) => setPrefs({ ...prefs, maxMessagesPerWeek: Number(e.target.value) })}
            onMouseUp={() => void patchPrefs({ maxMessagesPerWeek: prefs.maxMessagesPerWeek })}
            onTouchEnd={() => void patchPrefs({ maxMessagesPerWeek: prefs.maxMessagesPerWeek })}
            className="w-32 accent-[#0A1D4F]"
          />
          <span className="w-14 text-right font-mono-tabular font-bold text-[#0A1D4F]">
            {prefs.maxMessagesPerWeek}/tuần
          </span>
        </div>
      </div>

      {/* Simulator Tester */}
      <div className="rounded-xl border border-dashed border-[#D4DBE7] bg-[#F7F8FA] p-4">
        <p className="text-xs font-bold text-[#0A1D4F]">Kiểm thử quy tắc chặn gửi tin (Không gọi API ngoài)</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <select
            value={testChannel}
            onChange={(e) => setTestChannel(e.target.value as ConnectChannel)}
            className="min-h-[38px] rounded-lg border border-[#D4DBE7] bg-white px-3 text-xs font-semibold"
          >
            <option value="in_app">In-App</option>
            <option value="email">Email (Gate Locked)</option>
            <option value="zalo_oa">Zalo OA / ZBS</option>
          </select>
          <select
            value={testTopic}
            onChange={(e) => setTestTopic(e.target.value as ConnectTopic)}
            className="min-h-[38px] flex-1 rounded-lg border border-[#D4DBE7] bg-white px-3 text-xs"
          >
            {TOPIC_ITEMS.map((t) => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy}
            onClick={() => void runPreview()}
            className="min-h-[38px] rounded-lg bg-[#0A1D4F] px-4 text-xs font-semibold text-white"
          >
            Thử gửi xem trước
          </button>
        </div>
      </div>

      {/* History Log */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wide text-[#55627A]">Lịch sử gửi & kiểm soát đồng ý</h4>
        {messages.length === 0 ? (
          <p className="mt-2 text-xs text-[#76849C]">Chưa có bản ghi thông báo nào.</p>
        ) : (
          <div className="mt-2.5 divide-y divide-[#E4E8F0] rounded-xl border border-[#E4E8F0]">
            {messages.slice(0, 10).map((m) => {
              const badge = STATUS_BADGE[m.deliveryStatus] || { label: m.deliveryStatus, tone: 'bg-[#F0F3F8] text-[#55627A]' };
              return (
                <div key={m.id} className="p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[#0A1D4F]">{m.title}</p>
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${badge.tone}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[#55627A]">{m.reason}</p>
                  <p className="mt-1 font-mono-tabular text-[11px] text-[#76849C]">
                    {m.channel.toUpperCase()} · {m.topic}{m.zaloTemplateTag ? ` · ${m.zaloTemplateTag}` : ''} · {m.createdAt.slice(0, 16).replace('T', ' ')}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
