import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  Boxes,
  Factory,
  Truck,
  MessageSquareText,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import PageHero from '@/components/PageHero';
import DraftNotice from '@/components/DraftNotice';
import Reveal from '@/components/Reveal';
import WhatsAppAction from '@/components/WhatsAppAction';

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
    path: '/services',
    title: t.meta.servicesTitle,
    description: t.meta.servicesDesc,
    image: '/images/factory-mill.jpg',
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const serviceMeta = [
    { icon: Boxes, image: '/images/warehouse-dispatch.jpg' },
    { icon: Factory, image: '/images/factory-mill.jpg' },
    { icon: Truck, image: '/images/groundnut-cake.jpg' },
    { icon: MessageSquareText, image: '/images/quality-inspection.jpg' },
  ];

  return (
    <>
      <PageHero
        eyebrow={t.services.eyebrow}
        title={t.services.title}
        subtitle={t.services.subtitle}
      />

      {/* Services Sections */}
      <section className="py-16 sm:py-24">
        <div className="container-site space-y-16">
          {t.services.items.map((item, idx) => {
            const { icon: Icon, image } = serviceMeta[idx % serviceMeta.length];
            const reversed = idx % 2 === 1;

            return (
              <Reveal key={item.id}>
                <div
                  id={item.id}
                  className="grid items-center gap-10 rounded-3xl border border-sage-200 bg-white p-6 shadow-soft sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10"
                >
                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-cream">
                      <Image
                        src={image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                      <span className="absolute bottom-3.5 left-3.5 rounded-full bg-forest-950/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                        {t.common.representativeImage}
                      </span>
                    </div>
                  </div>

                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-forest-50 text-forest-800">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-earth-700">
                      {item.eyebrow}
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-bold text-forest-950 sm:text-3xl">
                      {item.title}
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-muted">{item.body}</p>

                    <ul className="mt-5 space-y-2.5">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm font-medium text-forest-950"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-forest-700"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-7">
                      <Link
                        href={`/${locale}/contact`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-600"
                      >
                        {t.common.requestQuote}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}

          <DraftNotice prefix={t.common.draftNoticePrefix} text={t.services.notice} />
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section className="border-t border-sage-200 bg-cream py-16 sm:py-24">
        <div className="container-site">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow justify-center">{t.services.workflowEyebrow}</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.services.workflowTitle}
            </h2>
            <p className="mt-3 text-base text-muted">{t.services.workflowSubtitle}</p>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.services.workflowSteps.map((step, idx) => (
              <Reveal key={step.step} delayMs={idx * 70}>
                <div className="flex h-full flex-col rounded-2xl border border-earth-200 bg-white p-6 shadow-soft">
                  <span className="font-display text-3xl font-bold text-earth-500">
                    {step.step}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-forest-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* CTA */}
          <Reveal delayMs={120}>
            <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest-900 p-8 text-white sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h3 className="font-display text-2xl font-bold sm:text-3xl">
                  {t.services.ctaTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-100/85 sm:text-base">
                  {t.services.ctaBody}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={`/${locale}/contact`} className="btn-accent">
                  {t.services.ctaButton}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <WhatsAppAction locale={locale} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
