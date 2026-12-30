import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card' | 'inline';
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  label,
}) => {
  const { isInstalled, canPromptNative, platform, guideOpen, setGuideOpen, triggerInstall } = usePWAInstall();

  useEffect(() => {
    if (!guideOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [guideOpen, setGuideOpen]);

  if (isInstalled) return null;

  const buttonText = label || (variant === 'header' ? 'Cài app' : 'Cài ứng dụng NEXA');

  const handleClick = () => {
    void triggerInstall();
  };

  const modalNode =
    guideOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hướng dẫn cài ứng dụng NEXA"
            className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0A1D4F]/50 p-4 backdrop-blur-[2px] sm:items-center"
            onClick={() => setGuideOpen(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#174A91]">NEXA PWA</p>
                  <h2 className="mt-0.5 text-lg font-extrabold text-[#0A1D4F]">Cài ứng dụng lên màn hình chính</h2>
                </div>
                <button
                  type="button"
                  aria-label="Đóng hướng dẫn"
                  onClick={() => setGuideOpen(false)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#55627A] hover:bg-[#F0F3F8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {platform === 'ios' ? (
                <ol className="mt-4 space-y-3 text-sm text-[#0F1C3A]">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">1</span>
                    <span>
                      Mở trang này bằng <strong>Safari</strong>, sau đó chạm nút <Share className="inline h-4 w-4 text-[#174A91]" /> <strong>Chia sẻ</strong> ở thanh dưới.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">2</span>
                    <span>Chọn <strong>“Thêm vào MH chính”</strong> (Add to Home Screen).</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">3</span>
                    <span>Chạm <strong>Thêm</strong> — biểu tượng NEXA sẽ xuất hiện như ứng dụng gốc.</span>
                  </li>
                </ol>
              ) : platform === 'android' ? (
                <ol className="mt-4 space-y-3 text-sm text-[#0F1C3A]">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">1</span>
                    <span>
                      Chạm biểu tượng menu <MoreVertical className="inline h-4 w-4 text-[#174A91]" /> (góc trên bên phải của Chrome / Edge).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">2</span>
                    <span>Chọn <strong>“Cài đặt ứng dụng”</strong> hoặc <strong>“Thêm vào màn hình chính”</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">3</span>
                    <span>Xác nhận <strong>Cài đặt</strong> để mở NEXA toàn màn hình.</span>
                  </li>
                </ol>
              ) : (
                <ol className="mt-4 space-y-3 text-sm text-[#0F1C3A]">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">1</span>
                    <span>Trên Chrome hoặc Edge, nhìn biểu tượng <strong>Cài đặt</strong> ở cuối thanh địa chỉ.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8EFFC] text-xs font-bold text-[#0A1D4F]">2</span>
                    <span>Hoặc mở menu trình duyệt <MoreVertical className="inline h-4 w-4 text-[#174A91]" /> → <strong>Cài đặt NEXA</strong>.</span>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-[#0A1D4F] text-sm font-semibold text-white hover:bg-[#174A91]"
              >
                Đã hiểu
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      {variant === 'header' && (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Cài ứng dụng NEXA lên màn hình chính"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-2.5 text-xs font-semibold text-[#0A1D4F] transition hover:border-[#0A1D4F] hover:bg-[#F7F8FA] active:scale-[0.97] whitespace-nowrap shrink-0 sm:px-3"
        >
          <Download className="h-3.5 w-3.5 text-[#174A91]" />
          <span className="hidden sm:inline">{buttonText}</span>
        </button>
      )}

      {variant === 'inline' && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D4DBE7] bg-white px-3 text-xs font-semibold text-[#0A1D4F] transition hover:bg-[#F7F8FA] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 text-[#174A91]" />
          <span>{buttonText}</span>
        </button>
      )}

      {variant === 'card' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#174A91]/20 bg-[#E8EFFC]/50 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A1D4F] text-white">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#0A1D4F]">Cài NEXA như ứng dụng di động</h3>
              <p className="mt-0.5 text-xs text-[#55627A]">
                {canPromptNative
                  ? 'Chạm một lần để ghim NEXA lên màn hình chính, mở nhanh toàn màn hình.'
                  : platform === 'ios'
                    ? 'Trên iPhone/iPad: dùng Safari → Chia sẻ → Thêm vào màn hình chính.'
                    : 'Mở nhanh từ màn hình chính, giữ giỏ hàng an toàn khi ngoại tuyến.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white transition hover:bg-[#174A91] active:scale-[0.98] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{canPromptNative ? 'Cài ngay' : 'Xem cách cài'}</span>
          </button>
        </div>
      )}

      {modalNode}
    </>
  );
};
