import React, { useEffect, useState } from 'react';
import { List, Map as MapIcon, MapPin, Navigation, Store } from 'lucide-react';
import { Link } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatVnd } from '../shared/i18n.ts';
import type { ServiceProvider } from '../shared/types.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';

type EnrichedProvider = ServiceProvider & { distanceKm: number | null };

const DISTRICTS = ['all', 'Bình Thạnh', 'Quận 3', 'Phú Nhuận', 'Quận 1', 'Thủ Đức', 'Quận 7'];

export const AroundMePage: React.FC = () => {
  const { bootstrap, locale, api, notify } = useNexa();
  const initialCat = new URLSearchParams(window.location.search).get('cat') || 'all';
  const [cat, setCat] = useState(initialCat);
  const [district, setDistrict] = useState('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locNote, setLocNote] = useState('Đang dùng bộ lọc khu vực thủ công (chưa truy cập vị trí chính xác).');
  const [providers, setProviders] = useState<EnrichedProvider[]>([]);
  const [selectedPin, setSelectedPin] = useState<EnrichedProvider | null>(null);

  const loadServices = async (c: string, d: string, xy: { lat: number; lng: number } | null) => {
    const qs = new URLSearchParams({ category: c, district: d });
    if (xy) {
      qs.set('lat', String(xy.lat));
      qs.set('lng', String(xy.lng));
    }
    const res = await api<{ providers: EnrichedProvider[] }>(`/api/services?${qs.toString()}`);
    if (res.ok) setProviders(res.data.providers);
  };

  useEffect(() => {
    void loadServices(cat, district, coords);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, district, coords]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocNote('Trình duyệt không hỗ trợ định vị. Hãy chọn quận/huyện thủ công bên dưới.');
      return;
    }
    setLocNote('Đang xin quyền vị trí một lần (không theo dõi nền)...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocNote('Đã tính khoảng cách đường chim bay tạm thời (không lưu vị trí chính xác lên máy chủ).');
        notify('Đã cập nhật khoảng cách tham khảo.', 'success');
      },
      () => {
        setLocNote('Bạn chưa cấp quyền vị trí. Vui lòng chọn khu vực thủ công — mọi tính năng vẫn dùng bình thường.');
      },
      { timeout: 6000 },
    );
  };

  const visibleProviders = providers.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.descriptionVi} ${p.district} ${p.offerings.map((o) => o.titleVi).join(' ')}`.toLowerCase().includes(q);
  });

  const shops = (bootstrap?.shops || []).filter((s) => district === 'all' || s.district === district);
  const serviceCats = bootstrap?.serviceCategories || [];

  // Map projection (synthetic HCM bounds, open SVG canvas — zero paid Google Maps calls)
  const project = (lat: number, lng: number) => {
    const minLat = 10.72, maxLat = 10.835, minLng = 106.66, maxLng = 106.76;
    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;
    return { x: Math.max(8, Math.min(92, x)), y: Math.max(10, Math.min(90, y)) };
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#174A91]">Phase 2 Local Life Ecosystem · PREVIEW DEMO</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0A1D4F] sm:text-3xl">
            Xung quanh tôi — Dịch vụ & NEXA Shop mẫu
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs text-[#55627A]">
            Toàn bộ điểm dịch vụ, tọa độ và đánh giá dưới đây là dữ liệu tổng hợp DEMO (chưa phải đối tác thật). Không gọi bản đồ Google trả phí.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[#D4DBE7] bg-[#F7F8FA] p-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold ${
              viewMode === 'list' ? 'bg-white text-[#0A1D4F] shadow-sm' : 'text-[#55627A]'
            }`}
          >
            <List className="h-4 w-4" /> Danh sách
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold ${
              viewMode === 'map' ? 'bg-white text-[#0A1D4F] shadow-sm' : 'text-[#55627A]'
            }`}
          >
            <MapIcon className="h-4 w-4" /> Bản đồ mô phỏng
          </button>
        </div>
      </div>

      {/* Search + Manual Area + Opt-in Geolocation */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <VoiceSearchBar
            value={query}
            onChange={setQuery}
            onSubmit={setQuery}
            placeholder="Tìm cắt tóc, gọi gas, sửa máy lạnh, đồ ăn..."
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5 lg:col-span-6">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            aria-label="Chọn quận/huyện"
            className="min-h-[48px] flex-1 rounded-xl border border-[#D4DBE7] bg-white px-3 text-sm text-[#0A1D4F]"
          >
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>{d === 'all' ? 'Tất cả khu vực TP.HCM (mẫu)' : d}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={requestLocation}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white whitespace-nowrap"
          >
            <Navigation className="h-4 w-4" /> Dùng vị trí của tôi
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-[#55627A]">{locNote}</p>

      {/* Category Filter */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => setCat('all')}
          className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold whitespace-nowrap ${
            cat === 'all' ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A]'
          }`}
        >
          Tất cả dịch vụ
        </button>
        {serviceCats.map((sc) => (
          <button
            key={sc.slug}
            type="button"
            onClick={() => setCat(sc.slug)}
            className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold whitespace-nowrap ${
              cat === sc.slug ? 'bg-[#0A1D4F] text-white' : 'bg-[#F0F3F8] text-[#55627A]'
            }`}
          >
            {locale === 'en' ? sc.nameEn : sc.nameVi}
          </button>
        ))}
      </div>

      {/* Simulated Interactive Map View */}
      {viewMode === 'map' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative h-[380px] overflow-hidden rounded-2xl border border-[#E4E8F0] bg-[#F2F5FA] lg:col-span-8">
            {/* Clean cartographic grid backdrop */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full opacity-40" aria-hidden="true">
              <path d="M0 25 H100 M0 50 H100 M0 75 H100 M25 0 V100 M50 0 V100 M75 0 V100" stroke="#CBD5E1" strokeWidth="0.3" />
              <path d="M10 85 Q40 60 65 48 T95 20" stroke="#93C5FD" strokeWidth="1.6" fill="none" />
            </svg>
            <div className="absolute left-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#55627A] shadow-sm">
              Sơ đồ tọa độ DEMO (TP.HCM) — Chế độ offline-safe miễn phí
            </div>

            {shops.map((s) => {
              const p = project(s.lat, s.lng);
              return (
                <Link
                  key={s.id}
                  to={`/s/${s.slug}`}
                  ariaLabel={`NEXA Shop ${s.name}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#168744] text-white shadow-md hover:scale-110 transition-transform"
                  style={{ left: `${p.x}%`, top: `${p.y}%` } as React.CSSProperties}
                >
                  <Store className="h-3.5 w-3.5" />
                </Link>
              );
            })}

            {visibleProviders.map((sp) => {
              const p = project(sp.lat, sp.lng);
              const active = selectedPin?.id === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSelectedPin(sp)}
                  aria-label={`Chọn ${sp.name}`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-md transition-transform ${
                    active ? 'scale-125 bg-[#ED2532] text-white z-10' : 'bg-[#0A1D4F] text-white hover:scale-110'
                  }`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` } as React.CSSProperties}
                >
                  <MapPin className="h-4 w-4" />
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#E4E8F0] bg-white p-5 lg:col-span-4">
            {selectedPin ? (
              <div>
                <p className="text-xs font-medium text-[#55627A]">Dịch vụ DEMO · {selectedPin.district}</p>
                <h3 className="mt-1 text-lg font-bold text-[#0A1D4F]">{selectedPin.name}</h3>
                <p className="mt-2 text-sm text-[#55627A]">{selectedPin.descriptionVi}</p>
                <p className="mt-3 text-xs text-[#55627A]">
                  Mở cửa: {selectedPin.openingHours || 'Kiểm tra với đối tác'}
                </p>
                <Link
                  to={`/services/provider/${selectedPin.slug}`}
                  className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0A1D4F] px-4 text-sm font-semibold text-white"
                >
                  Xem dịch vụ & Đặt lịch
                </Link>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-center text-center text-sm text-[#55627A]">
                <p className="font-semibold text-[#0A1D4F]">Chạm vào ghim trên bản đồ</p>
                <p className="mt-1 text-xs">Xanh navy: Dịch vụ đời sống DEMO · Xanh lá: NEXA Shop DEMO.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Providers List */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-[#0A1D4F]">Đối tác dịch vụ ({visibleProviders.length})</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleProviders.map((sp) => {
            const first = sp.offerings[0];
            return (
              <div key={sp.id} className="flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-5">
                <div>
                  <p className="text-xs text-[#55627A]">
                    {sp.district} · {sp.distanceKm !== null ? `${sp.distanceKm} km (đường chim bay)` : 'Chưa bật định vị'}
                  </p>
                  <h3 className="mt-1.5 text-base font-bold text-[#0A1D4F]">{sp.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#55627A]">{sp.descriptionVi}</p>
                  <p className="mt-3 text-xs text-[#174A91]">
                    Vì sao đề xuất: Đúng khu vực · {sp.responseSlaLabel}
                  </p>
                  {sp.ratingDemo !== null ? (
                    <p className="mt-1 text-xs text-[#55627A] tabular-nums">
                      Đánh giá DEMO: {sp.ratingDemo}/5 ({sp.reviewsCountDemo} lượt mẫu)
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-[#76849C]">Chưa có đánh giá xác thực</p>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E4E8F0] pt-4">
                  <span className="text-sm font-bold text-[#0A1D4F] tabular-nums">
                    {first.pricingMode === 'QUOTE_REQUIRED'
                      ? 'Cần báo giá'
                      : `${first.pricingMode === 'FROM' ? 'Từ ' : ''}${formatVnd(first.priceVnd || 0, locale)}`}
                  </span>
                  <Link
                    to={`/services/provider/${sp.slug}`}
                    className="inline-flex min-h-[40px] items-center rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    {first.txnType === 'REQUEST_QUOTE' ? 'Báo giá' : 'Xem & đặt'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Approved Demo NEXA Shops */}
      <div className="mt-12 border-t border-[#E4E8F0] pt-8">
        <h2 className="text-lg font-bold text-[#0A1D4F]">Gian hàng NEXA Shop gần khu vực ({shops.length})</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shops.map((s) => (
            <Link key={s.id} to={`/s/${s.slug}`} className="rounded-2xl border border-[#E4E8F0] bg-[#F7F8FA] p-4 transition hover:border-[#168744]">
              <p className="text-xs font-medium text-[#168744]">NEXA Shop DEMO · {s.district}</p>
              <p className="mt-1 text-sm font-bold text-[#0A1D4F]">{s.name}</p>
              <p className="mt-1 text-xs text-[#55627A]">{s.openingHours || 'Kiểm tra với điểm bán'}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
