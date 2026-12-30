import React, { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';

export interface PimProductItem {
  id: string;
  nameVi: string;
  brandId: string;
  productLineId?: string;
  productLineName?: string;
  subCategory?: string;
  lifecycleStatus?: string;
  contentStatus: 'DRAFT_PENDING_REVIEW' | 'VERIFIED_SOURCE_DRAFT' | 'NEEDS_ENRICHMENT' | 'APPROVED' | 'COMING_SOON' | 'DEMO';
  contentCompletenessScore: number;
  hasImage: boolean;
  hasUnverifiedPrice: boolean;
  duplicateDescriptionFlag: boolean;
  skuCount: number;
  shortDescription: string;
  fullDescription: string;
  usageInstructions: string;
  storageInstructions: string;
  safetyWarnings: string;
  seoTitle: string;
  seoDescription: string;
  revisionCount: number;
  lastVerifiedAt?: string;
}

interface PimApiResponse {
  total: number;
  summary: {
    missingImage: number;
    lowScore: number;
    comingSoon: number;
    duplicateDesc: number;
    pendingReview: number;
  };
  products: PimProductItem[];
}

type FilterKey = 'all' | 'missingImage' | 'lowScore' | 'comingSoon' | 'duplicateDesc' | 'pendingReview';

const BRAND_LABEL: Record<string, string> = {
  'br-roar': 'ROAR Coffee',
  'br-onlin': 'ONLIN',
  'br-pure': 'PURE Oils',
  'br-dnf': 'Dalat Natural Food',
};

export const AdminContentPimTab: React.FC = () => {
  const { api, token, notify } = useNexa();
  const [data, setData] = useState<PimApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<PimProductItem | null>(null);
  const [saving, setSaving] = useState(false);

  const [draft, setDraft] = useState({
    shortDescription: '',
    fullDescription: '',
    usageInstructions: '',
    storageInstructions: '',
    safetyWarnings: '',
    seoTitle: '',
    seoDescription: '',
    contentStatus: 'DRAFT_PENDING_REVIEW' as PimProductItem['contentStatus'],
  });

  const load = async () => {
    setLoading(true);
    const res = await api<PimApiResponse>('/api/admin/content/products');
    setLoading(false);
    if (res.ok) {
      setData(res.data);
      if (selected) {
        const refreshed = res.data.products.find((p) => p.id === selected.id);
        if (refreshed) openEditor(refreshed);
      }
    } else {
      notify('Không thể tải danh sách nội dung PIM.', 'error');
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openEditor = (item: PimProductItem) => {
    setSelected(item);
    setDraft({
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription,
      usageInstructions: item.usageInstructions,
      storageInstructions: item.storageInstructions,
      safetyWarnings: item.safetyWarnings,
      seoTitle: item.seoTitle,
      seoDescription: item.seoDescription,
      contentStatus: item.contentStatus,
    });
  };

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.products.filter((p) => {
      if (filter === 'missingImage' && p.hasImage) return false;
      if (filter === 'lowScore' && p.contentCompletenessScore >= 70) return false;
      if (filter === 'comingSoon' && p.lifecycleStatus !== 'COMING_SOON') return false;
      if (filter === 'duplicateDesc' && !p.duplicateDescriptionFlag) return false;
      if (filter === 'pendingReview' && p.contentStatus === 'APPROVED') return false;
      if (!q) return true;
      return `${p.nameVi} ${p.id} ${p.productLineName || ''} ${p.subCategory || ''}`.toLowerCase().includes(q);
    });
  }, [data, search, filter]);

  const runDraftHelper = async () => {
    if (!selected) return;
    const res = await api<{ draft: Partial<typeof draft>; message?: string }>(
      `/api/admin/content/products/${selected.id}/draft-helper`,
      { method: 'POST' },
    );
    if (res.ok && res.data.draft) {
      setDraft((prev) => ({
        ...prev,
        ...res.data.draft,
        contentStatus: 'DRAFT_PENDING_REVIEW',
      }));
      notify('Đã tạo bản nháp từ dữ liệu nguồn thật (chưa lưu).', 'info');
    } else {
      notify(res.data.message || 'Không tạo được bản nháp.', 'error');
    }
  };

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await api<{ message?: string }>(`/api/admin/content/products/${selected.id}`, {
      method: 'PATCH',
      body: JSON.stringify(draft),
    });
    setSaving(false);
    if (res.ok) {
      notify(`Đã cập nhật nội dung PIM cho ${selected.nameVi} (không đổi giá/tồn/orderable).`, 'success');
      await load();
    } else {
      notify(res.data.message || 'Lỗi lưu nội dung PIM.', 'error');
    }
  };

  const exportJson = async () => {
    const res = await fetch('/api/admin/content/export.json', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      notify('Không thể xuất JSON (kiểm tra quyền truy cập).', 'error');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexa-pim-content-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const chips: Array<{ key: FilterKey; label: string; count: number }> = data
    ? [
        { key: 'all', label: 'Tất cả', count: data.total },
        { key: 'missingImage', label: 'Thiếu ảnh', count: data.summary.missingImage },
        { key: 'lowScore', label: 'Độ hoàn thiện < 70%', count: data.summary.lowScore },
        { key: 'comingSoon', label: 'Coming Soon', count: data.summary.comingSoon },
        { key: 'duplicateDesc', label: 'Trùng mô tả', count: data.summary.duplicateDesc },
        { key: 'pendingReview', label: 'Chờ duyệt', count: data.summary.pendingReview },
      ]
    : [];

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E8F0] bg-white p-4">
        <div>
          <h2 className="text-base font-bold text-[#0A1D4F]">Quản trị Nội dung Sản phẩm (PIM)</h2>
          <p className="mt-0.5 text-xs text-[#55627A]">
            Chỉnh sửa nội dung bám sát nguồn thật · Tuyệt đối không tự mở bán, không sửa giá/tồn kho hoặc giá vốn nội bộ.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-semibold text-[#0A1D4F]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Làm mới
          </button>
          <button
            type="button"
            onClick={() => void exportJson()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0A1D4F] px-3.5 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5" /> Xuất JSON
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setFilter(c.key)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                filter === c.key
                  ? 'bg-[#0A1D4F] text-white'
                  : 'border border-[#D4DBE7] bg-white text-[#55627A] hover:text-[#0A1D4F]'
              }`}
            >
              {c.label} ({c.count})
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm mã SKU, tên, dòng..."
          className="min-h-[38px] w-full rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#E4E8F0] bg-white lg:col-span-7">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="bg-[#F7F8FA] text-[#55627A]">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Sản phẩm</th>
                <th className="px-3 py-2.5 font-semibold">Thương hiệu / Dòng</th>
                <th className="px-3 py-2.5 text-right font-semibold">Điểm PIM</th>
                <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E8F0]">
              {filtered.slice(0, 80).map((item) => (
                <tr
                  key={item.id}
                  onClick={() => openEditor(item)}
                  className={`cursor-pointer transition ${
                    selected?.id === item.id ? 'bg-[#0A1D4F]/6' : 'hover:bg-[#F7F8FA]'
                  }`}
                >
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-[#0A1D4F]">{item.nameVi}</p>
                    <p className="font-mono-tabular text-[10px] text-[#55627A]">
                      {item.id} · {item.skuCount} SKU {!item.hasImage ? '· Thiếu ảnh' : ''}
                    </p>
                  </td>
                  <td className="px-3 py-2.5 text-[#55627A]">
                    {BRAND_LABEL[item.brandId] || 'DEMO'}
                    {item.productLineName ? ` / ${item.productLineName}` : ''}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-tabular font-bold">
                    <span
                      className={
                        item.contentCompletenessScore >= 80
                          ? 'text-[#168744]'
                          : item.contentCompletenessScore >= 60
                            ? 'text-[#92400E]'
                            : 'text-[#ED2532]'
                      }
                    >
                      {item.contentCompletenessScore}%
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded bg-[#F0F3F8] px-2 py-0.5 text-[10px] font-semibold text-[#0A1D4F]">
                      {item.contentStatus}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-[#55627A]">
                    Không có sản phẩm khớp bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {filtered.length > 80 && (
            <p className="border-t border-[#E4E8F0] px-3 py-2 text-[11px] text-[#55627A]">
              Đang hiển thị 80/{filtered.length} sản phẩm. Thu hẹp bằng ô tìm kiếm để xem chi tiết.
            </p>
          )}
        </div>

        {/* Inline Editor */}
        <div className="rounded-2xl border border-[#E4E8F0] bg-white p-4 lg:col-span-5">
          {!selected ? (
            <p className="py-12 text-center text-xs text-[#55627A]">
              Chọn một sản phẩm ở bảng bên trái để biên tập nội dung PIM và tạo bản nháp bám sát nguồn thật.
            </p>
          ) : (
            <form onSubmit={saveContent} className="space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2 border-b border-[#E4E8F0] pb-2.5">
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#0A1D4F]">{selected.nameVi}</p>
                  <p className="font-mono-tabular text-[10px] text-[#55627A]">
                    {selected.id} · Rev #{selected.revisionCount} · {selected.contentCompletenessScore}%
                  </p>
                </div>
                <Link
                  to={`/products/${selected.id}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D4DBE7] px-2 py-1 text-[11px] font-semibold text-[#174A91]"
                >
                  Xem PDP <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => void runDraftHelper()}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#174A91]/30 bg-[#174A91]/5 px-3 text-[11px] font-semibold text-[#174A91]"
              >
                <Sparkles className="h-3.5 w-3.5" /> Tạo bản nháp từ dữ liệu nguồn (miễn phí)
              </button>

              <label className="block">
                <span className="font-semibold text-[#0A1D4F]">Mô tả ngắn</span>
                <textarea
                  rows={2}
                  value={draft.shortDescription}
                  onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4DBE7] px-2.5 py-1.5"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1D4F]">Mô tả chi tiết</span>
                <textarea
                  rows={3}
                  value={draft.fullDescription}
                  onChange={(e) => setDraft({ ...draft, fullDescription: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4DBE7] px-2.5 py-1.5"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1D4F]">Hướng dẫn sử dụng</span>
                <textarea
                  rows={2}
                  value={draft.usageInstructions}
                  onChange={(e) => setDraft({ ...draft, usageInstructions: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4DBE7] px-2.5 py-1.5"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1D4F]">Lưu ý an toàn</span>
                <textarea
                  rows={2}
                  value={draft.safetyWarnings}
                  onChange={(e) => setDraft({ ...draft, safetyWarnings: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4DBE7] px-2.5 py-1.5"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1D4F]">SEO Title</span>
                <input
                  type="text"
                  value={draft.seoTitle}
                  onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4DBE7] px-2.5 py-1.5"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#0A1D4F]">Trạng thái duyệt nội dung</span>
                <select
                  value={draft.contentStatus}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contentStatus: e.target.value as PimProductItem['contentStatus'],
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#D4DBE7] bg-white px-2.5 py-1.5"
                >
                  <option value="DRAFT_PENDING_REVIEW">DRAFT_PENDING_REVIEW</option>
                  <option value="VERIFIED_SOURCE_DRAFT">VERIFIED_SOURCE_DRAFT</option>
                  <option value="NEEDS_ENRICHMENT">NEEDS_ENRICHMENT</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="COMING_SOON">COMING_SOON</option>
                  <option value="DEMO">DEMO</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] w-full rounded-xl bg-[#0A1D4F] text-xs font-semibold text-white disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu nội dung PIM'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
