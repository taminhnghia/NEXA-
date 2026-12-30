import React, { useState } from 'react';
import {
  ArrowRight, ChevronDown, ChevronRight, Flame, Gift, MapPin, Plus, Scissors,
  ShoppingBag, ShoppingBasket, Store, Users, UtensilsCrossed, Wrench,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useNexa } from '../lib/context.tsx';
import { formatUnitPrice, formatVnd, getDict } from '../shared/i18n.ts';
import { VoiceSearchBar } from '../components/VoiceSearchBar.tsx';
import { ProductVisual } from '../components/ProductVisual.tsx';

export const HomePage: React.FC = () => {
  const { bootstrap, locale, addToCart, user } = useNexa();
  const { navigate } = useRouter();
  const t = getDict(locale);
  const en = locale === 'en';
  const [query, setQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const featuredProducts = (bootstrap?.products || []).filter(p => p.isFeatured).slice(0, 8);
  const combos = (bootstrap?.combos || []).filter(c => c.status === 'DEMO_ACTIVE').slice(0, 3);
  const faqs = bootstrap?.faqs || [];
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
    { to: '/onboarding/shopper', Icon: ShoppingBag, title: en ? 'Shop smarter' : 'Mua sắm', desc: en ? 'Start your personal experience' : 'Bắt đầu trải nghiệm của bạn' },
    { to: '/onboarding/nexa_shop', Icon: Store, title: en ? 'Open NEXA Shop' : 'Mở NEXA Shop', desc: en ? 'Create your storefront & QR' : 'Tạo gian hàng số và mã QR' },
    { to: '/onboarding/partner', Icon: Users, title: en ? 'Become a partner' : 'Trở thành đối tác', desc: en ? 'Explore local business opportunities' : 'Khám phá cơ hội hợp tác' },
  ];
  return (
    <div className="nexa-home">
      <div className="nexa-content mx-auto max-w-7xl px-4 sm:px-6">
        <section className="pt-5 sm:pt-8">
          <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
            <div>
              <p className="text-xs font-semibold text-[#55627A]">{user ? (en ? 'Welcome back' : 'Chào mừng bạn trở lại') : (en ? 'Good to see you' : 'Chào bạn!')}</p>
              <h1 className="mt-1 text-[clamp(1.45rem,4vw,2.15rem)] font-extrabold leading-tight tracking-[-0.04em] text-[#0A1D4F]">{user ? user.name : (en ? 'What do you need today?' : 'Hôm nay cần gì?')}</h1>
            </div>
            <Link to="/rewards" ariaLabel={en ? 'Rewards' : 'Quyền lợi'} className="nexa-reward-link flex h-11 shrink-0 items-center gap-2 rounded-2xl border border-[#E4E8F0] bg-white px-3 text-xs font-semibold text-[#0A1D4F]">
              <Gift className="h-5 w-5 text-[#B88722]" /><span className="hidden sm:inline">{en ? 'Rewards' : 'Quyền lợi'}</span>
            </Link>
          </div>
          <VoiceSearchBar value={query} onChange={setQuery} placeholder={en ? 'Search or speak your request' : 'Tìm sản phẩm, hoặc nói nhu cầu…'} onSubmit={q => { if (q.trim()) navigate(`/assistant?q=${encodeURIComponent(q.trim())}`); }} />
        </section>

        <section className="nexa-hero mt-5 overflow-hidden rounded-[24px] sm:mt-6 sm:rounded-[32px]" aria-label={en ? 'Shop everyday essentials' : 'Mua sắm thiết yếu'}>
          <div className="nexa-hero-photo" aria-hidden="true" />
          <div className="nexa-hero-copy">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#168744] sm:text-xs">{en ? 'Everyday essentials' : 'Thiết yếu mỗi ngày'}</p>
            <h2 className="mt-2 text-[clamp(1.55rem,5vw,3rem)] font-extrabold leading-[1.09] tracking-[-0.04em] text-[#0A1D4F]">{en ? 'Shop smarter. Live simpler.' : <>Mua thông minh.<br className="hidden sm:block"/> Sống đơn giản.</>}</h2>
            <p className="mt-2 hidden max-w-[290px] text-sm leading-relaxed text-[#55627A] sm:block">{en ? 'Find essentials for your home in just a few taps.' : 'Chọn đúng nhu cầu cho gia đình, chỉ với vài chạm.'}</p>
            <Link to="/market" className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0A1D4F] px-4 text-xs font-bold text-white transition hover:bg-[#174A91] sm:mt-6 sm:px-6 sm:text-sm">{en ? 'Shop now' : 'Mua ngay'}<ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>

        <section className="nexa-section">
          <div className="nexa-section-heading">
            <h2>{en ? 'Explore services' : 'Bạn muốn làm gì?'}</h2>
            <Link to="/start" className="nexa-more">{en ? 'Get started' : 'Bắt đầu'}<ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-8 sm:gap-4">
            {entries.map(({label,to,Icon,bg,color}) => <Link key={to} to={to} className="nexa-entry group">
              <span className="nexa-entry-icon" style={{background:bg,color}}><Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.85} /></span>
              <span className="text-center text-[11px] font-semibold leading-tight text-[#0A1D4F] sm:text-xs">{label}</span>
            </Link>)}
          </div>
        </section>

        <section className="nexa-section">
          <div className="nexa-section-heading">
            <h2>{en ? 'For your daily needs' : 'Thiết yếu cho bạn'}</h2>
            <Link to="/market" className="nexa-more">{t.home.seeAll}<ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
            {featuredProducts.map(p => {
              const sku = p.skus[0];
              if (!sku) return null;
              const available = Math.max(0, sku.stockQty - sku.reservedQty) > 0;
              return <article key={p.id} className="nexa-card flex min-w-0 flex-col overflow-hidden bg-white">
                <Link to={`/products/${p.id}`} className="block"><ProductVisual product={p} /></Link>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <p className="text-[11px] text-[#55627A]">{sku.label}</p>
                  <Link to={`/products/${p.id}`} className="mt-1 min-h-[2.5rem] text-sm font-bold leading-snug text-[#0A1D4F] sm:text-[15px]">{en ? p.nameEn : p.nameVi}</Link>
                  <div className="mt-auto flex items-center justify-between gap-1 pt-3">
                    <div className="min-w-0">
                      <p className="text-[clamp(0.91rem,2vw,1.2rem)] font-extrabold tabular-nums text-[#0A1D4F]">{formatVnd(sku.priceVnd, locale)}</p>
                      <p className="truncate text-[10px] text-[#55627A]">{formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}</p>
                    </div>
                    <button type="button" onClick={() => addToCart(sku.id, 1)} disabled={!available}
                      aria-label={`${t.common.addToCart}: ${en ? p.nameEn : p.nameVi}`}
                      className="nexa-add-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0A1D4F] text-white hover:bg-[#174A91] disabled:opacity-40">
                      <Plus className="h-5 w-5" strokeWidth={2.3} />
                    </button>
                  </div>
                </div>
              </article>;
            })}
          </div>
          {featuredProducts.length === 0 && <p className="py-4 text-sm text-[#55627A]" role="status">{en ? 'No featured products available.' : 'Chưa có sản phẩm nổi bật.'}</p>}
        </section>

        <section className="nexa-section">
          <Link to="/smart-basket" className="flex items-center justify-between gap-4 rounded-[22px] bg-[#E9F4EC] p-5 sm:p-7">
            <div className="flex items-center gap-3 sm:gap-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#168744] text-white sm:h-16 sm:w-16"><ShoppingBasket className="h-7 w-7" /></span>
              <div>
                <h2 className="font-bold text-[#0A1D4F] sm:text-lg">{en ? 'Smart Basket' : 'Giỏ nhu cầu thông minh'}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#55627A] sm:text-sm">{en ? 'Choose your budget. Build your basket.' : 'Chọn ngân sách, tạo giỏ theo nhu cầu.'}</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#168744]" />
          </Link>
          {user && <Link to="/orders" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#174A91]">{en ? 'Reorder from your orders' : 'Mua lại từ đơn hàng'}<ArrowRight className="h-4 w-4" /></Link>}
        </section>

        {combos.length > 0 && <section className="nexa-section">
          <div className="nexa-section-heading"><h2>{t.home.combosTitle}</h2><Link to="/smart-basket" className="nexa-more">{en ? 'Customize' : 'Tùy chỉnh'}<ChevronRight className="h-4 w-4" /></Link></div>
          <div className="grid gap-3 md:grid-cols-3">
            {combos.map(c => <Link key={c.id} to={`/smart-basket?preset=${c.audience}`} className="nexa-card flex items-center justify-between gap-3 bg-white p-4">
              <div><p className="text-xs font-semibold text-[#168744]">{c.peopleCount} {en ? 'people' : 'người'}</p><h3 className="mt-1 font-bold text-[#0A1D4F]">{en ? c.titleEn : c.titleVi}</h3><p className="mt-2 text-sm font-bold text-[#0A1D4F]">{formatVnd(c.bundlePriceVnd, locale)}</p></div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#55627A]" />
            </Link>)}
          </div>
        </section>}

        <section className="nexa-section">
          <div className="nexa-section-heading"><h2>{en ? 'Grow with NEXA' : 'Cùng NEXA phát triển'}</h2></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {journeys.map(({to,Icon,title,desc}) => <Link key={to} to={to} className="nexa-card flex items-center gap-3 bg-white p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8EFFC] text-[#174A91]"><Icon className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><h3 className="text-sm font-extrabold text-[#0A1D4F]">{title}</h3><p className="mt-1 text-xs text-[#55627A]">{desc}</p></div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#174A91]" />
            </Link>)}
          </div>
        </section>

        <section className="nexa-section pb-10">
          <div className="nexa-section-heading"><h2>{t.home.faqTitle}</h2><Link to="/help" className="nexa-more">{en ? 'Help' : 'Trợ giúp'}<ChevronRight className="h-4 w-4" /></Link></div>
          <div className="nexa-card divide-y divide-[#E4E8F0] bg-white px-4">
            {faqs.map(faq => { const open = openFaqId === faq.id; return <div key={faq.id} className="py-3">
              <button type="button" aria-expanded={open} onClick={() => setOpenFaqId(open ? null : faq.id)} className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold text-[#0A1D4F]">
                <span>{en ? faq.questionEn : faq.questionVi}</span><ChevronDown className={`h-5 w-5 shrink-0 text-[#55627A] transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && <p className="pb-2 text-sm leading-relaxed text-[#55627A]">{en ? faq.answerEn : faq.answerVi}</p>}
            </div>; })}
          </div>
        </section>
      </div>
    </div>
  );
};
