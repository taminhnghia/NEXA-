import React, { useState } from 'react';
import {
  Grid2x2,
  Home,
  RefreshCw,
  ShoppingBag,
  Store,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { NexaLogo } from './NexaLogo.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { getDict } from '../shared/i18n.ts';

const PWAUpdateNotice: React.FC = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(76px+env(safe-area-inset-bottom,0px))] left-4 right-4 z-50 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0A1D4F] px-4 py-3 text-xs text-white shadow-xl md:bottom-6 md:left-auto md:right-6 md:max-w-sm"
    >
      <span className="font-medium">Có phiên bản NEXA mới. Giỏ hàng vẫn được giữ nguyên.</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void updateServiceWorker(true)}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#D6A532] px-3 text-xs font-bold text-[#0A1D4F]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Cập nhật
        </button>
        <button
          type="button"
          aria-label="Để sau"
          onClick={() => setNeedRefresh(false)}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { path } = useRouter();
  const { locale, setLocale, cartCount, user, isOnline, bootstrap } = useNexa();
  const t = getDict(locale);
  const [bannerOpen, setBannerOpen] = useState(true);

  const isAdminRoute = path.startsWith('/admin');
  const isAround = path.startsWith('/around-me') || path.startsWith('/services');
  const isHome = path === '/' || path.startsWith('/smart-basket') || path.startsWith('/assistant');
  const isCatalog = path.startsWith('/market') || path.startsWith('/products') || path.startsWith('/shop/');
  const isStores = path.startsWith('/nexa-shop') || path.startsWith('/partners') || path.startsWith('/s/') || isAround;
  const isCart = path.startsWith('/cart') || path.startsWith('/checkout');
  const isAccount =
    path.startsWith('/account') ||
    path.startsWith('/orders') ||
    path.startsWith('/rewards') ||
    path.startsWith('/auth');

  const canSeeAdmin =
    user &&
    user.roles.some((r) =>
      ['superadmin', 'admin', 'finance', 'compliance', 'catalog_manager', 'community_manager', 'support'].includes(r),
    );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#0F1C3A]">
      {/* Slim dismissible preview banner (<= 32px) */}
      {bannerOpen && bootstrap?.mode === 'PREVIEW_DEMO' && (
        <div className="flex min-h-[30px] items-center justify-between gap-2 bg-[#0A1D4F] px-3 py-1 text-[11px] font-medium text-white sm:px-6">
          <p className="truncate">{t.demoBanner}</p>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Ẩn thanh thông báo demo"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded hover:bg-white/15"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Clean 3-zone top bar contract with approved master lockup */}
      <header className="sticky top-0 z-30 border-b border-[#E4E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-3 px-4 sm:h-[74px] sm:gap-8 sm:px-6">
          {/* Zone 1: Approved NEXA master lockup */}
          <Link to="/" className="shrink-0" ariaLabel="NEXA — THINK FORWARD">
            <NexaLogo variant="corporate" size="sm" showSlogan />
          </Link>

          {/* Zone 2: 4–5 clean single-line nav links (desktop) */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#55627A] md:flex" aria-label="Điều hướng chính">
            <Link
              to="/market"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0A1D4F] ${
                path.startsWith('/market') || path.startsWith('/products') || path.startsWith('/smart-basket')
                  ? 'font-bold text-[#0A1D4F] underline decoration-[#174A91] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              {t.nav.market}
            </Link>
            <Link
              to="/around-me"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0A1D4F] ${
                isAround ? 'font-bold text-[#0A1D4F] underline decoration-[#174A91] decoration-2 underline-offset-8' : ''
              }`}
            >
              {t.nav.aroundMe}
            </Link>
            <Link
              to="/partners"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0A1D4F] ${
                path.startsWith('/partner') || path.startsWith('/s/')
                  ? 'font-bold text-[#0A1D4F] underline decoration-[#174A91] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              {t.nav.shop}
            </Link>
            <Link
              to="/community"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0A1D4F] ${
                path.startsWith('/community') || path.startsWith('/academy')
                  ? 'font-bold text-[#0A1D4F] underline decoration-[#174A91] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              {t.nav.community}
            </Link>
            {canSeeAdmin && (
              <Link
                to="/admin"
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0A1D4F] ${
                  isAdminRoute ? 'font-bold text-[#0A1D4F] underline decoration-[#174A91] decoration-2 underline-offset-8' : ''
                }`}
              >
                {t.nav.admin}
              </Link>
            )}
          </nav>

          {/* Zone 3: Compact right action */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <PWAInstallButton variant="header" />
            <Link
              to="/cart"
              ariaLabel={`${t.nav.cart} (${cartCount})`}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E4E8F0] bg-white px-3 text-sm font-semibold text-[#0A1D4F] transition hover:bg-[#F7F8FA] md:inline-flex whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">{cartCount}</span>
            </Link>
            <Link
              to="/account"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#0A1D4F] px-3.5 text-xs font-semibold text-white transition hover:bg-[#174A91] active:scale-[0.97] sm:px-4 whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span>{user ? user.name.split(' ')[0] : t.nav.account}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content with smooth route transition */}
      <main key={path} className="nexa-page-enter min-w-0 flex-1 pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-0">
        {children}
      </main>

      {/* Offline indicator */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 left-4 z-40 inline-flex items-center gap-2 rounded-xl bg-[#0A1D4F] px-3.5 py-2 text-xs font-medium text-white shadow-lg md:bottom-6"
        >
          <WifiOff className="h-4 w-4 text-[#D6A532]" />
          <span>Đang ngoại tuyến — Hiển thị dữ liệu công khai đã lưu.</span>
        </div>
      )}

      {/* Footer (streamlined on mobile, rich on desktop) */}
      <footer className="border-t border-[#E4E8F0] bg-white pb-[calc(76px+env(safe-area-inset-bottom,0px))] md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <NexaLogo variant="corporate" showSlogan size="md" />
              <p className="mt-4 max-w-md text-xs leading-relaxed text-[#55627A]">{t.footer.note}</p>
              <p className="mt-1.5 text-xs text-[#55627A]">{t.footer.ownerNote}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-lg border border-[#D4DBE7] bg-[#F7F8FA] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setLocale('vi')}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      locale === 'vi' ? 'bg-[#0A1D4F] text-white' : 'text-[#55627A] hover:text-[#0A1D4F]'
                    }`}
                  >
                    VI
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      locale === 'en' ? 'bg-[#0A1D4F] text-white' : 'text-[#55627A] hover:text-[#0A1D4F]'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden md:block">
              <h4 className="text-sm font-bold text-[#0A1D4F]">Hệ sinh thái</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#55627A]">
                <li><Link to="/market" className="hover:text-[#0A1D4F]">Cửa hàng thiết yếu</Link></li>
                <li><Link to="/smart-basket" className="hover:text-[#0A1D4F]">Smart Basket</Link></li>
                <li><Link to="/around-me" className="hover:text-[#0A1D4F]">Xung quanh tôi (Phase 2 DEMO)</Link></li>
                <li><Link to="/partners" className="hover:text-[#0A1D4F]">NEXA Shop & Đối tác</Link></li>
                <li><Link to="/assistant" className="hover:text-[#0A1D4F]">Trợ lý tra cứu nội bộ</Link></li>
              </ul>
            </div>

            <div className="hidden md:block">
              <h4 className="text-sm font-bold text-[#0A1D4F]">{t.footer.policies}</h4>
              <ul className="mt-3 space-y-2 text-sm text-[#55627A]">
                <li><Link to="/rewards" className="hover:text-[#0A1D4F]">Quyền lợi & Sổ cái</Link></li>
                <li><Link to="/about" className="hover:text-[#0A1D4F]">Giới thiệu thương mại</Link></li>
                <li><Link to="/wiki" className="hover:text-[#0A1D4F]">NEXA Wiki</Link></li>
                <li><Link to="/roadmap/digital-economy" className="hover:text-[#0A1D4F]">{t.footer.roadmap}</Link></li>
                <li><Link to="/academy" className="hover:text-[#0A1D4F]">{t.footer.academy}</Link></li>
                <li><Link to="/help" className="hover:text-[#0A1D4F]">{t.footer.help}</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-[#174A91] md:hidden">
            <Link to="/community">{t.nav.community}</Link>
            <Link to="/academy">{t.footer.academy}</Link>
            <Link to="/rewards">{locale === 'en' ? 'Rewards' : 'Quyền lợi'}</Link>
            <Link to="/help">{t.footer.help}</Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E8F0] pt-5 text-xs text-[#55627A]">
            <span>© 2026 NEXA LIFE — THINK FORWARD</span>
            <span>PREVIEW_DEMO · Indexing OFF · Không thu tiền thật</span>
          </div>
        </div>
      </footer>

      {/* Mobile 5-Tab Fixed Bottom Navigation (V3.9: Trang chủ | Danh mục | Gian hàng | Giỏ hàng | Tài khoản) */}
      <nav
        aria-label="Điều hướng di động"
        className="nexa-tabbar fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E8F0] bg-white/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-[64px] grid-cols-5 items-center">
          <Link
            to="/"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              isHome ? 'nexa-tab-active text-[#0A1D4F]' : 'text-[#55627A]'
            }`}
          >
            <span className="nexa-tab-icon">
              <Home className="h-[19px] w-[19px]" strokeWidth={isHome ? 2.3 : 1.8} />
            </span>
            <span className="truncate">{t.nav.home}</span>
          </Link>
          <Link
            to="/market"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              isCatalog ? 'nexa-tab-active text-[#0A1D4F]' : 'text-[#55627A]'
            }`}
          >
            <span className="nexa-tab-icon">
              <Grid2x2 className="h-[19px] w-[19px]" strokeWidth={isCatalog ? 2.3 : 1.8} />
            </span>
            <span className="truncate">{locale === 'en' ? 'Catalog' : 'Danh mục'}</span>
          </Link>
          <Link
            to="/nexa-shop"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              isStores ? 'nexa-tab-active text-[#0A1D4F]' : 'text-[#55627A]'
            }`}
          >
            <span className="nexa-tab-icon">
              <Store className="h-[19px] w-[19px]" strokeWidth={isStores ? 2.3 : 1.8} />
            </span>
            <span className="truncate">{locale === 'en' ? 'Stores' : 'Gian hàng'}</span>
          </Link>
          <Link
            to="/cart"
            className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              isCart ? 'nexa-tab-active text-[#0A1D4F]' : 'text-[#55627A]'
            }`}
          >
            <span className="relative nexa-tab-icon">
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={isCart ? 2.3 : 1.8} />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ED2532] px-1 text-[10px] font-bold text-white tabular-nums">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="truncate">{t.nav.cart}</span>
          </Link>
          <Link
            to="/account"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
              isAccount ? 'nexa-tab-active text-[#0A1D4F]' : 'text-[#55627A]'
            }`}
          >
            <span className="nexa-tab-icon">
              <User className="h-[19px] w-[19px]" strokeWidth={isAccount ? 2.3 : 1.8} />
            </span>
            <span className="truncate">{locale === 'en' ? 'Account' : 'Tài khoản'}</span>
          </Link>
        </div>
      </nav>
      <PWAUpdateNotice />
    </div>
  );
};
