import React, { useEffect, useState } from 'react';
import {
  Download,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import { AdminContentPimTab } from '../components/AdminContentPimTab.tsx';
import type {
  AuditEvent,
  CommunityFundLedgerEntry,
  CommunityFundRequest,
  FeatureFlags,
  GrowthCampaign,
  GrowthMetricDef,
  NexaShop,
  PartnerApplication,
  RewardPolicyDraft,
  TokenLabState,
} from '../shared/types.ts';

interface AdminOverviewData {
  mode: string;
  kpiDemo: {
    totalSkus: number;
    ordersCount: number;
    gmvVnd: number;
    cogsVnd: number;
    grossMarginPct: number | null;
    pendingShops: number;
    pendingPartnerApps: number;
    openTickets: number;
  };
  flags: FeatureFlags;
  auditEvents: AuditEvent[];
  shops: NexaShop[];
  partnerApplications: PartnerApplication[];
  rewardPolicies: RewardPolicyDraft[];
}

interface ReadinessData {
  appMode: string;
  readyForProduction: boolean;
  checkedAt: string;
  gates: Record<string, { status: string; note: string; ownerEmail?: string }>;
  ownerMatrix: { layer: string; target: string; status: string; evidence: string }[];
}

interface ConnectAnalytics {
  totalUsersDemo: number;
  inAppOptIn: number;
  emailOptIn: number;
  zaloOaOptIn: number;
  unsubscribedCount: number;
  totalMessagesLogged: number;
  simulatedSent: number;
  blockedNoConsent: number;
  blockedFreqCap: number;
  blockedGateLocked: number;
  blockedUnsubscribed: number;
  zaloOaConfigured: boolean;
  lifecycleOutboundEnabled: boolean;
}

export const AdminPage: React.FC<{ subRoute: string }> = ({ subRoute }) => {
  const { user, token, api, notify, locale, refreshBootstrap } = useNexa();
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [growth, setGrowth] = useState<{ metrics: GrowthMetricDef[]; campaigns: GrowthCampaign[]; connectAnalytics?: ConnectAnalytics; modeLabel: string } | null>(null);
  const [fund, setFund] = useState<{ balance: { allocated: number; committed: number; disbursed: number; available: number }; ledger: CommunityFundLedgerEntry[]; requests: CommunityFundRequest[]; policyNote: string } | null>(null);
  const [tokenLab, setTokenLab] = useState<TokenLabState | null>(null);
  const [readiness, setReadiness] = useState<ReadinessData | null>(null);
  const [catalogSync, setCatalogSync] = useState<{
    status: string;
    totals?: {
      products: number;
      skus: number;
      realSourceProducts: number;
      demoProducts: number;
      comingSoonProducts: number;
      missingImageRealProducts: number;
    };
    blockers?: string[];
    brands?: Array<{
      brandId: string;
      brandName: string;
      productCount: number;
      skuCount: number;
      status?: string;
      resolvedImages?: number;
      unresolvedImages?: number;
    }>;
  } | null>(null);
  const [controlCenter, setControlCenter] = useState<{
    version: string;
    domains: {
      products: { totalProducts: number; totalSkus: number; onlinPdfSkuCount: number; onlinHistoricalPriceSeparated: boolean; realMissingThumbnailCount: number };
      legalEntities: Array<{ id: string; legalName: string; taxCode: string | null; brandIds: string[]; supplierIds: string[]; verificationStatus: string }>;
      suppliersCount: number;
      stores: { totalShops: number; pendingReview: number };
      referrals: { f1EdgesCount: number; disputesOpenCount: number; f2CommercialEnabled: boolean };
      orders: { retailOrdersDemoCount: number; purchaseOrdersDraftCount: number };
      inventory: { warehousesCount: number; movementsCount: number };
      rewardsAndReconciliation: { commissionLedgerCount: number; rewardPoliciesDraftCount: number; realPayoutVnd: number };
      complianceGates: Record<string, boolean>;
      auditLogsCount: number;
    };
  } | null>(null);
  const [denied, setDenied] = useState<string | null>(null);

  // Token Lab sim form
  const [tlType, setTlType] = useState<'ALLOCATE_POOL' | 'SIM_MINT' | 'SIM_REDEEM' | 'SIM_BURN'>('ALLOCATE_POOL');
  const [tlPool, setTlPool] = useState('Community & Consumer Study Pool (DEMO)');
  const [tlAmt, setTlAmt] = useState(1000000);

  // Fund request form
  const [frTitle, setFrTitle] = useState('');
  const [frAmt, setFrAmt] = useState(2500000);

  const loadAll = async () => {
    setDenied(null);
    const res = await api<AdminOverviewData & { message?: string }>('/api/admin/overview');
    if (!res.ok) {
      setDenied(res.data.message || 'Cần vai trò Quản trị (Admin / Super Admin / Finance) để truy cập.');
      return;
    }
    setOverview(res.data);

    const [gRes, fRes, tRes, cRes, ccRes] = await Promise.all([
      api<{ metrics: GrowthMetricDef[]; campaigns: GrowthCampaign[]; connectAnalytics?: ConnectAnalytics; modeLabel: string }>('/api/admin/growth'),
      api<{ balance: { allocated: number; committed: number; disbursed: number; available: number }; ledger: CommunityFundLedgerEntry[]; requests: CommunityFundRequest[]; policyNote: string }>('/api/community/fund'),
      api<TokenLabState>('/api/admin/token-lab'),
      api<NonNullable<typeof catalogSync>>('/api/catalog/sync-status'),
      api<NonNullable<typeof controlCenter>>('/api/admin/control-center'),
    ]);
    if (gRes.ok) setGrowth(gRes.data);
    if (fRes.ok) setFund(fRes.data);
    if (tRes.ok) setTokenLab(tRes.data);
    if (cRes.ok) setCatalogSync(cRes.data);
    if (ccRes.ok) setControlCenter(ccRes.data);

    if (user?.roles.includes('superadmin')) {
      const rRes = await api<ReadinessData>('/api/admin/setup');
      if (rRes.ok) setReadiness(rRes.data);
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, subRoute]);

  if (!user || denied) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#ED2532]" />
        <h1 className="mt-3 text-xl font-bold text-[#0A1D4F]">Khu vực Quản trị được bảo vệ (403)</h1>
        <p className="mt-2 text-sm text-[#55627A]">
          {denied || 'Vui lòng đăng nhập bằng tài khoản có thẩm quyền (hoặc persona Owner Preview trong môi trường DEMO).'}
        </p>
        <Link to="/account" className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white">
          Đến trang Tài khoản
        </Link>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Tổng quan', to: '/admin' },
    { key: 'content', label: 'Nội dung PIM', to: '/admin/content' },
    { key: 'growth', label: 'Growth Center', to: '/admin/growth' },
    { key: 'fund', label: 'Quỹ cộng đồng', to: '/admin/community/fund' },
    { key: 'token', label: 'Token Lab (LOCKED)', to: '/admin/token-lab' },
    { key: 'roadmap', label: 'Lộ trình & Gates', to: '/admin/roadmap' },
    { key: 'setup', label: 'Owner Setup', to: '/admin/setup' },
    { key: 'audit', label: 'Audit & Flags', to: '/admin/audit' },
  ];

  const activeKey = subRoute.includes('content')
    ? 'content'
    : subRoute.includes('growth')
      ? 'growth'
      : subRoute.includes('fund')
        ? 'fund'
        : subRoute.includes('token')
          ? 'token'
          : subRoute.includes('roadmap')
            ? 'roadmap'
            : subRoute.includes('setup') || subRoute.includes('integrations')
              ? 'setup'
              : subRoute.includes('audit')
                ? 'audit'
                : 'overview';

  const reviewShop = async (id: string, decision: 'APPROVE' | 'SUSPEND') => {
    const res = await api<{ message?: string }>(`/api/shops/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      notify(`Đã ${decision === 'APPROVE' ? 'duyệt DEMO' : 'tạm khóa'} gian hàng.`, 'success');
      void loadAll();
      void refreshBootstrap();
    } else {
      notify(res.data.message || 'Từ chối thao tác.', 'error');
    }
  };

  const reviewPartner = async (id: string, decision: 'APPROVE' | 'REJECT') => {
    const res = await api(`/api/partners/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      notify(`Đã xử lý hồ sơ đối tác: ${decision}`, 'success');
      void loadAll();
    }
  };

  const runTokenSim = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<{ message?: string; state?: TokenLabState }>('/api/admin/token-lab/simulate', {
      method: 'POST',
      body: JSON.stringify({
        type: tlType,
        poolName: tlPool,
        amount: tlAmt,
        idempotencyKey: `tl-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      }),
    });
    if (res.ok && res.data.state) {
      setTokenLab(res.data.state);
      notify('Đã chạy mô phỏng DEMO (chưa phát hành thật).', 'success');
    } else {
      notify(res.data.message || 'Đã chặn vi phạm invariant.', 'error');
    }
  };

  const createFundReq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api('/api/community/fund/requests', {
      method: 'POST',
      body: JSON.stringify({ title: frTitle, programType: 'workshop', requestedVnd: frAmt, period: '2027-Q1' }),
    });
    if (res.ok) {
      notify('Đã tạo đề xuất chi quỹ (chờ Finance Checker duyệt).', 'success');
      setFrTitle('');
      void loadAll();
    }
  };

  const reviewFundReq = async (id: string, decision: 'APPROVE' | 'REJECT') => {
    const res = await api<{ message?: string }>(`/api/community/fund/requests/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      notify(`Đã xử lý đề xuất: ${decision}`, 'success');
      void loadAll();
    } else {
      notify(res.data.message || 'Bị chặn bởi nguyên tắc maker/checker hoặc ngân sách.', 'error');
    }
  };

  const runNonDestructiveCheck = async () => {
    const res = await api<ReadinessData>('/api/admin/setup/check', { method: 'POST' });
    if (res.ok) {
      setReadiness(res.data);
      notify('Đã hoàn tất kiểm tra không phá hủy (non-destructive).', 'success');
    }
  };

  const resetDemo = async () => {
    const res = await api('/api/demo/reset', {
      method: 'POST',
      body: JSON.stringify({ confirm: 'RESET_DEMO' }),
    });
    if (res.ok) {
      notify('Đã reset dữ liệu mẫu DEMO.', 'success');
      void loadAll();
      void refreshBootstrap();
    }
  };

  const downloadGrowthCsv = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/export/growth.csv', { headers });
      if (!res.ok) {
        notify('Không có quyền hoặc không thể xuất CSV.', 'error');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'nexa-growth-metrics-demo.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify('Đã tải file CSV dữ liệu DEMO.', 'success');
    } catch {
      notify('Lỗi khi tải CSV.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#174A91]">NEXA Admin OS · {overview?.mode || 'PREVIEW_DEMO'}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">Điều hành hệ thống</h1>
        </div>
        <button
          type="button"
          onClick={() => void resetDemo()}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-3.5 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reset dữ liệu DEMO
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.to}
            className={`min-h-[40px] inline-flex shrink-0 items-center rounded-xl px-4 text-xs font-semibold whitespace-nowrap transition ${
              activeKey === tab.key ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A] hover:text-[#0A1D4F]'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeKey === 'overview' && overview && (
        <div className="mt-6 space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'SKU mẫu (DEMO)', val: String(overview.kpiDemo.totalSkus) },
              { label: 'GMV mô phỏng (không phải lợi nhuận)', val: formatVnd(overview.kpiDemo.gmvVnd, locale) },
              { label: 'Biên gộp ước tính (DEMO)', val: overview.kpiDemo.grossMarginPct !== null ? `${overview.kpiDemo.grossMarginPct}%` : 'N/A' },
              { label: 'Gian hàng / Hồ sơ chờ duyệt', val: `${overview.kpiDemo.pendingShops} / ${overview.kpiDemo.pendingPartnerApps}` },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
                <p className="text-xs text-[#55627A]">{k.label}</p>
                <p className="mt-2 font-mono-tabular text-xl font-extrabold text-[#0A1D4F]">{k.val}</p>
              </div>
            ))}
          </div>

          {controlCenter && (
            <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#0A1D4F]">Owner Control Center (V3.9 · 12 miền quản trị)</h2>
                  <p className="text-xs text-[#55627A]">
                    Phiên bản: <strong className="font-mono-tabular text-[#0A1D4F]">{controlCenter.version}</strong> · F2_COMMERCIAL_ENABLED=<strong>false</strong> · LEGACY_TRANSFER_ENABLED=<strong>false</strong>
                  </p>
                </div>
                <span className="rounded bg-[#ED2532]/10 px-2.5 py-1 text-[10px] font-bold text-[#ED2532]">
                  PAYOUT / COIN / F2: LOCKED
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">ONLIN/KITTDY/YURI PDF</p>
                  <p className="mt-1 font-mono-tabular font-extrabold text-[#0A1D4F]">{controlCenter.domains.products.onlinPdfSkuCount} / 80 SKU</p>
                  <p className="text-[10px] text-[#168744]">{controlCenter.domains.products.onlinHistoricalPriceSeparated ? 'Giá lịch sử đã tách riêng' : 'Chưa tách'}</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">Gian hàng / Nhà cung cấp</p>
                  <p className="mt-1 font-mono-tabular font-extrabold text-[#0A1D4F]">{controlCenter.domains.stores.totalShops} / {controlCenter.domains.suppliersCount}</p>
                  <p className="text-[10px] text-[#55627A]">{controlCenter.domains.stores.pendingReview} gian hàng chờ duyệt</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">F1 Attribution / Tranh chấp</p>
                  <p className="mt-1 font-mono-tabular font-extrabold text-[#0A1D4F]">{controlCenter.domains.referrals.f1EdgesCount} / {controlCenter.domains.referrals.disputesOpenCount}</p>
                  <p className="text-[10px] text-[#ED2532]">F2 thương mại: OFF</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">Đơn lẻ / PO / Audit Log</p>
                  <p className="mt-1 font-mono-tabular font-extrabold text-[#0A1D4F]">{controlCenter.domains.orders.retailOrdersDemoCount} / {controlCenter.domains.orders.purchaseOrdersDraftCount} / {controlCenter.domains.auditLogsCount}</p>
                  <p className="text-[10px] text-[#55627A]">Real payout: {formatVnd(controlCenter.domains.rewardsAndReconciliation.realPayoutVnd, locale)}</p>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4E8F0]">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-[#55627A]">
                    <tr>
                      <th className="px-3 py-2">Pháp nhân (Legal Entity)</th>
                      <th className="px-3 py-2">Thương hiệu trực thuộc</th>
                      <th className="px-3 py-2">Mã số thuế</th>
                      <th className="px-3 py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E8F0]">
                    {controlCenter.domains.legalEntities.map((le) => (
                      <tr key={le.id}>
                        <td className="px-3 py-2 font-semibold text-[#0A1D4F]">{le.legalName}</td>
                        <td className="px-3 py-2 text-[#2D384C]">{le.brandIds.join(', ')}</td>
                        <td className="px-3 py-2 font-mono-tabular text-[#55627A]">{le.taxCode || 'Chưa xác minh (null)'}</td>
                        <td className="px-3 py-2 text-[#92400E]">{le.verificationStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {catalogSync && (
            <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#0A1D4F]">Multi-Brand Catalog Sync &amp; Audit</h2>
                  <p className="text-xs text-[#55627A]">
                    Trạng thái: <strong className="font-mono-tabular text-[#0A1D4F]">{catalogSync.status}</strong> · Chỉ đọc (đặt hàng thật OFF)
                  </p>
                </div>
                {catalogSync.totals && (
                  <div className="flex flex-wrap gap-2 text-xs font-semibold tabular-nums">
                    <span className="rounded-lg bg-[#F0F3F8] px-2.5 py-1 text-[#0A1D4F]">
                      Tổng: {catalogSync.totals.products} sp / {catalogSync.totals.skus} SKU
                    </span>
                    <span className="rounded-lg bg-[#92400E]/10 px-2.5 py-1 text-[#92400E]">
                      Thiếu ảnh nguồn: {catalogSync.totals.missingImageRealProducts} sp
                    </span>
                    <span className="rounded-lg bg-[#0A1D4F]/10 px-2.5 py-1 text-[#0A1D4F]">
                      Coming Soon: {catalogSync.totals.comingSoonProducts} sp
                    </span>
                  </div>
                )}
              </div>

              {catalogSync.brands && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {catalogSync.brands.map((b) => (
                    <div key={b.brandId} className="rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-3.5 text-xs">
                      <p className="font-bold text-[#0A1D4F]">{b.brandName}</p>
                      <p className="mt-1 font-mono-tabular text-sm font-extrabold text-[#174A91]">
                        {b.productCount} sp · {b.skuCount} SKU
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-[10px] text-[#55627A]">{b.status}</p>
                      {typeof b.resolvedImages === 'number' && (
                        <p className="mt-1 text-[11px] text-[#55627A] tabular-nums">
                          Ảnh gốc: {b.resolvedImages} / {b.resolvedImages + (b.unresolvedImages || 0)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {catalogSync.blockers && catalogSync.blockers.length > 0 && (
                <ul className="mt-4 space-y-1.5 rounded-xl border border-[#ED2532]/20 bg-[#ED2532]/5 p-3.5 text-xs text-[#991B1B]">
                  {catalogSync.blockers.map((bl) => (
                    <li key={bl}>• {bl}</li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Pending Shops Approval Queue */}
          <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#0A1D4F]">Kiểm duyệt NEXA Shop</h2>
            <div className="mt-4 divide-y divide-[#E4E8F0]">
              {overview.shops.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-bold text-[#0A1D4F]">{s.name}</p>
                    <p className="text-xs text-[#55627A]">{s.shopType} · {s.district} · Trạng thái: {s.status}</p>
                  </div>
                  <div className="flex gap-2">
                    {s.status !== 'APPROVED_DEMO' && (
                      <button type="button" onClick={() => void reviewShop(s.id, 'APPROVE')} className="min-h-[36px] rounded-lg bg-[#168744] px-3 text-xs font-semibold text-white">Duyệt DEMO</button>
                    )}
                    {s.status === 'APPROVED_DEMO' && (
                      <button type="button" onClick={() => void reviewShop(s.id, 'SUSPEND')} className="min-h-[36px] rounded-lg border border-[#ED2532] px-3 text-xs font-semibold text-[#ED2532]">Tạm khóa</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Partner Applications */}
          <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#0A1D4F]">Hồ sơ đối tác chờ duyệt</h2>
            <div className="mt-4 divide-y divide-[#E4E8F0]">
              {overview.partnerApplications.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-bold text-[#0A1D4F]">{a.organizationName} ({a.partnerType})</p>
                    <p className="text-xs text-[#55627A]">{a.district}, {a.city} · Trạng thái: {a.status}</p>
                  </div>
                  {a.status === 'PENDING_REVIEW' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => void reviewPartner(a.id, 'APPROVE')} className="min-h-[36px] rounded-lg bg-[#168744] px-3 text-xs font-semibold text-white">Duyệt</button>
                      <button type="button" onClick={() => void reviewPartner(a.id, 'REJECT')} className="min-h-[36px] rounded-lg border border-[#ED2532] px-3 text-xs font-semibold text-[#ED2532]">Từ chối</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Reward Policies (Historical vs Draft) */}
          <section className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-6">
            <h2 className="text-base font-bold text-[#0A1D4F]">Chính sách thưởng (Maker/Checker — Không cộng dồn)</h2>
            <div className="mt-3 space-y-2.5 text-xs">
              {overview.rewardPolicies.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#E4E8F0] bg-white p-4">
                  <p className="font-bold text-[#0A1D4F]">{p.version} — {p.title}</p>
                  <p className="mt-1 text-[#55627A]">Trạng thái: <strong>{p.status}</strong> ({p.governance}) · {p.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* GROWTH COMMAND CENTER */}
      {activeKey === 'growth' && growth && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
            <p className="text-xs font-medium text-[#55627A]">{growth.modeLabel}</p>
            <button
              type="button"
              onClick={() => void downloadGrowthCsv()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4DBE7] bg-white px-3 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]"
            >
              <Download className="h-3.5 w-3.5" /> Tải CSV (yêu cầu quyền)
            </button>
          </div>

          {/* 8 Core Customer Growth Engine KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {growth.metrics.slice(0, 8).map((m) => {
              const pct =
                m.demoValue !== null && m.targetValue !== null && m.targetValue > 0
                  ? Math.min(100, Math.round((m.key === 'cac_full_cost' ? m.targetValue / m.demoValue : m.demoValue / m.targetValue) * 100))
                  : 0;
              return (
                <div key={m.id} className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase text-[#174A91]">{m.group}</p>
                  <p className="mt-1 text-xs font-bold text-[#0A1D4F]">{m.labelVi}</p>
                  <p className="mt-2 font-mono-tabular text-xl font-extrabold text-[#0A1D4F]">
                    {m.demoValue === null ? 'N/A' : m.unit === 'vnd' ? formatVnd(m.demoValue, locale) : m.unit === 'pct' ? `${m.demoValue}%` : m.demoValue}
                  </p>
                  {m.targetValue !== null && (
                    <div className="mt-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0F3F8]">
                        <div className="h-full rounded-full bg-[#168744]" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1 text-[10px] text-[#55627A]">
                        Mục tiêu: {m.unit === 'vnd' ? formatVnd(m.targetValue, locale) : m.unit === 'pct' ? `${m.targetValue}%` : m.targetValue} · REAL: {m.realValueNote}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Customer Connect Channel Opt-in & Guardrails */}
          {growth.connectAnalytics && (
            <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#0A1D4F]">NEXA Customer Connect — Đồng ý & Kiểm soát gửi tin (DEMO)</h2>
                <span className="text-xs font-semibold text-[#55627A]">
                  Zalo OA API: {growth.connectAnalytics.zaloOaConfigured ? 'Đã cấu hình' : 'NOT_CONFIGURED'} · Cổng gửi thật: {growth.connectAnalytics.lifecycleOutboundEnabled ? 'ON' : 'LOCKED'}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">Opt-in In-App</p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#0A1D4F]">{growth.connectAnalytics.inAppOptIn}/{growth.connectAnalytics.totalUsersDemo}</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">Opt-in Email</p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#174A91]">{growth.connectAnalytics.emailOptIn}/{growth.connectAnalytics.totalUsersDemo}</p>
                </div>
                <div className="rounded-xl bg-[#F7F8FA] p-3">
                  <p className="text-[#55627A]">Opt-in Zalo OA</p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#168744]">{growth.connectAnalytics.zaloOaOptIn}/{growth.connectAnalytics.totalUsersDemo}</p>
                </div>
                <div className="rounded-xl bg-[#ED2532]/5 p-3">
                  <p className="text-[#55627A]">Chặn thiếu đồng ý</p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#ED2532]">{growth.connectAnalytics.blockedNoConsent}</p>
                </div>
                <div className="rounded-xl bg-[#D6A532]/10 p-3">
                  <p className="text-[#55627A]">Chặn vượt tần suất</p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#9A6B0A]">{growth.connectAnalytics.blockedFreqCap}</p>
                </div>
                <div className="rounded-xl bg-[#F0F3F8] p-3">
                  <p className="text-[#55627A]">Chặn cổng khóa</p>
                  <p className="mt-1 font-mono-tabular text-lg font-bold text-[#55627A]">{growth.connectAnalytics.blockedGateLocked}</p>
                </div>
              </div>
            </section>
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#E4E8F0] bg-white">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-[#55627A]">
                <tr>
                  <th className="px-4 py-3">KPI & Công thức</th>
                  <th className="px-4 py-3">Nhóm</th>
                  <th className="px-4 py-3 text-right">Số liệu DEMO</th>
                  <th className="px-4 py-3 text-right">Mục tiêu</th>
                  <th className="px-4 py-3">Số liệu REAL</th>
                  <th className="px-4 py-3">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E8F0]">
                {growth.metrics.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0A1D4F]">{m.labelVi}</p>
                      <p className="text-[11px] text-[#55627A]">{m.formulaVi}</p>
                    </td>
                    <td className="px-4 py-3 uppercase text-[#55627A]">{m.group}</td>
                    <td className="px-4 py-3 text-right font-mono-tabular font-bold text-[#0A1D4F]">
                      {m.demoValue === null ? 'N/A' : m.unit === 'vnd' ? formatVnd(m.demoValue, locale) : m.unit === 'pct' ? `${m.demoValue}%` : m.demoValue}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-[#55627A]">
                      {m.targetValue === null ? 'Chưa chốt' : m.unit === 'vnd' ? formatVnd(m.targetValue, locale) : m.unit === 'pct' ? `${m.targetValue}%` : m.targetValue}
                    </td>
                    <td className="px-4 py-3 text-[#76849C]">{m.realValueNote}</td>
                    <td className="px-4 py-3 font-medium">{m.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <section className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#0A1D4F]">Chiến dịch thu hút (Acquisition Workbench)</h2>
            <div className="mt-4 divide-y divide-[#E4E8F0] text-sm">
              {growth.campaigns.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-bold text-[#0A1D4F]">{c.name}</p>
                    <p className="text-xs text-[#55627A]">{c.channel} · {c.status} · {c.note}</p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold">
                    NS: {formatVnd(c.budgetVnd, locale)} · Chi DEMO: {formatVnd(c.spentDemoVnd, locale)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* COMMUNITY IMPACT FUND */}
      {activeKey === 'fund' && fund && (
        <div className="mt-6 space-y-6">
          <p className="rounded-xl border border-[#D6A532]/40 bg-[#D6A532]/10 p-4 text-xs text-[#0A1D4F]">
            {fund.policyNote}
          </p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Trích lập mô phỏng</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold">{formatVnd(fund.balance.allocated, locale)}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Đang tạm giữ</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[#174A91]">{formatVnd(fund.balance.committed, locale)}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Đã chi mô phỏng</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold">{formatVnd(fund.balance.disbursed, locale)}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-4">
              <p className="text-xs text-[#55627A]">Khả dụng (DEMO)</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[#168744]">{formatVnd(fund.balance.available, locale)}</p>
            </div>
          </div>

          <form onSubmit={createFundReq} className="flex flex-wrap gap-3 rounded-2xl border border-[#E4E8F0] bg-white p-5">
            <input required value={frTitle} onChange={(e) => setFrTitle(e.target.value)} placeholder="Tên đề xuất hoạt động cộng đồng..." className="min-h-[42px] flex-1 rounded-xl border border-[#D4DBE7] px-3 text-sm" />
            <input required type="number" value={frAmt} onChange={(e) => setFrAmt(Number(e.target.value))} className="min-h-[42px] w-40 rounded-xl border border-[#D4DBE7] px-3 text-sm tabular-nums" />
            <button type="submit" className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">Tạo đề xuất (Maker)</button>
          </form>

          <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5">
            <h2 className="text-sm font-bold text-[#0A1D4F]">Đề xuất ngân sách (Maker/Checker — người tạo không tự duyệt)</h2>
            <div className="mt-3 divide-y divide-[#E4E8F0] text-xs">
              {fund.requests.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-bold text-[#0A1D4F]">{r.title}</p>
                    <p className="text-[#55627A]">{r.period} · {formatVnd(r.requestedVnd, locale)} · {r.status}</p>
                  </div>
                  {r.status === 'PENDING_CHECKER' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => void reviewFundReq(r.id, 'APPROVE')} className="rounded-lg bg-[#168744] px-3 py-1.5 font-semibold text-white">Checker Duyệt</button>
                      <button type="button" onClick={() => void reviewFundReq(r.id, 'REJECT')} className="rounded-lg border border-[#ED2532] px-3 py-1.5 font-semibold text-[#ED2532]">Từ chối</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOKEN LAB (PHASE 3 RESEARCH_LOCKED) */}
      {activeKey === 'token' && tokenLab && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#ED2532]/30 bg-[#ED2532]/5 p-5">
            <div className="flex items-center gap-2 text-[#ED2532]">
              <Lock className="h-5 w-5" />
              <h2 className="text-base font-bold">NEXA Token Lab — RESEARCH_LOCKED (Chưa phát hành)</h2>
            </div>
            <p className="mt-1.5 text-xs text-[#0A1D4F]">
              Định hướng trần tổng cung tối đa 100.000.000 đơn vị. Chưa chốt phân bổ, tỷ giá quy đổi Point/Coin, pháp lý. Simulator chỉ chạy đơn vị DEMO, không tự pre-mint cho Owner.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Hard Cap tối đa</p>
              <p className="mt-1 font-mono-tabular text-lg font-extrabold">{tokenLab.maxSupply.toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Pool phân bổ (DEMO)</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[#174A91]">{tokenLab.allocatedTotal.toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Cumulative Minted (DEMO)</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold">{tokenLab.cumulativeMinted.toLocaleString('vi-VN')}</p>
            </div>
            <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4">
              <p className="text-xs text-[#55627A]">Burned (DEMO)</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[#ED2532]">{tokenLab.burnedTotal.toLocaleString('vi-VN')}</p>
            </div>
          </div>

          <form onSubmit={runTokenSim} className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5 sm:grid-cols-4">
            <select value={tlType} onChange={(e) => setTlType(e.target.value as typeof tlType)} className="min-h-[42px] rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-semibold">
              <option value="ALLOCATE_POOL">ALLOCATE_POOL (DEMO)</option>
              <option value="SIM_MINT">SIM_MINT (DEMO)</option>
              <option value="SIM_REDEEM">SIM_REDEEM (DEMO)</option>
              <option value="SIM_BURN">SIM_BURN (DEMO)</option>
            </select>
            <select value={tlPool} onChange={(e) => setTlPool(e.target.value)} className="min-h-[42px] rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs">
              {tokenLab.pools.map((p) => (
                <option key={p.name} value={p.name}>{p.name}</option>
              ))}
            </select>
            <input type="number" value={tlAmt} onChange={(e) => setTlAmt(Number(e.target.value))} className="min-h-[42px] rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-mono-tabular" />
            <button type="submit" className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white">Chạy thử invariant</button>
          </form>
        </div>
      )}

      {/* ROADMAP */}
      {activeKey === 'roadmap' && (
        <div className="mt-6 divide-y divide-[#E4E8F0] rounded-2xl border border-[#E4E8F0] bg-white">
          {[
            { phase: 'Phase 1', name: 'NEXA Commerce (Storefront, Smart Basket, Shop QR, Orders, Reward Sandbox)', status: 'DEMO_READY' },
            { phase: 'Phase 2', name: 'NEXA Local Life (Around Me, Booking, Quote, Partner Onboarding)', status: 'DEMO_READY' },
            { phase: 'Phase 2+', name: 'NEXA × NEXO Ecosystem Integration Adapter', status: 'LOCKED' },
            { phase: 'Phase 3', name: 'NEXA Digital Economy / Token 100M Study', status: 'LOCKED' },
            { phase: 'Commercial', name: 'Thanh toán thật (PayOS), Indexing, Thưởng F1/F2 & Quỹ cộng đồng thật', status: 'AWAITING_POLICY' },
          ].map((item) => (
            <div key={item.name} className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#174A91]">{item.phase}</p>
                <p className="font-bold text-[#0A1D4F]">{item.name}</p>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-[#55627A]">{item.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* OWNER SETUP & OWNERSHIP MATRIX */}
      {activeKey === 'setup' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-[#174A91]" />
              <div>
                <h2 className="text-base font-bold text-[#0A1D4F]">Kiểm tra Readiness & Ownership Matrix</h2>
                <p className="text-xs text-[#55627A]">Chỉ Super Admin đã xác minh. Kiểm tra không phá hủy, không tự tạo phí hay bật tiền thật.</p>
              </div>
            </div>
            <button type="button" onClick={() => void runNonDestructiveCheck()} className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-5 text-xs font-semibold text-white">
              Kiểm tra toàn bộ
            </button>
          </div>

          {readiness ? (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {Object.entries(readiness.gates).map(([k, v]) => (
                  <div key={k} className="rounded-2xl border border-[#E4E8F0] bg-white p-4 text-xs">
                    <p className="font-bold uppercase text-[#55627A]">{k}</p>
                    <p className="mt-1 font-mono-tabular text-sm font-extrabold text-[#0A1D4F]">{v.status}</p>
                    <p className="mt-1 text-[#55627A]">{v.note}</p>
                  </div>
                ))}
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E4E8F0] bg-white">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-[#E4E8F0] bg-[#F7F8FA] text-[#55627A]">
                    <tr>
                      <th className="px-4 py-3">Lớp Ownership</th>
                      <th className="px-4 py-3">Mục tiêu</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3">Ghi chú / Blocker</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E8F0]">
                    {readiness.ownerMatrix.map((row) => (
                      <tr key={row.layer}>
                        <td className="px-4 py-3 font-bold text-[#0A1D4F]">{row.layer}</td>
                        <td className="px-4 py-3">{row.target}</td>
                        <td className="px-4 py-3 font-mono-tabular font-semibold">{row.status}</td>
                        <td className="px-4 py-3 text-[#55627A]">{row.evidence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#55627A]">Cần quyền superadmin để xem chi tiết cấu hình Readiness.</p>
          )}
        </div>
      )}

      {/* PRODUCT CONTENT PIM ADMIN (V3.1 / V3.2) */}
      {activeKey === 'content' && <AdminContentPimTab />}

      {/* AUDIT & FEATURE FLAGS */}
      {activeKey === 'audit' && overview && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#0A1D4F]">Feature Flags (Server-Enforced Fail Closed)</h2>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
              {Object.entries(overview.flags).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] px-3 py-2">
                  <span className="font-mono-tabular text-[#0A1D4F]">{k}</span>
                  <span className={`font-bold ${v ? 'text-[#168744]' : 'text-[#ED2532]'}`}>{v ? 'ON' : 'OFF'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E8F0] bg-white p-6">
            <h2 className="text-base font-bold text-[#0A1D4F]">Nhật ký Audit gần nhất</h2>
            <div className="mt-3 divide-y divide-[#E4E8F0] text-xs">
              {overview.auditEvents.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <span className="font-mono-tabular font-bold text-[#0A1D4F]">{a.action}</span>{' '}
                    <span className="text-[#55627A]">· {a.actorName} ({a.outcome}) · {a.detail}</span>
                  </div>
                  <span className="font-mono-tabular text-[#76849C]">{a.at.slice(0, 19).replace('T', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
