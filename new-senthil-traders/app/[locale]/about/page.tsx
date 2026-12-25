import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Target, Eye, Compass, ShieldCheck, Layers, ArrowRight, Clock } from 'lucide-react';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import PageHero from '@/components/PageHero';
import DraftNotice from '@/components/DraftNotice';
import Reveal from '@/components/Reveal';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '/about',
    title: t.meta.aboutTitle,
    description: t.meta.aboutDesc,
    image: '/images/warehouse-dispatch.jpg',
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const expIcons = [Compass, ShieldCheck, Layers];

  return (
    <>
      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} subtitle={t.about.subtitle} />

      {/* Company History */}
      <section className="py-16 sm:py-24">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <span className="eyebrow">{t.about.historyEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.about.historyTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">{t.about.historyBody1}</p>
            <p className="mt-3 text-base leading-relaxed text-muted">{t.about.historyBody2}</p>

            <div className="mt-8 space-y-4">
              {t.about.historyTimeline.map((step) => (
                <div
                  key={step.phase}
                  className="rounded-2xl border border-sage-200 bg-sage-50/70 p-5"
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-earth-700">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {step.phase}
                  </span>
                  <h3 className="mt-1.5 font-display text-base font-bold text-forest-950">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delayMs={100} className="space-y-5 lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sage-200 bg-cream shadow-elevated">
              <Image
                src="/images/warehouse-dispatch.jpg"
                alt="Organized wholesale agricultural warehouse"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-forest-950/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                {t.common.representativeImage}
              </span>
            </div>
            <DraftNotice prefix={t.common.draftNoticePrefix} text={t.about.notice} />
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="container-site">
          <Reveal className="mb-10 max-w-2xl">
            <span className="eyebrow">{t.about.missionEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.about.missionTitle} &amp; {t.about.visionTitle}
            </h2>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col rounded-3xl bg-forest-900 p-8 text-white shadow-card sm:p-10">
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-earth-300">
                  <Target className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold">{t.about.missionTitle}</h3>
                <p className="mt-3 text-base leading-relaxed text-forest-100/85">
                  {t.about.missionBody}
                </p>
              </div>
            </Reveal>

            <Reveal delayMs={100}>
              <div className="flex h-full flex-col rounded-3xl border border-earth-200 bg-white p-8 shadow-card sm:p-10">
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-earth-100 text-earth-800">
                  <Eye className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-forest-950">
                  {t.about.visionTitle}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-muted">{t.about.visionBody}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Company Profile */}
      <section className="py-16 sm:py-24">
        <div className="container-site">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{t.about.profileEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.about.profileTitle}
            </h2>
          </Reveal>

          <Reveal delayMs={80}>
            <div className="mt-8 overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-soft">
              <dl className="divide-y divide-sage-100">
                {t.about.profileFields.map((field) => (
                  <div
                    key={field.label}
                    className="grid gap-2 px-6 py-4 sm:grid-cols-3 sm:gap-4 sm:px-8"
                  >
                    <dt className="text-sm font-semibold text-forest-950">{field.label}</dt>
                    <dd className="flex flex-wrap items-center gap-2 text-sm text-muted sm:col-span-2">
                      <span>{field.value}</span>
                      {field.pending && (
                        <span className="inline-flex items-center rounded-full bg-earth-100 px-2.5 py-0.5 text-[11px] font-semibold text-earth-800">
                          {t.common.pendingVerification}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Business Experience */}
      <section className="border-t border-sage-200/80 bg-sage-50 py-16 sm:py-24">
        <div className="container-site">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">{t.about.experienceEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.about.experienceTitle}
            </h2>
            <p className="mt-3 text-base text-muted">{t.about.experienceSubtitle}</p>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {t.about.experienceCards.map((card, idx) => {
              const Icon = expIcons[idx % expIcons.length];
              return (
                <Reveal key={card.title} delayMs={idx * 80}>
                  <div className="flex h-full flex-col rounded-2xl border border-sage-200 bg-white p-6 shadow-soft">
                    <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-forest-50 text-forest-800">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-forest-950">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap gap-3">
            <Link href={`/${locale}/products`} className="btn-primary">
              {t.common.viewAllProducts}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href={`/${locale}/contact`} className="btn-secondary">
              {t.common.requestQuote}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
