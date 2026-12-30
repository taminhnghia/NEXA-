import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Flame,
  Gift,
  MapPin,
  Scissors,
  ShoppingBag,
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
  const { bootstrap, locale, addToCart, user } = useNexa();
  const { navigate } = useRouter();
  const t = getDict(locale);
  const [query, setQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  const featuredProducts = (bootstrap?.products || []).filter((p) => p.isFeatured).slice(0, 6);
  const combos = (bootstrap?.combos || []).filter((c) => c.status === 'DEMO_ACTIVE').slice(0, 3);
  const faqs = bootstrap?.faqs || [];

  const quickEntries = [
    { label: locale === 'en' ? 'Market' : 'Siêu thị', to: '/market', icon: ShoppingBag, color: '#174A91', demo: false },
    { label: 'NEXA Shop', to: '/partners', icon: Store, color: '#168744', demo: false },
    { label: locale === 'en' ? 'Near me' : 'Gần tôi', to: '/around-me', icon: MapPin, color: '#0A1D4F', demo: true },
    { label: locale === 'en' ? 'Food' : 'Đồ ăn', to: '/around-me?cat=do-an', icon: UtensilsCrossed, color: '#ED2532', demo: true },
    { label: locale === 'en' ? 'Barber' : 'Làm đẹp', to: '/around-me?cat=cat-toc', icon: Scissors, color: '#0A1D4F', demo: true },
    { label: locale === 'en' ? 'Repair' : 'Sửa chữa', to: '/around-me?cat=sua-chua', icon: Wrench, color: '#174A91', demo: true },
    { label: 'Gas', to: '/around-me?cat=goi-gas', icon: Flame, color: '#EA580C', demo: true },
    { label: locale === 'en' ? 'Rewards' : 'Quyền lợi', to: '/rewards', icon: Gift, color: '#D6A532', demo: true },
  ];

  return (
    <div className="bg-white">
      {/* HERO — Visible One-Touch Onboarding, Guest First */}
      <section className="border-b border-[#E4E8F0] bg-[#F7F8FA]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#174A91]">
              {t.home.kicker} · {t.brandSlogan}
            </p>
            <h1 className="mt-3 text-[clamp(1.85rem,4vw,3rem)] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#0A1D4F]">
              {t.home.heroTitle}
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#55627A] sm:text-base">
              {t.home.heroSubtitle}
            </p>

            {/* Primary Search + One-Tap Voice */}
            <div className="mt-6">
              <VoiceSearchBar
                value={query}
                onChange={setQuery}
                onSubmit={(q) => navigate(`/assistant?q=${encodeURIComponent(q.trim())}`)}
              />
            </div>

            {/* Single Dominant Primary CTA + Quick Secondary */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/start"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0A1D4F] px-6 text-sm font-semibold text-white transition hover:bg-[#174A91] whitespace-nowrap"
              >
                <span>{t.home.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/smart-basket"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#D4DBE7] bg-white px-5 text-sm font-semibold text-[#0A1D4F] transition hover:bg-[#F0F3F8] whitespace-nowrap"
              >
                <span>{locale === 'en' ? 'Try Smart Basket' : 'Tạo giỏ nhu cầu'}</span>
              </Link>
              {user && (
                <Link
                  to="/orders"
                  className="inline-flex min-h-[48px] items-center px-3 text-sm font-medium text-[#174A91] hover:underline whitespace-nowrap"
                >
                  {locale === 'en' ? 'Continue / Reorder' : 'Tiếp tục / Mua lại'}
                </Link>
              )}
            </div>
          </div>

          {/* 3 Direct Visible Onboarding Entry Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link
              to="/onboarding/shopper"
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-5 transition hover:border-[#174A91]"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174A91]/10 text-[#174A91]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-[#0A1D4F]">{t.home.entryShopTitle}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#55627A]">{t.home.entryShopDesc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A91] group-hover:translate-x-0.5 transition-transform">
                <span>{locale === 'en' ? 'Start shopping' : 'Vào cửa hàng ngay'}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              to="/onboarding/nexa_shop"
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-5 transition hover:border-[#168744]"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#168744]/10 text-[#168744]">
                  <Store className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-[#0A1D4F]">{t.home.entryNexaShopTitle}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#55627A]">{t.home.entryNexaShopDesc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#168744] group-hover:translate-x-0.5 transition-transform">
                <span>{locale === 'en' ? 'Draft storefront & QR' : 'Xem mẫu & tạo bản nháp'}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              to="/onboarding/partner"
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-5 transition hover:border-[#0A1D4F]"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1D4F]/10 text-[#0A1D4F]">
                  <Users className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-[#0A1D4F]">{t.home.entryPartnerTitle}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#55627A]">{t.home.entryPartnerDesc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A1D4F] group-hover:translate-x-0.5 transition-transform">
                <span>{locale === 'en' ? 'Explore partner roles' : 'Xem hướng dẫn đối tác'}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Category Shortcuts (8 concise items) */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#0A1D4F]">{t.home.quickCategories}</h2>
          <Link to="/around-me" className="text-sm font-semibold text-[#174A91] hover:underline whitespace-nowrap">
            {locale === 'en' ? 'Open Around Me' : 'Khám phá xung quanh'}
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-8">
          {quickEntries.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="flex min-h-[84px] flex-col items-center justify-center rounded-2xl border border-[#E4E8F0] bg-white px-2 py-3 text-center transition hover:border-[#174A91] hover:bg-[#F7F8FA]"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${item.color}14`, color: item.color }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-2 text-xs font-semibold text-[#0A1D4F]">{item.label}</span>
                {item.demo && (
                  <span className="mt-0.5 text-[10px] text-[#76849C]">DEMO</span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Essentials Grid */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0A1D4F]">{t.home.featuredTitle}</h2>
            <p className="mt-1 text-sm text-[#55627A]">{t.home.featuredSubtitle}</p>
          </div>
          <Link to="/market" className="inline-flex items-center gap-1 text-sm font-semibold text-[#174A91] hover:underline whitespace-nowrap">
            <span>{t.home.seeAll}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((p) => {
            const sku = p.skus[0];
            const brand = bootstrap?.brands.find((b) => b.id === p.brandId);
            return (
              <div
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E8F0] bg-white transition hover:border-[#C5CFE0]"
              >
                <Link to={`/products/${p.id}`} className="block">
                  <ProductVisual product={p} />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-1.5 text-xs text-[#55627A]">
                    <span className="font-medium uppercase tracking-[0.06em]">{brand?.name || 'NEXA DEMO'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sku.label}</span>
                  </div>
                  <Link to={`/products/${p.id}`} className="mt-1.5 text-base font-bold text-[#0A1D4F] hover:text-[#174A91]">
                    {locale === 'en' ? p.nameEn : p.nameVi}
                  </Link>
                  <p className="mt-1 text-xs text-[#55627A]">{p.specSummary}</p>

                  <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <div>
                      <p className="text-lg font-bold text-[#0A1D4F] tabular-nums">
                        {formatVnd(sku.priceVnd, locale)}
                      </p>
                      <p className="text-xs text-[#55627A] tabular-nums">
                        {formatUnitPrice(sku.priceVnd, sku.unitType, sku.unitQuantity)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(sku.id, 1)}
                      className="min-h-[42px] rounded-xl bg-[#0A1D4F] px-4 text-xs font-semibold text-white transition hover:bg-[#174A91] whitespace-nowrap"
                    >
                      {t.common.addToCart}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Curated Combos & Smart Basket */}
      <section className="border-y border-[#E4E8F0] bg-[#F7F8FA]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#0A1D4F]">{t.home.combosTitle}</h2>
              <p className="mt-1 text-sm text-[#55627A]">
                Chọn gói mẫu theo quy mô hoặc tự tùy chỉnh ngân sách với Smart Basket.
              </p>
            </div>
            <Link to="/smart-basket" className="text-sm font-semibold text-[#174A91] hover:underline whitespace-nowrap">
              Tùy chỉnh Smart Basket
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {combos.map((c) => (
              <div key={c.id} className="flex flex-col justify-between rounded-2xl border border-[#E4E8F0] bg-white p-6">
                <div>
                  <p className="text-xs text-[#55627A]">
                    {c.peopleCount} {locale === 'en' ? 'people' : 'người'} · DEMO
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#0A1D4F]">
                    {locale === 'en' ? c.titleEn : c.titleVi}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#55627A]">{c.descriptionVi}</p>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E4E8F0] pt-4">
                  <span className="text-base font-bold text-[#0A1D4F] tabular-nums">
                    {formatVnd(c.bundlePriceVnd, locale)}
                  </span>
                  <Link
                    to={`/smart-basket?preset=${c.audience}`}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#D4DBE7] px-4 text-xs font-semibold text-[#0A1D4F] hover:bg-[#F7F8FA] whitespace-nowrap"
                  >
                    Xem & chỉnh sửa
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* S2B2C Overview (Concise, transparent, zero hype) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0A1D4F]">{t.home.howItWorksTitle}</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border-t border-[#0A1D4F] pt-4">
            <p className="text-xs font-semibold text-[#174A91]">01. Supply (S)</p>
            <h3 className="mt-1 text-base font-bold text-[#0A1D4F]">Nguồn cung & Đối soát</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#55627A]">
              NEXA tổ chức danh mục hàng hóa thiết yếu, kiểm duyệt nhà cung cấp, kho vận, chính sách quyền lợi có ngân sách và sổ cái bất biến.
            </p>
          </div>
          <div className="border-t border-[#168744] pt-4">
            <p className="text-xs font-semibold text-[#168744]">02. Business & Shop (B)</p>
            <h3 className="mt-1 text-base font-bold text-[#0A1D4F]">Điểm bán & Đối tác</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#55627A]">
              Tạp hóa, văn phòng, CTV/Creator và đối tác dịch vụ địa phương sở hữu gian hàng số/QR riêng — không ép nhập kho hay mua gói đầu vào.
            </p>
          </div>
          <div className="border-t border-[#D6A532] pt-4">
            <p className="text-xs font-semibold text-[#B87A14]">03. Consumer (C)</p>
            <h3 className="mt-1 text-base font-bold text-[#0A1D4F]">Người tiêu dùng chủ động</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#55627A]">
              Mua theo nhu cầu thực, so sánh giá đơn vị rõ ràng, tự nguyện chia sẻ khi hài lòng. Quyền lợi được mở theo từng cổng phê duyệt chính thức.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6">
        <h2 className="text-2xl font-bold text-[#0A1D4F]">{t.home.faqTitle}</h2>
        <div className="mt-6 divide-y divide-[#E4E8F0] border-y border-[#E4E8F0]">
          {faqs.map((faq) => {
            const open = openFaqId === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(open ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#0A1D4F] sm:text-base"
                  aria-expanded={open}
                >
                  <span>{locale === 'en' ? faq.questionEn : faq.questionVi}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#55627A] transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#55627A]">
                    {locale === 'en' ? faq.answerEn : faq.answerVi}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
