import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, MicOff, Search, X } from 'lucide-react';
import { useNexa } from '../lib/context.tsx';
import { getDict } from '../shared/i18n.ts';

interface VoiceSearchBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (query: string) => void;
  placeholder?: string;
  className?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechCtor = new () => SpeechRecognitionInstance;

export const VoiceSearchBar: React.FC<VoiceSearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder,
  className = '',
}) => {
  const { locale } = useNexa();
  const t = getDict(locale);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      recRef.current?.abort();
    };
  }, []);

  const toggleVoice = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      setVoiceNote(
        locale === 'en'
          ? 'Stopped listening. Edit text or tap search.'
          : 'Đã dừng nghe. Bạn có thể sửa nội dung hoặc bấm tìm.',
      );
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!Ctor) {
      setVoiceNote(
        locale === 'en'
          ? 'Voice input is unavailable in this browser. Type your request directly.'
          : 'Trình duyệt này chưa hỗ trợ thu giọng nói trực tiếp. Vui lòng gõ từ khóa hoặc dùng micro bàn phím.',
      );
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = locale === 'en' ? 'en-US' : 'vi-VN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          onChange(transcript);
          setVoiceNote(
            locale === 'en'
              ? `Heard: "${transcript}". Review or press search.`
              : `Đã nhận: "${transcript}". Kiểm tra trước khi tìm.`,
          );
        }
      };
      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === 'not-allowed') {
          setVoiceNote(
            locale === 'en'
              ? 'Microphone permission denied. You can continue typing.'
              : 'Quyền micro bị từ chối. Bạn vẫn tìm kiếm bằng văn bản bình thường.',
          );
        } else {
          setVoiceNote(
            locale === 'en'
              ? 'Could not capture voice clearly. Please type or retry.'
              : 'Chưa nhận rõ giọng nói. Vui lòng thử lại hoặc nhập chữ.',
          );
        }
      };
      rec.onend = () => {
        setListening(false);
      };
      recRef.current = rec;
      setVoiceNote(
        locale === 'en'
          ? 'Listening briefly — no background recording. Tap mic to stop.'
          : 'Đang nghe ngắn (không ghi âm nền). Chạm micro để dừng.',
      );
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setVoiceNote(
        locale === 'en'
          ? 'Voice capture failed to start. Use text search instead.'
          : 'Không thể khởi động micro. Vui lòng nhập văn bản.',
      );
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(value);
        }}
        className="flex items-center gap-1.5 rounded-2xl border border-[#DCE2EC] bg-white p-1.5 pl-3.5 shadow-[0_6px_22px_rgba(10,29,79,0.06)] transition focus-within:border-[#174A91] focus-within:ring-2 focus-within:ring-[#174A91]/15 sm:gap-2 sm:pl-4"
      >
        <Search className="h-5 w-5 shrink-0 text-[#55627A]" aria-hidden="true" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || t.home.searchPlaceholder}
          aria-label={t.home.searchPlaceholder}
          className="min-h-[44px] min-w-0 w-full bg-transparent text-[15px] text-[#0A1D4F] placeholder:text-[#76849C] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setVoiceNote(null);
            }}
            aria-label={locale === 'en' ? 'Clear search' : 'Xóa từ khóa'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#55627A] transition hover:bg-[#F0F3F8]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={toggleVoice}
          aria-label={listening ? (locale === 'en' ? 'Stop listening' : 'Dừng nghe giọng nói') : t.home.micLabel}
          title={listening ? (locale === 'en' ? 'Stop listening' : 'Dừng nghe') : t.home.micLabel}
          className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl transition active:scale-[0.95] ${
            listening
              ? 'bg-[#ED2532] text-white'
              : 'bg-[#0A1D4F] text-white hover:bg-[#174A91]'
          }`}
        >
          {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
        <button
          type="submit"
          aria-label={locale === 'en' ? 'Search' : 'Tìm kiếm'}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#E8EFFC] px-2 text-sm font-semibold text-[#0A1D4F] transition hover:bg-[#D4DBE7] active:scale-[0.96] sm:px-4 whitespace-nowrap"
        >
          <span className="hidden sm:inline">{locale === 'en' ? 'Search' : 'Tìm'}</span>
          <ArrowRight className="h-5 w-5 sm:hidden" />
        </button>
      </form>
      {voiceNote && (
        <p className="mt-2 px-1 text-xs text-[#55627A]" role="status">
          {voiceNote}
        </p>
      )}
    </div>
  );
};
