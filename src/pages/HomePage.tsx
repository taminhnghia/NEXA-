import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Flame,
  Gift,
  MapPin,
  Plus,
  Scissors,
  Share2,
  ShoppingBag,
  ShoppingBasket,
  Store,
  Users,
  UtensilsCrossed,
  Wrench,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatUnitPrice, formatVnd, getDict } from '../shared/i18n.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';

export const HomePage: React.FC = () => {
  const { bootstrap, locale, addToCart, user, cartCount } = useNexa();
  const { navigate } = useRouter();
  const t = getDict(locale);
  const en = locale === 'en';
  const [query, setQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const featuredProducts = (bootstrap?.products || []).filter((p) => p.isFeatured).slice(0, 8);
  const combos = (bootstrap?.combos || []).filter((c) => c.status === 'DEMO_ACTIVE').slice(0, 3);
  const faqs = bootstrap?.faqs || [];

  const handleQuickAdd = (skuId: string) => {
    addToCart(skuId, 1);
    setJustAddedId(skuId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === skuId ? null : curr));
    }, 900);
  };

  const entries = [
    { label: en ? 'Market' : 'Siêu thị', to: '/market', Icon: ShoppingBag, bg: '#E8EFFC', color: '#174A91' },
    { label: en ? 'Smart basket' : 'Giỏ thông minh', to: '/smart-basket', Icon: ShoppingBasket, bg: '#E8F4E9', color: '#168744' },
    { label: 'NEXA Shop', to: '/partners', Icon: Store, bg: '#FFF1D7', color: '#9C6D15' },
    { label: en ? 'Near me' : 'Gần tôi', to: '/around-me', Icon: MapPin, bg: '#E8EFFC', color: '#174A91' },
    { label: en ? 'Food' : 'Đồ ăn', to: '/around-me?cat=do-an', Icon: UtensilsCrossed, bg: '#FBE7E7', color: '#C83537' },
    { label: en ? 'Beauty' : 'Làm đẹp', to: '/around-me?cat=cat-toc', Icon: Scissors, bg: '#F1E6F6', color: '#8058A0' },
    { label: en ? 'Repair' : 'Sửa chữa', to: '/around-me?cat=sua-chua', Icon: Wrench, bg: '#EDF0F5', color: '#52627A' },
    { label: 'Gas', to: '/around-me?cat=goi-gas', Icon: Flame, bg: '#FFF0E2', color: '#B85D24' },
  ];

  const journeys = [
    {
      to: '/onboarding/shopper',
      Icon: ShoppingBag,
      title: en ? 'Shop smarter' : 'Mua sắm thiết yếu',
      desc: en ? 'Explore essentials in seconds' : 'Khám phá & mua ngay chỉ vài chạm',
    },
    {
      to: '/onboarding/nexa_shop',
      Icon: Store,
      title: en ? 'Open NEXA Shop' : 'Mở NEXA Shop',
      desc: en ? 'Create your storefront & QR' : 'Tạo gian hàng số và mã QR chia sẻ',
    },
    {
      to: '/onboarding/partner',
      Icon: Users,
      title: en ? 'Become a partner' : 'Trở thành đối tác',
      desc: en ? 'Grow local business with NEXA' : 'Kết nối dịch vụ & khách hàng quanh bạn',
    },
  ];

  return (
    <div className="nexa-home">
      <div className="nexa-content mx-auto max-w-7xl px-4 sm:px-6">
        {/* Personalized Header + Voice/Text AI Search */}
        <section className="pt-3.5 sm:pt-7">
          <div className="mb-2.5 flex items-end justify-between gap-3 sm:mb-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#55627A] sm:text-xs">
                {user
                  ? en ? 'Welcome back' : 'Chào mừng trở lại'
                  : en ? 'One Touch. Smart Life.' : 'Một chạm · Sống thông minh'}
              </p>
              <h1 className="mt-0.5 truncate text-[clamp(1.25rem,4vw,2.05rem)] font-extrabold leading-tight tracking-[-0.03em] text-[#0A1D4F]">
                {user ? user.name.replace(' (DEMO)', '') : en ? 'What do you need today?' : 'Hôm nay bạn cần gì?'}
              </h1>
            </div>
            <Link
              to="/rewards"
              ariaLabel={en ? 'Rewards & Referral' : 'Ưu đãi & Quyền lợi'}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#E4E8F0] bg-white px-2.5 text-xs font-semibold text-[#0A1D4F] shadow-[0_3px_10px_rgba(10,29,79,0.04)] transition hover:border-[#D6A532] active:scale-[0.97] sm:h-11 sm:rounded-2xl sm:px-3"
            >
              <Gift className="h-4 w-4 text-[#B88722] sm:h-5 sm:w-5" />
              <span className="hidden sm:inline">{en ? 'Rewards' : 'Ưu đãi'}</span>
            </Link>
          </div>

          <VoiceSearchBar
            value={query}
            onChange={setQuery}
            placeholder={en ? 'Search or speak what you need…' : 'Tìm sản phẩm, hoặc nói nhu cầu…'}
            onSubmit={(q) => {
              if (q.trim()) navigate(`/assistant?q=${encodeURIComponent(q.trim())}`);
              else navigate('/market');
            }}
          />
        </section>

        {/* Compact Needs Shortcuts — immediately visible above the fold on mobile */}
        <section className="mt-4 sm:mt-6">
          <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3.5">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-[#0A1D4F] sm:text-lg">
              {en ? 'Explore needs' : 'Nhu cầu hôm nay'}
            </h2>
            <Link to="/around-me" className="nexa-more">
              <span>{en ? 'Around me' : 'Xung quanh'}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-x-2 gap-y-2.5 sm:grid-cols-8 sm:gap-4">
            {entries.map(({ label, to, Icon, bg, color }) => (
              <Link key={to} to={to} className="nexa-entry group !min-h-[68px] !gap-1.5 sm:!min-h-[82px] sm:!gap-2">
                <span className="nexa-entry-icon !h-12 !w-12 !rounded-2xl sm:!h-[64px] sm:!w-[64px] sm:!rounded-[22px]" style={{ background: bg, color }}>
                  <Icon className="h-5 w-5 sm:h-7 sm:w-7" strokeWidth={1.85} />
                </span>
                <span className="text-center text-[11px] font-semibold leading-tight text-[#0A1D4F] sm:text-xs">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Top 3 Tailored Suggestions — high-intent quick picks right near top on mobile */}
        {featuredProducts.length > 0 && (
          <section className="mt-4 sm:mt-6" aria-label={en ? '3 picks for you' : '3 gợi ý phù hợp cho bạn'}>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-[#0A1D4F] sm:text-lg">
                {en ? '3 picks for you' : '3 gợi ý phù hợp'}
              </h2>
              <Link to="/smart-basket" className="nexa-more">
                <span>{en ? 'Smart basket' : 'Giỏ thông minh'}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
              {featuredProducts.slice(0, 3).map((p) => {
                const sku = p.skus[0];
                if (!sku) return null;
                const available = Math.max(0, sku.stockQty - sku.reservedQty) > 0;
                const isJustAdded = justAddedId === sku.id;
                return (
                  <article
                    key={`top-${p.id}`}
                    className="nexa-card flex items-center gap-3 bg-white p-2.5 sm:p-3"
                  >
                    <Link
                      to={`/products/${p.id}`}
                      className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E4E8F0] sm:h-16 sm:w-16"
                    >
                      <ProductVisual product={p} className="h-full w-full" compact />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${p.id}`}
                        className="line-clamp-1 text-[13px] font-bold text-[#0A1D4F] hover:text-[#174A91] sm:text-sm"
                      >
                        {en ? p.nameEn : p.nameVi}
                      </Link>
                      <p className="mt-0.5 truncate text-[11px] text-[#55627A] tabular-nums">
                        {sku.label} · <strong className="text-[#0A1D4F]">{formatVnd(sku.priceVnd, locale)}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(sku.id)}
                      disabled={!available}
                      aria-label={`${t.common.addToCart}: ${en ? p.nameEn : p.nameVi}`}
                      className={`nexa-add-button flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-40 ${
                        isJustAdded ? 'bg-[#168744]' : 'bg-[#0A1D4F] hover:bg-[#174A91]'
                      }`}
                    >
                      {isJustAdded ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <Plus className="h-4 w-4" strokeWidth={2.4} />}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Slim Hero Visual Banner — compact on mobile, expressive on desktop */}
        <section
          className="nexa-hero mt-4 overflow-hidden rounded-[20px] shadow-[0_8px_24px_rgba(10,29,79,0.05)] sm:mt-6 sm:rounded-[30px]"
          aria-label={en ? 'Shop everyday essentials' : 'Mua sắm thiết yếu'}
        >
          <div className="nexa-hero-photo" aria-hidden="true" />
          <div className="nexa-hero-copy">
            <p className="text-[10px] font-bold tracking-[0.04em] text-[#168744] sm:text-xs">
              {en ? 'Everyday essentials' : 'Thiết yếu mỗi ngày'}
            </p>
            <h2 className="mt-1 text-[clamp(1.05rem,4.5vw,2.75rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A1D4F]">
              {en ? 'Shop smarter. Live simpler.' : <>Mua thông minh.<br className="hidden sm:block" /> Sống đơn giản.</>}
            </h2>
            <p className="mt-2 hidden max-w-[300px] text-sm leading-relaxed text-[#55627A] sm:block">
              {en
                ? 'Choose essentials for your home and reorder in just a few taps.'
                : 'Chọn đúng nhu cầu cho gia đình và mua lại chỉ với một chạm.'}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-2.5">
              <Link
                to="/market"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#0A1D4F] px-3.5 text-xs font-bold text-white transition hover:bg-[#174A91] active:scale-[0.97] sm:min-h-[44px] sm:gap-2 sm:px-6 sm:text-sm whitespace-nowrap"
              >
                <span>{en ? 'Shop now' : 'Mua ngay'}</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
              {cartCount > 0 && (
                <Link
                  to="/cart"
                  className="hidden min-h-[44px] items-center gap-1.5 rounded-xl bg-white/90 px-4 text-xs font-bold text-[#0A1D4F] shadow-sm transition hover:bg-white sm:inline-flex whitespace-nowrap"
                >
                  <span>{en ? `Open cart (${cartCount})` : `Xem giỏ (${cartCount})`}</span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Featured Essentials — 2-col mobile / 3-col tablet / 4-col desktop + One-Touch Add */}
        <section className="nexa-section">
          <div className="nexa-section-heading">
            <h2>{en ? 'For your daily needs' : 'Thiết yếu cho bạn'}</h2>
            <Link to="/market" className="nexa-more">
              <span>{t.home.seeAll}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
            {featuredProducts.map((p) => {
              const sku = p.skus[0];
              if (!sku) return null;
              const isComingSoon = sku.availability === 'COMING_SOON' || p.lifecycleStatus === 'COMING_SOON';
              const isUnverified = isComingSoon || sku.orderable === false || sku.availability === 'UNVERIFIED';
              const available = !isUnverified && Math.max(0, sku.stockQty - sku.reservedQty) > 0;
              const isJustAdded = justAddedId === sku.id;
              return (
                <article key={p.id} className="nexa-card flex min-w-0 flex-col overflow-hidden bg-white">
                  <Link to={`/products/${p.id}`} className="block">
                    <ProductVisual product={p.imageUrl ? p : { ...p, imageUrl: sku.imageUrl }} />
                  </Link>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <p className="truncate text-[11px] text-[#55627A]">
                      {sku.label}{isComingSoon ? ' · Coming Soon' : isUnverified ? (en ? ' · Ref. only' : ' · Chờ tồn kho') : ''}
                    </p>
                    <Link
                      to={`/products/${p.id}`}
                      className="mt-1 line-clamp-2 min-h-[2.45rem] text-sm font-bold leading-snug text-[#0A1D4F] hover:text-[#174A91] sm:text-[15px]"
                    >
                      {en ? p.nameEn : p.nameVi}
                    </Link>
                    <div className="mt-auto flex items-center justify-between gap-1.5 pt-3">
                      <div className="min-w-0">
                        <p className="text-[clamp(0.92rem,2vw,1.18rem)] font-extrabold tabular-nums text-[#0A1D4F]">
                          {formatVnd(sku.priceVnd, locale)}
                        </p>
                        <p className="truncate text-[10px] text-[#55627A] tabular-nums">
                          {formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(sku.id)}
                        disabled={!available}
                        aria-label={
                          isUnverified
                            ? (en ? 'Stock unverified' : 'Chưa xác nhận tồn kho')
                            : `${t.common.addToCart}: ${en ? p.nameEn : p.nameVi}`
                        }
                        className={`nexa-add-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white disabled:cursor-not-allowed disabled:bg-[#C5CFE0] ${
                          isJustAdded
                            ? 'bg-[#168744]'
                            : 'bg-[#0A1D4F] hover:bg-[#174A91]'
                        }`}
                      >
                        {isJustAdded ? (
                          <Check className="h-5 w-5" strokeWidth={2.5} />
                        ) : (
                          <Plus className="h-5 w-5" strokeWidth={2.3} />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {featuredProducts.length === 0 && (
            <p className="py-6 text-sm text-[#55627A]" role="status">
              {en ? 'No featured products available.' : 'Chưa có sản phẩm nổi bật.'}
            </p>
          )}
        </section>

        {/* Smart Basket Banner */}
        <section className="nexa-section">
          <Link
            to="/smart-basket"
            className="flex items-center justify-between gap-4 rounded-[22px] bg-[#E9F4EC] p-5 transition hover:bg-[#DFEFE4] sm:p-7"
          >
            <div className="flex items-center gap-3.5 sm:gap-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#168744] text-white sm:h-16 sm:w-16">
                <ShoppingBasket className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-[#0A1D4F] sm:text-lg">
                  {en ? 'Smart Basket' : 'Giỏ nhu cầu thông minh'}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                  {en
                    ? 'Set your budget and build your household basket in one tap.'
                    : 'Chọn ngân sách, gợi ý giỏ thiết yếu theo số người dùng.'}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#168744]" />
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm font-semibold">
            {user && (
              <Link to="/orders" className="inline-flex items-center gap-1.5 text-[#174A91] hover:underline">
                <span>{en ? 'Reorder from past orders' : 'Mua lại từ đơn hàng'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link to="/rewards" className="inline-flex items-center gap-1.5 text-[#0A1D4F] hover:text-[#174A91] hover:underline">
              <Share2 className="h-4 w-4 text-[#D6A532]" />
              <span>{en ? 'Share & invite friends' : 'Chia sẻ & giới thiệu bạn bè'}</span>
            </Link>
          </div>
        </section>

        {/* Curated Combos */}
        {combos.length > 0 && (
          <section className="nexa-section">
            <div className="nexa-section-heading">
              <h2>{t.home.combosTitle}</h2>
              <Link to="/smart-basket" className="nexa-more">
                <span>{en ? 'Customize' : 'Tùy chỉnh'}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              {combos.map((c) => (
                <Link
                  key={c.id}
                  to={`/smart-basket?preset=${c.audience}`}
                  className="nexa-card flex items-center justify-between gap-3 bg-white p-4 sm:p-5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#168744]">
                      {c.peopleCount} {en ? 'people' : 'người'} · DEMO
                    </p>
                    <h3 className="mt-1 truncate font-bold text-[#0A1D4F]">
                      {en ? c.titleEn : c.titleVi}
                    </h3>
                    <p className="mt-1.5 text-sm font-extrabold text-[#0A1D4F] tabular-nums">
                      {formatVnd(c.bundlePriceVnd, locale)}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#55627A]" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Grow with NEXA — Compact 3-Card Strip */}
        <section className="nexa-section">
          <div className="nexa-section-heading">
            <h2>{en ? 'Grow with NEXA' : 'Cùng NEXA phát triển'}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {journeys.map(({ to, Icon, title, desc }) => (
              <Link key={to} to={to} className="nexa-card flex items-center gap-3.5 bg-white p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EFFC] text-[#174A91]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-extrabold text-[#0A1D4F]">{title}</h3>
                  <p className="mt-0.5 text-xs text-[#55627A]">{desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#174A91]" />
              </Link>
            ))}
          </div>
        </section>

        {/* Clean FAQ Accordion */}
        <section className="nexa-section pb-10 sm:pb-14">
          <div className="nexa-section-heading">
            <h2>{t.home.faqTitle}</h2>
            <Link to="/help" className="nexa-more">
              <span>{en ? 'Help' : 'Trợ giúp'}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="nexa-card divide-y divide-[#E4E8F0] bg-white px-4 sm:px-6">
            {faqs.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-3">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqId(open ? null : faq.id)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#0A1D4F]"
                  >
                    <span>{en ? faq.questionEn : faq.questionVi}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#55627A] transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <p className="pb-2 text-sm leading-relaxed text-[#55627A]">
                      {en ? faq.answerEn : faq.answerVi}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
