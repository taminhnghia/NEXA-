import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';

interface AssistantSuggestion {
  kind: string;
  id: string;
  title: string;
  subtitle: string;
  reason: string;
  ctaLabel: string;
  href: string;
  priceLabel?: string;
}

export const AssistantPage: React.FC = () => {
  const { api } = useNexa();
  const initialQ = new URLSearchParams(window.location.search).get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [reply, setReply] = useState('');
  const [disclaimer, setDisclaimer] = useState('Trợ lý tra cứu nội bộ miễn phí (không gọi API AI trả phí, không tự động đặt hàng).');
  const [suggestions, setSuggestions] = useState<AssistantSuggestion[]>([]);

  const runSearch = async (q: string) => {
    const res = await api<{ reply: string; disclaimer: string; suggestions: AssistantSuggestion[] }>(
      '/api/assistant/query',
      { method: 'POST', body: JSON.stringify({ query: q }) },
    );
    if (res.ok) {
      setReply(res.data.reply);
      setDisclaimer(res.data.disclaimer);
      setSuggestions(res.data.suggestions);
    }
  };

  useEffect(() => {
    void runSearch(initialQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quickPrompts = [
    'mua gạo ST25',
    'cà phê phin',
    'giỏ đồ gia đình',
    'cắt tóc gần tôi',
    'gọi gas',
    'sửa máy lạnh',
    'xem điểm của tôi',
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold text-[#174A91]">NEXA Smart Life Lookup · Local Deterministic Engine</p>
      <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
        Tìm kiếm & Gợi ý bằng giọng nói hoặc văn bản
      </h1>
      <p className="mt-2 text-xs text-[#55627A]">{disclaimer}</p>

      <div className="mt-6">
        <VoiceSearchBar value={query} onChange={setQuery} onSubmit={(q) => void runSearch(q)} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {quickPrompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setQuery(p);
              void runSearch(p);
            }}
            className="min-h-[36px] rounded-xl bg-[#F0F3F8] px-3.5 text-xs font-medium text-[#0A1D4F] hover:bg-[#E4E8F0]"
          >
            {p}
          </button>
        ))}
      </div>

      {reply && (
        <div className="mt-6 rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-5 text-sm text-[#0A1D4F]">
          {reply}
        </div>
      )}

      <div className="mt-5 space-y-3">
        {suggestions.map((s) => (
          <div key={`${s.kind}-${s.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E8F0] bg-white p-5">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#55627A]">{s.reason}</p>
              <h2 className="mt-1 text-base font-bold text-[#0A1D4F]">{s.title}</h2>
              <p className="mt-0.5 text-xs text-[#55627A]">{s.subtitle}</p>
            </div>
            <div className="flex items-center gap-4">
              {s.priceLabel && <span className="text-sm font-bold text-[#0A1D4F] tabular-nums">{s.priceLabel}</span>}
              <Link
                to={s.href}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white whitespace-nowrap"
              >
                <span>{s.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
