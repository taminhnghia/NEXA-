import React from 'react';
import { AppShell } from './components/AppShell.tsx';
import { NexaProvider, useNexa } from './lib/context.tsx';
import { Link, matchRoute, RouterProvider, useRouter } from './lib/router.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { MarketPage } from './pages/MarketPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { SmartBasketPage } from './pages/SmartBasketPage.tsx';
import { CartPage, CheckoutPage, OrdersPage } from './pages/CartCheckoutOrdersPage.tsx';
import { OnboardingJourneyPage, StartHubPage } from './pages/OnboardingPage.tsx';
import { AroundMePage } from './pages/AroundMePage.tsx';
import { ServiceProviderPage } from './pages/ServiceProviderPage.tsx';
import { AssistantPage } from './pages/AssistantPage.tsx';
import { DigitalEconomyRoadmapPage, RewardsPage } from './pages/RewardsPage.tsx';
import { PartnerApplyPage, PartnersPage, ShopStorefrontPage } from './pages/PartnerShopPage.tsx';
import {
  AcademyPage,
  AccountPage,
  CommunityPage,
  HelpCenterPage,
  SupplyWarehousePage,
} from './pages/CommunityAcademySupplyPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { RoarBrandStorePage } from './pages/RoarBrandStorePage.tsx';
import { MultiBrandStorePage } from './pages/MultiBrandStorePage.tsx';
import { PureOemPage } from './pages/PureOemPage.tsx';
import { AboutCommercialPage, WikiPage } from './pages/AboutWikiPage.tsx';

function RouteSwitch() {
  const { path } = useRouter();
  const { loading, loadError, refreshBootstrap } = useNexa();

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#F0F3F8]" />
        <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded-lg bg-[#F0F3F8]" />
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-[#F0F3F8]" />
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0A1D4F]">Không thể tải dữ liệu</h1>
        <p className="mt-2 text-sm text-[#55627A]">{loadError}</p>
        <button
          type="button"
          onClick={() => void refreshBootstrap()}
          className="mt-5 min-h-[44px] rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white"
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (path === '/') return <HomePage />;
  if (path === '/start') return <StartHubPage />;

  const onboardingMatch = matchRoute('/onboarding/:journey', path);
  if (onboardingMatch) return <OnboardingJourneyPage journey={onboardingMatch.journey} />;

  if (path === '/market' || path === '/search') return <MarketPage />;

  const catMatch = matchRoute('/categories/:slug', path);
  if (catMatch) return <MarketPage initialCategory={catMatch.slug} />;

  if (path === '/shop/roar-coffee') return <RoarBrandStorePage />;
  if (path === '/shop/pure-oils') return <MultiBrandStorePage brandKey="pure" />;
  if (path === '/shop/onlin') return <MultiBrandStorePage brandKey="onlin" />;
  if (path === '/shop/kittdy') return <MultiBrandStorePage brandKey="onlin" initialProductLine="pl-kittdy" />;
  if (path === '/shop/yuri') return <MultiBrandStorePage brandKey="onlin" initialProductLine="pl-yuri" />;
  if (path === '/shop/dalat-natural-food' || path === '/shop/dnf') return <MultiBrandStorePage brandKey="dnf" />;
  if (path === '/oem/pure') return <PureOemPage />;

  const brandMatch = matchRoute('/brands/:id', path);
  if (brandMatch) {
    if (brandMatch.id === 'br-roar' || brandMatch.id === 'roar-coffee') return <RoarBrandStorePage />;
    if (brandMatch.id === 'br-pure' || brandMatch.id === 'pure-oils' || brandMatch.id === 'pure') {
      return <MultiBrandStorePage brandKey="pure" />;
    }
    if (brandMatch.id === 'br-onlin' || brandMatch.id === 'onlin') return <MultiBrandStorePage brandKey="onlin" />;
    if (brandMatch.id === 'br-kittdy' || brandMatch.id === 'kittdy') {
      return <MultiBrandStorePage brandKey="onlin" initialProductLine="pl-kittdy" />;
    }
    if (brandMatch.id === 'br-yuri' || brandMatch.id === 'yuri') {
      return <MultiBrandStorePage brandKey="onlin" initialProductLine="pl-yuri" />;
    }
    if (brandMatch.id === 'br-dnf' || brandMatch.id === 'dalat-natural-food' || brandMatch.id === 'dnf') {
      return <MultiBrandStorePage brandKey="dnf" />;
    }
    return <MarketPage initialBrand={brandMatch.id} />;
  }

  const prodMatch = matchRoute('/products/:id', path);
  if (prodMatch) return <ProductDetailPage productId={prodMatch.id} />;

  if (path === '/smart-basket') return <SmartBasketPage />;
  if (path === '/cart') return <CartPage />;
  if (path === '/checkout') return <CheckoutPage />;
  if (path === '/orders' || path === '/addresses') return <OrdersPage />;

  const ordMatch = matchRoute('/orders/:id', path);
  if (ordMatch) return <OrdersPage orderId={ordMatch.id} />;

  if (path === '/around-me' || path === '/services') return <AroundMePage />;

  const spMatch = matchRoute('/services/provider/:slug', path);
  if (spMatch) return <ServiceProviderPage slug={spMatch.slug} />;

  if (path === '/assistant') return <AssistantPage />;
  if (path.startsWith('/rewards') || path === '/offers' || path === '/referrals' || path === '/club') {
    return <RewardsPage />;
  }
  if (path === '/roadmap/digital-economy') return <DigitalEconomyRoadmapPage />;

  if (path === '/partners' || path === '/partner/dashboard' || path === '/partner/store') {
    return <PartnersPage />;
  }
  if (path === '/partner/apply') return <PartnerApplyPage />;

  const shopMatch = matchRoute('/s/:storeSlug', path);
  if (shopMatch) return <ShopStorefrontPage slug={shopMatch.storeSlug} />;

  if (path === '/supplier' || path === '/warehouse' || path === '/fulfillment') {
    return <SupplyWarehousePage />;
  }
  if (path === '/community' || path === '/creator') return <CommunityPage />;
  if (path === '/academy') return <AcademyPage />;
  if (path === '/about') return <AboutCommercialPage />;
  if (path === '/wiki') return <WikiPage />;
  if (path === '/help') return <HelpCenterPage />;
  if (path === '/account' || path === '/auth') return <AccountPage />;

  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminPage subRoute={path} />;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="font-mono-tabular text-sm font-bold text-[#174A91]">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-[#0A1D4F]">Không tìm thấy trang này</h1>
      <p className="mt-2 text-sm text-[#55627A]">Đường dẫn bạn truy cập không tồn tại hoặc đã thay đổi.</p>
      <Link to="/" className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white">
        Về Trang chủ
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <NexaProvider>
        <AppShell>
          <RouteSwitch />
        </AppShell>
      </NexaProvider>
    </RouterProvider>
  );
}
