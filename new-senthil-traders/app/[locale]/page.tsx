import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Truck,
  FileText,
  Headphones,
  Layers,
  Globe,
  Building2,
  ClipboardCheck,
  Sprout,
} from 'lucide-react';
import { getDictionary, isLocale } from '@/lib/i18n';
import { getCategories, getFeaturedProductsList } from '@/lib/data-service';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import WhatsAppAction from '@/components/WhatsAppAction';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [categories, featured] = await Promise.all([
    getCategories(locale),
    getFeaturedProductsList(locale, 3),
  ]);

  const whyIcons = [ShieldCheck, Truck, FileText, Headphones];
  const statIcons = [Layers, Globe, Building2, ClipboardCheck];

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <Image
          src="/images/hero-farm.jpg"
          alt="South Indian agricultural fields at golden hour"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-forest-950/92 via-forest-950/76 to-forest-950/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent"
        />

        <div className="container-site relative flex min-h-[clamp(440px,70svh,680px)] items-center py-14 sm:py-20 lg:py-28">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-earth-300/35 bg-forest-950/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-earth-200 backdrop-blur-sm sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]">
              <Sprout className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.home.heroEyebrow}</span>
            </span>

            <h1 className="mt-5 font-display text-[clamp(1.75rem,4.5vw,3.75rem)] font-bold leading-[1.1] tracking-tight text-white">
              {t.home.heroTitle}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-forest-50/90 sm:mt-5 sm:text-base lg:text-lg">
              {t.home.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3.5">
              <Link
                href={`/${locale}/products`}
                className="btn-accent w-full px-6 py-3.5 text-sm sm:w-auto sm:px-7"
              >
                {t.home.heroPrimaryCta}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white hover:text-forest-950 sm:w-auto sm:px-7"
              >
                {t.home.heroSecondaryCta}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-xs font-medium text-forest-100/90 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-earth-300" aria-hidden="true" />
                {t.home.heroTrust1}
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-earth-300" aria-hidden="true" />
                {t.home.heroTrust2}
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-earth-300" aria-hidden="true" />
                {t.home.heroTrust3}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Company Introduction */}
      <section className="py-16 sm:py-24">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sage-200 bg-cream shadow-elevated">
              <Image
                src="/images/quality-inspection.jpg"
                alt="Inspecting organic oil cake quality"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-forest-950/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                {t.common.representativeImage}
              </span>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-6">
            <span className="eyebrow">{t.home.introEyebrow}</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.home.introTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">{t.home.introBody1}</p>
            <p className="mt-3 text-base leading-relaxed text-muted">{t.home.introBody2}</p>

            <ul className="mt-6 space-y-3">
              {[t.home.introBullet1, t.home.introBullet2, t.home.introBullet3].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm font-medium text-forest-950">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link href={`/${locale}/about`} className="btn-primary">
                {t.home.introCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Product Categories Grid (All 6) */}
      <section className="border-y border-sage-200/70 bg-sage-50 py-16 sm:py-24">
        <div className="container-site">
          <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">{t.home.categoriesEyebrow}</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {t.home.categoriesTitle}
              </h2>
              <p className="mt-3 text-base text-muted">{t.home.categoriesSubtitle}</p>
            </div>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-600"
            >
              {t.common.viewAllProducts}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
            {categories.map((cat, idx) => (
              <Reveal key={cat.slug} delayMs={idx * 60}>
                <Link
                  href={`/${locale}/products?category=${cat.slug}`}
                  className="group flex h-full items-center gap-3.5 rounded-2xl border border-sage-200 bg-white p-3.5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-card sm:gap-4 sm:p-4"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream sm:h-20 sm:w-20">
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-earth-700">
                      {cat.groupLabel}
                    </span>
                    <h3 className="mt-0.5 font-display text-base font-bold text-forest-950 group-hover:text-forest-700">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {cat.description}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-forest-600 opacity-60 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 sm:py-24">
        <div className="container-site">
          <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">{t.home.featuredEyebrow}</span>
              <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                {t.home.featuredTitle}
              </h2>
              <p className="mt-3 text-base text-muted">{t.home.featuredSubtitle}</p>
            </div>
            <Link href={`/${locale}/products`} className="btn-secondary">
              {t.common.viewAllProducts}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, idx) => (
              <Reveal key={product.slug} delayMs={idx * 80} className="h-full">
                <ProductCard product={product} locale={locale} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-cream py-16 sm:py-24">
        <div className="container-site">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">{t.home.whyEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.home.whyTitle}
            </h2>
            <p className="mt-3 text-base text-muted">{t.home.whySubtitle}</p>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.whyItems.map((item, idx) => {
              const Icon = whyIcons[idx % whyIcons.length];
              return (
                <Reveal key={item.title} delayMs={idx * 70}>
                  <div className="flex h-full flex-col rounded-2xl border border-earth-200/70 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
                    <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-forest-50 text-forest-800">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-forest-950">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">{item.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Business Statistics */}
      <section className="bg-forest-900 py-16 text-white sm:py-20">
        <div className="container-site">
          <Reveal className="max-w-2xl">
            <span className="eyebrow-light">{t.home.statsEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              {t.home.statsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-forest-100/80 sm:text-base">
              {t.home.statsSubtitle}
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.stats.map((stat, idx) => {
              const Icon = statIcons[idx % statIcons.length];
              return (
                <Reveal key={stat.label} delayMs={idx * 70}>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                    <Icon className="h-5 w-5 text-earth-300" aria-hidden="true" />
                    <p className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-earth-200">{stat.label}</p>
                    <p className="mt-1 text-xs text-forest-100/75">{stat.detail}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <p className="mt-6 text-xs text-forest-200/70">{t.home.statsNote}</p>
        </div>
      </section>

      {/* Customer Enquiry CTA */}
      <section className="py-16 sm:py-24">
        <div className="container-site">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-900 via-forest-800 to-earth-900 p-8 text-white shadow-elevated sm:p-12 lg:p-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-earth-400/20 blur-3xl"
              />
              <div className="relative grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <span className="eyebrow-light">{t.home.ctaEyebrow}</span>
                  <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                    {t.home.ctaTitle}
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-50/85">
                    {t.home.ctaBody}
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                  <Link href={`/${locale}/contact`} className="btn-accent w-full sm:w-auto lg:w-full">
                    {t.home.ctaPrimary}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <WhatsAppAction locale={locale} className="w-full sm:w-auto lg:w-full" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
