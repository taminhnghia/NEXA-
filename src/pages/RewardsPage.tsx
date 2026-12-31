import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { RewardLedgerEntry, RewardPolicyDraft } from '../shared/types.ts';
import { DemoQrGraphic, ShareButton } from '../components/ShareButton.tsx';

interface RewardResp {
  pending: number;
  available: number;
  redeemed: number;
  expired: number;
  reversed: number;
  entries: RewardLedgerEntry[];
  policies: RewardPolicyDraft[];
  disclaimer: string;
}

interface AffiliateResp {
  summary: {
    totalDirectReferrals: number;
    transactingCustomersDemo: number;
    repeatPurchaseRatePctDemo: number;
    pendingCommissionDemoVnd: number;
    confirmedCommissionDemoVnd: number;
    realPayoutVnd: number;
  };
  membershipTiersDraft: Array<{ tier: string; labelVi: string; thresholdVnd: number; benefitPct: number; status: string }>;
  commissionRulesDraft: Array<{ id: string; policyVersion: string; ratePct: number; status: string; noteVi: string }>;
  incomeGuaranteeDisclaimerVi: string;
}

interface LegacyProfileResp {
  profile: {
    status: string;
    nomination: {
      fullName: string;
      relationship: string;
      contactMask: string;
      confersLegalInheritance: false;
    } | null;
    rightsSeparation: {
      earnedAndConfirmedDemoVnd: number;
      unpaidPendingDemoVnd: number;
      futureEligibleNoteVi: string;
      operationalRightsNoteVi: string;
    };
    legalStatus: 'DRAFT_DISABLED';
  };
  legacyTransferEnabled: false;
  disclaimerVi: string;
}

interface OneIdResp {
  oneId: {
    nexaId: string;
    capabilities: string[];
    requiresAffiliateForBuying: false;
  };
  attribution: {
    f1DirectEdges: unknown[];
    f2DataOnlyEdges: unknown[];
    f2CommercialEnabled: false;
    policyNoteVi: string;
  };
  wallet: {
    pendingVnd: number;
    availableVnd: number;
    settledVnd: number;
    adjustedVnd: number;
    isEWallet: false;
    isPaymentInstrument: false;
    tokenIssued: 0;
    coinIssued: 0;
    disclaimerVi: string;
  };
}

export const RewardsPage: React.FC = () => {
  const { user, api, notify, locale } = useNexa();
  const [data, setData] = useState<RewardResp | null>(null);
  const [affiliate, setAffiliate] = useState<AffiliateResp | null>(null);
  const [refCode, setRefCode] = useState('');
  const [simOrder, setSimOrder] = useState(500000);
  const [simConsumer, setSimConsumer] = useState(1);
  const [simF1, setSimF1] = useState(0);
  const [simF2, setSimF2] = useState(0);
  const [simResult, setSimResult] = useState<{ contributionMargin: number; totalRewardObligation: number; budgetWarning: string | null } | null>(null);
  const [legacy, setLegacy] = useState<LegacyProfileResp | null>(null);
  const [legName, setLegName] = useState('');
  const [legRel, setLegRel] = useState('Người thân');
  const [legContact, setLegContact] = useState('');
  const [legAccepted, setLegAccepted] = useState(false);
  const [oneId, setOneId] = useState<OneIdResp | null>(null);

  useEffect(() => {
    if (!user) return;
    void api<RewardResp>('/api/rewards/ledger').then((res) => {
      if (res.ok) setData(res.data);
    });
    void api<AffiliateResp>('/api/affiliate/dashboard').then((res) => {
      if (res.ok) setAffiliate(res.data);
    });
    void api<LegacyProfileResp>('/api/legacy/profile').then((res) => {
      if (res.ok) setLegacy(res.data);
    });
    void api<OneIdResp>('/api/account/one-id').then((res) => {
      if (res.ok) setOneId(res.data);
    });
  }, [user, api]);

  const submitLegacyNomination = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<{ profile: LegacyProfileResp['profile']; message?: string }>('/api/legacy/nominate', {
      method: 'POST',
      body: JSON.stringify({
        fullName: legName,
        relationship: legRel,
        contactValue: legContact,
        legalNoticeAccepted: legAccepted,
      }),
    });
    if (res.ok) {
      setLegacy((prev) => (prev ? { ...prev, profile: res.data.profile } : prev));
      setLegName('');
      setLegContact('');
      setLegAccepted(false);
      notify('Đã lưu chỉ định nháp (KHÔNG xác lập quyền thừa kế pháp lý).', 'success');
    } else {
      notify(res.data.message || 'Cần xác nhận thông báo pháp lý.', 'error');
    }
  };

  const runSim = async () => {
    const res = await api<{ contributionMargin: number; totalRewardObligation: number; budgetWarning: string | null }>(
      '/api/rewards/simulate',
      {
        method: 'POST',
        body: JSON.stringify({ orderVnd: simOrder, consumerRatePct: simConsumer, f1RatePct: simF1, f2RatePct: simF2, cogsPct: 72 }),
      },
    );
    if (res.ok) setSimResult(res.data);
  };

  const submitReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<{ message?: string }>('/api/referrals/attribute', {
      method: 'POST',
      body: JSON.stringify({ referralCode: refCode }),
    });
    if (res.ok) {
      notify('Đã ghi nhận nguồn giới thiệu tự nguyện (giới hạn F1–F2).', 'success');
      setRefCode('');
    } else {
      notify(res.data.message || 'Từ chối ghi nhận.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#B87A14]">NEXA Reward Intelligence · Sổ cái bất biến</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            Quyền lợi tiêu dùng (MÔ PHỎNG)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#55627A]">
            {data?.disclaimer || 'Điểm Point chưa có giá trị tiền tệ và không rút tiền mặt. F2, chuyển đổi Coin và Token mặc định KHÓA.'}
          </p>
        </div>
        <Link to="/roadmap/digital-economy" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] px-4 text-xs font-semibold text-[#0A1D4F] whitespace-nowrap">
          <Lock className="h-3.5 w-3.5" /> Lộ trình Token 100M (LOCKED)
        </Link>
      </div>

      {!user ? (
        <div className="mt-6 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
          <p className="text-sm font-semibold text-[#0A1D4F]">Đăng nhập hoặc chọn Persona để xem sổ cái điểm DEMO cá nhân.</p>
          <Link to="/account" className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">
            Đến trang Cá nhân
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
            {[
              { label: 'Khả dụng (DEMO)', value: data?.available ?? 0, color: '#168744' },
              { label: 'Chờ xác nhận', value: data?.pending ?? 0, color: '#174A91' },
              { label: 'Đã đổi', value: data?.redeemed ?? 0, color: '#55627A' },
              { label: 'Hết hạn', value: data?.expired ?? 0, color: '#76849C' },
              { label: 'Đã đảo / Thu hồi', value: data?.reversed ?? 0, color: '#ED2532' },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
                <p className="text-xs text-[#55627A]">{card.label}</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold" style={{ color: card.color }}>
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Ledger Table */}
          <section className="mt-8">
            <h2 className="text-lg font-bold text-[#0A1D4F]">Sổ cái chi tiết — "Vì sao có điểm này?"</h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E4E8F0] bg-white">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-xs text-[#55627A]">
                  <tr>
                    <th className="px-4 py-3">Nguồn / Mã đơn</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Phiên bản policy</th>
                    <th className="px-4 py-3">Giải thích</th>
                    <th className="px-4 py-3 text-right">Điểm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E8F0]">
                  {(data?.entries || []).map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-3 font-mono-tabular text-xs font-semibold text-[#0A1D4F]">{e.sourceRef}</td>
                      <td className="px-4 py-3 text-xs font-medium">{e.status}</td>
                      <td className="px-4 py-3 font-mono-tabular text-xs text-[#55627A]">{e.policyVersion}</td>
                      <td className="px-4 py-3 text-xs text-[#55627A]">{e.reasonVi}</td>
                      <td className={`px-4 py-3 text-right font-mono-tabular font-bold ${e.direction === 'CREDIT' ? 'text-[#168744]' : 'text-[#ED2532]'}`}>
                        {e.direction === 'CREDIT' ? '+' : '−'}{e.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* V3.6 Lifetime Affiliate (Direct F1 Only · F2 Disabled) */}
          <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <h2 className="text-base font-bold text-[#0A1D4F]">Lifetime Affiliate (Chỉ F1 trực tiếp · F2 DISABLED)</h2>
              <p className="mt-1 text-xs text-[#55627A]">
                {affiliate?.incomeGuaranteeDisclaimerVi || 'Không thưởng tuyển người đơn thuần. F2, thưởng hệ thống và chi trả thật đều đang tắt.'}
              </p>
              {affiliate && (
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#F7F8FA] p-3 text-center text-xs tabular-nums">
                  <div><p className="text-[10px] text-[#55627A]">Giới thiệu F1</p><p className="font-bold text-[#0A1D4F]">{affiliate.summary.totalDirectReferrals}</p></div>
                  <div><p className="text-[10px] text-[#55627A]">Chờ duyệt (DEMO)</p><p className="font-bold text-[#174A91]">{formatVnd(affiliate.summary.pendingCommissionDemoVnd, locale)}</p></div>
                  <div><p className="text-[10px] text-[#55627A]">Chi trả thật</p><p className="font-bold text-[#ED2532]">0 ₫ (KHÓA)</p></div>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-5">
                <DemoQrGraphic code={`ref:${user.referralCode}`} label={user.referralCode} size={112} />
                <div className="space-y-3">
                  <p className="font-mono-tabular text-lg font-bold text-[#0A1D4F]">{user.referralCode}</p>
                  <ShareButton title={`Khám phá NEXA (Mã mẫu: ${user.referralCode})`} path={`/start?ref=${user.referralCode}`} />
                </div>
              </div>
              <form onSubmit={submitReferral} className="mt-5 flex gap-2 border-t border-[#E4E8F0] pt-4">
                <input
                  value={refCode}
                  onChange={(e) => setRefCode(e.target.value)}
                  placeholder="Nhập mã người giới thiệu (test cycle/self)"
                  className="min-h-[42px] flex-1 rounded-xl border border-[#D4DBE7] px-3 text-xs"
                />
                <button type="submit" className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white whitespace-nowrap">
                  Gắn nguồn
                </button>
              </form>
            </div>

            {/* Sandbox Draft Simulator */}
            <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
              <h2 className="text-base font-bold text-[#0A1D4F]">Mô phỏng ngân sách (MINH HỌA — CHƯA ÁP DỤNG)</h2>
              <p className="mt-1 text-xs text-[#55627A]">
                Kiểm định biên đóng góp trước khi đề xuất bất kỳ tỷ lệ thưởng nào. Không ghi vào số dư thật.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <label>
                  Giá trị đơn (VND)
                  <input type="number" value={simOrder} onChange={(e) => setSimOrder(Number(e.target.value))} className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5 tabular-nums" />
                </label>
                <label>
                  Point tiêu dùng (%)
                  <input type="number" step="0.5" value={simConsumer} onChange={(e) => setSimConsumer(Number(e.target.value))} className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5 tabular-nums" />
                </label>
                <label>
                  F1 giả định (%)
                  <input type="number" step="0.5" value={simF1} onChange={(e) => setSimF1(Number(e.target.value))} className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5 tabular-nums" />
                </label>
                <label>
                  F2 mô phỏng (DISABLED thực tế)
                  <input type="number" step="0.5" value={simF2} onChange={(e) => setSimF2(Number(e.target.value))} className="mt-1 min-h-[38px] w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5 tabular-nums" />
                </label>
              </div>
              <button type="button" onClick={() => void runSim()} className="mt-4 min-h-[40px] rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white">
                Tính thử Contribution Margin
              </button>
              {simResult && (
                <div className="mt-4 rounded-xl bg-white p-3 text-xs tabular-nums">
                  <p>Nghĩa vụ điểm giả định: <strong>{formatVnd(simResult.totalRewardObligation, locale)}</strong></p>
                  <p className="mt-1">Biên đóng góp còn lại: <strong className={simResult.contributionMargin < 0 ? 'text-[#ED2532]' : 'text-[#168744]'}>{formatVnd(simResult.contributionMargin, locale)}</strong></p>
                  {simResult.budgetWarning && <p className="mt-1 font-semibold text-[#ED2532]">{simResult.budgetWarning}</p>}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* V3.6 Reward Final Draft Table */}
      {affiliate && (
        <section className="mt-8 rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0A1D4F]">Bảng tham chiếu Hạng thành viên (Reward Final · DRAFT_PENDING_APPROVAL)</h2>
            <span className="rounded bg-[#ED2532]/10 px-2 py-0.5 text-[10px] font-bold text-[#ED2532]">CHƯA ÁP DỤNG</span>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-[#55627A]">
                <tr>
                  <th className="px-3 py-2">Hạng</th>
                  <th className="px-3 py-2 text-right">Ngưỡng tham chiếu</th>
                  <th className="px-3 py-2 text-right">Tỷ lệ tham chiếu</th>
                  <th className="px-3 py-2">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F0]">
                {affiliate.membershipTiersDraft.map((m) => (
                  <tr key={m.tier}>
                    <td className="px-3 py-2 font-semibold text-[#0A1D4F]">{m.labelVi}</td>
                    <td className="px-3 py-2 text-right font-mono-tabular">{formatVnd(m.thresholdVnd, locale)}</td>
                    <td className="px-3 py-2 text-right font-mono-tabular font-bold text-[#174A91]">{m.benefitPct}%</td>
                    <td className="px-3 py-2 text-[#55627A]">{m.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* V3.9 ONE ID, F1/F2 Separation & NEXA Wallet Audit Ledger */}
      {user && oneId && (
        <section className="mt-8 rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0A1D4F]">NEXA ONE ID &amp; Sổ cái quyền lợi nội bộ ({oneId.oneId.nexaId})</h2>
              <p className="mt-0.5 text-xs text-[#55627A]">
                Vai trò đồng thời: <strong>{oneId.oneId.capabilities.join(' · ')}</strong> (không bắt buộc đăng ký Affiliate để mua sắm)
              </p>
            </div>
            <span className="rounded bg-[#174A91]/10 px-2 py-0.5 text-[10px] font-bold text-[#174A91]">
              F2_COMMERCIAL_ENABLED=false
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
            <div className="rounded-xl bg-[#F7F8FA] p-3">
              <p className="text-[#55627A]">Chờ xác nhận</p>
              <p className="mt-1 font-mono-tabular font-bold text-[#0A1D4F]">{formatVnd(oneId.wallet.pendingVnd, locale)}</p>
            </div>
            <div className="rounded-xl bg-[#F7F8FA] p-3">
              <p className="text-[#55627A]">Khả dụng (nội bộ)</p>
              <p className="mt-1 font-mono-tabular font-bold text-[#168744]">{formatVnd(oneId.wallet.availableVnd, locale)}</p>
            </div>
            <div className="rounded-xl bg-[#F7F8FA] p-3">
              <p className="text-[#55627A]">Đã thanh toán</p>
              <p className="mt-1 font-mono-tabular font-bold text-[#0A1D4F]">{formatVnd(oneId.wallet.settledVnd, locale)}</p>
            </div>
            <div className="rounded-xl bg-[#F7F8FA] p-3">
              <p className="text-[#55627A]">Đã điều chỉnh / hoàn</p>
              <p className="mt-1 font-mono-tabular font-bold text-[#ED2532]">{formatVnd(oneId.wallet.adjustedVnd, locale)}</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-[#55627A]">
            Quan hệ dữ liệu: <strong>{oneId.attribution.f1DirectEdges.length}</strong> F1 trực tiếp · <strong>{oneId.attribution.f2DataOnlyEdges.length}</strong> F2 (chỉ lưu quan hệ, không hưởng hoa hồng thương mại). {oneId.wallet.disclaimerVi}
          </p>
        </section>
      )}

      {/* V3.7 Legacy Rights Engine (DRAFT_DISABLED) */}
      {user && legacy && (
        <section className="mt-8 rounded-2xl border border-[#E4E8F0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0A1D4F]">Quyền lợi kế thừa / Legacy Rights</h2>
              <p className="mt-0.5 text-xs text-[#55627A]">Trạng thái hồ sơ: <strong>{legacy.profile.status}</strong></p>
            </div>
            <span className="rounded bg-[#ED2532]/10 px-2 py-0.5 text-[10px] font-bold text-[#ED2532]">
              Transfer: DISABLED · DRAFT_DISABLED
            </span>
          </div>
          <p className="mt-2 rounded-xl bg-[#F7F8FA] p-3 text-xs text-[#55627A]">{legacy.disclaimerVi}</p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-[#E4E8F0] p-3">
              <p className="text-[#55627A]">Đã xác nhận (DEMO tách biệt)</p>
              <p className="mt-1 font-mono-tabular font-bold text-[#0A1D4F]">{formatVnd(legacy.profile.rightsSeparation.earnedAndConfirmedDemoVnd, locale)}</p>
            </div>
            <div className="rounded-xl border border-[#E4E8F0] p-3">
              <p className="text-[#55627A]">Chờ xử lý (DEMO tách biệt)</p>
              <p className="mt-1 font-mono-tabular font-bold text-[#0A1D4F]">{formatVnd(legacy.profile.rightsSeparation.unpaidPendingDemoVnd, locale)}</p>
            </div>
          </div>
          {legacy.profile.nomination && (
            <p className="mt-3 text-xs text-[#168744]">
              Đã ghi nhận người thụ hưởng dự kiến: <strong>{legacy.profile.nomination.fullName}</strong> ({legacy.profile.nomination.relationship}, {legacy.profile.nomination.contactMask}) — chưa có hiệu lực chuyển giao pháp lý.
            </p>
          )}
          <form onSubmit={submitLegacyNomination} className="mt-4 space-y-2.5 text-xs">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input required placeholder="Họ tên người thụ hưởng dự kiến *" value={legName} onChange={(e) => setLegName(e.target.value)} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
              <input required placeholder="Mối quan hệ *" value={legRel} onChange={(e) => setLegRel(e.target.value)} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
              <input required placeholder="SĐT/Email liên hệ (sẽ che mờ) *" value={legContact} onChange={(e) => setLegContact(e.target.value)} className="min-h-[38px] rounded-lg border border-[#D4DBE7] px-3" />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#55627A]">
              <input type="checkbox" checked={legAccepted} onChange={(e) => setLegAccepted(e.target.checked)} className="mt-0.5 accent-[#0A1D4F]" />
              <span>Tôi hiểu việc chỉ định này chỉ mang tính ghi nhận nháp, không tự động chuyển giao mật khẩu, dữ liệu khách hàng hay xác lập quyền thừa kế pháp lý.</span>
            </label>
            <button type="submit" disabled={!legAccepted} className="min-h-[38px] rounded-xl bg-[#0A1D4F] px-4 font-semibold text-white disabled:opacity-45">
              Lưu chỉ định nháp
            </button>
          </form>
        </section>
      )}

      {/* Locked Coin Notice */}
      <div className="mt-8 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5 text-xs text-[#55627A]">
        <strong className="text-[#0A1D4F]">NEXA Coin, F2, Rút tiền & Legacy Transfer: ĐANG KHÓA (DISABLED).</strong>{' '}
        Mọi tỷ lệ trong hồ sơ cũ (5%/6%/8%/12% F1, Member→Super VIP) chỉ lưu ở trạng thái DRAFT_PENDING_APPROVAL — không cộng dồn và không có hiệu lực tài chính.
      </div>
    </div>
  );
};

export const DigitalEconomyRoadmapPage: React.FC = () => (
  <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <p className="text-xs font-semibold text-[#ED2532]">Phase 3 · RESEARCH_LOCKED</p>
    <h1 className="mt-1 text-3xl font-extrabold text-[#0A1D4F]">Lộ trình Kinh tế số & NEXA Token</h1>
    <p className="mt-3 text-sm leading-relaxed text-[#55627A]">
      Định hướng nghiên cứu dài hạn của TIM đặt trần tổng cung tối đa <strong>100.000.000 NEXA Token</strong>. Đây <strong>không</strong> phải 100 triệu Token đã phát hành, chưa phải tài sản đầu tư và chưa có chính sách chuyển đổi Point/Coin được phê duyệt.
    </p>
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
        <p className="text-xs text-[#55627A]">Trần tổng cung định hướng</p>
        <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-[#0A1D4F]">100.000.000</p>
      </div>
      <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
        <p className="text-xs text-[#55627A]">Đã phát hành thật (Issued)</p>
        <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-[#168744]">0</p>
      </div>
      <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
        <p className="text-xs text-[#55627A]">Trạng thái chuyển đổi / giao dịch</p>
        <p className="mt-2 text-lg font-extrabold text-[#ED2532]">LOCKED</p>
      </div>
    </div>
    <p className="mt-6 rounded-xl border border-[#E4E8F0] bg-white p-4 text-xs leading-relaxed text-[#55627A]">
      Không có ví crypto, không có nút mua/bán/staking/buyback/ICO, không cam kết tăng giá hay thanh khoản. Mọi thử nghiệm số học đều tách biệt trong /admin/token-lab bằng đơn vị DEMO dành riêng cho quản trị viên.
    </p>
  </div>
);
