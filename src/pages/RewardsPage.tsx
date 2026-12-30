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

export const RewardsPage: React.FC = () => {
  const { user, api, notify, locale } = useNexa();
  const [data, setData] = useState<RewardResp | null>(null);
  const [refCode, setRefCode] = useState('');
  const [simOrder, setSimOrder] = useState(500000);
  const [simConsumer, setSimConsumer] = useState(1);
  const [simF1, setSimF1] = useState(0);
  const [simF2, setSimF2] = useState(0);
  const [simResult, setSimResult] = useState<{ contributionMargin: number; totalRewardObligation: number; budgetWarning: string | null } | null>(null);

  useEffect(() => {
    if (!user) return;
    void api<RewardResp>('/api/rewards/ledger').then((res) => {
      if (res.ok) setData(res.data);
    });
  }, [user, api]);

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

          {/* Referral F1/F2 Opt-in */}
          <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <h2 className="text-base font-bold text-[#0A1D4F]">Chia sẻ tự nguyện (Tối đa F1–F2)</h2>
              <p className="mt-1 text-xs text-[#55627A]">
                Không thưởng chỉ từ đăng ký hoặc tuyển người. Không có tầng F3–F9.
              </p>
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
                  F2 giả định (%)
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

      {/* Locked Coin Notice */}
      <div className="mt-8 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5 text-xs text-[#55627A]">
        <strong className="text-[#0A1D4F]">NEXA Coin & Rút tiền: ĐANG KHÓA (LOCKED).</strong>{' '}
        Mọi tỷ lệ trong hồ sơ cũ (6%/2%, 8% F1, 4–15%, 35%/24 tháng) chỉ được lưu ở trạng thái tham khảo HISTORICAL — không cộng dồn và không có hiệu lực tài chính.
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
