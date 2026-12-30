import React, { useMemo, useState } from 'react';
import { Check, Copy, QrCode, Share2, X } from 'lucide-react';
import { useNexa } from '../lib/context.tsx';

/**
 * Deterministic visual QR-style matrix for DEMO preview links.
 * Explicitly labeled DEMO QR — production uses server-generated signed QR assets.
 */
export const DemoQrGraphic: React.FC<{ code: string; label?: string; size?: number }> = ({
  code,
  label = 'QR DEMO',
  size = 132,
}) => {
  const cells = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < code.length; i += 1) seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
    const grid = 15;
    const out: boolean[][] = [];
    for (let r = 0; r < grid; r += 1) {
      const row: boolean[] = [];
      for (let c = 0; c < grid; c += 1) {
        const inFinder =
          (r < 4 && c < 4) || (r < 4 && c >= grid - 4) || (r >= grid - 4 && c < 4);
        if (inFinder) {
          const lr = r >= grid - 4 ? r - (grid - 4) : r;
          const lc = c >= grid - 4 ? c - (grid - 4) : c;
          row.push(lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2));
        } else {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          row.push((seed & 3) !== 0 && (r + c) % 2 === 0 ? true : (seed & 1) === 1);
        }
      }
      out.push(row);
    }
    return out;
  }, [code]);

  const cellSize = size / 15;

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-[#E4E8F0] bg-white p-3">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Mã QR DEMO cho ${code}`}>
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize}
                height={cellSize}
                fill="#0A1D4F"
              />
            ) : null,
          ),
        )}
      </svg>
      <span className="mt-2 font-mono-tabular text-[11px] font-medium text-[#55627A]">{label}</span>
    </div>
  );
};

export const ShareButton: React.FC<{
  title: string;
  text?: string;
  path: string;
  compact?: boolean;
}> = ({ title, text, path, compact = false }) => {
  const { notify } = useNexa();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}${path}`;

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: text || title, url: shareUrl });
        return;
      } catch {
        // User cancelled or unsupported -> open fallback preview sheet
      }
    }
    setOpen(true);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      notify('Đã sao chép liên kết chia sẻ.', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Không thể tự sao chép. Vui lòng chọn và sao chép URL.', 'error');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleShare()}
        aria-label={`Chia sẻ ${title}`}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white font-medium text-[#0A1D4F] transition hover:bg-[#F7F8FA] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] min-w-[40px] px-2.5 text-xs' : 'min-h-[44px] px-4 text-sm'
        }`}
      >
        <Share2 className="h-4 w-4" />
        {!compact && <span>Chia sẻ</span>}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0A1D4F]/45 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#0A1D4F]">Chia sẻ liên kết (Tự nguyện)</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#55627A] hover:bg-[#F0F3F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#55627A]">{title}</p>
            <div className="mt-4 flex justify-center">
              <DemoQrGraphic code={path} label="QR XEM TRƯỚC (KHÔNG CHỨA PII)" />
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E4E8F0] bg-[#F7F8FA] p-2 pl-3">
              <QrCode className="h-4 w-4 shrink-0 text-[#55627A]" />
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Đường dẫn chia sẻ"
                className="w-full bg-transparent text-xs text-[#0A1D4F] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void copyLink()}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-[#0A1D4F] px-3 text-xs font-semibold text-white whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  void copyLink();
                  notify('Đã sao chép liên kết — mở Zalo và dán để chia sẻ.', 'info');
                }}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#174A91]/25 bg-[#174A91]/5 px-3 text-xs font-semibold text-[#174A91] hover:bg-[#174A91]/10"
              >
                Chia sẻ qua Zalo
              </button>
              <a
                href={`https://zalo.me/share?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA]"
              >
                Mở Zalo Share
              </a>
            </div>
            <p className="mt-3 text-xs text-[#55627A]">
              NEXA không tự gửi tin nhắn, không đọc danh bạ và không gắn PII vào liên kết chia sẻ.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
