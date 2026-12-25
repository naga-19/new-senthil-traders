import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MapPin, Phone, Mail, Clock, Map as MapIcon, ExternalLink } from 'lucide-react';
import { getDictionary, isLocale } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { siteConfig } from '@/lib/config';
import { getCategories, getPublicContactInfo } from '@/lib/data-service';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';
import WhatsAppAction from '@/components/WhatsAppAction';
import DraftNotice from '@/components/DraftNotice';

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
    path: '/contact',
    title: t.meta.contactTitle,
    description: t.meta.contactDesc,
  });
}

export const revalidate = 60;

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ product?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { product } = await searchParams;
  const t = getDictionary(locale);
  const [categories, contactInfo] = await Promise.all([
    getCategories(locale),
    getPublicContactInfo(),
  ]);

  return (
    <>
      <PageHero
        eyebrow={t.contact.eyebrow}
        title={t.contact.title}
        subtitle={t.contact.subtitle}
      />

      <section className="py-14 sm:py-20">
        <div className="container-site space-y-10">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm
                locale={locale}
                initialProduct={product ?? ''}
                categories={categories}
                businessPhone={contactInfo.phone}
                businessEmail={contactInfo.email}
                whatsappNumber={contactInfo.whatsappNumber}
              />
            </div>

            {/* Business Details Sidebar */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-sage-200 bg-sage-50/70 p-6 sm:p-7">
                <h2 className="font-display text-xl font-bold text-forest-950">
                  {t.contact.infoTitle}
                </h2>
                <p className="mt-1.5 text-sm text-muted">{t.contact.infoSubtitle}</p>

                <ul className="mt-6 space-y-5">
                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-forest-800 shadow-sm">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-earth-700">
                        {t.contact.addressLabel}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink">
                        {contactInfo.address ?? t.contact.addressPending}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-forest-800 shadow-sm">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-earth-700">
                        {t.contact.phoneLabel}
                      </p>
                      {contactInfo.phone ? (
                        <a
                          href={`tel:${contactInfo.phone}`}
                          className="mt-0.5 block text-sm font-semibold text-forest-800 hover:underline"
                        >
                          {contactInfo.phone}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm text-muted">{t.contact.phonePending}</p>
                      )}
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-forest-800 shadow-sm">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-earth-700">
                        {t.contact.emailLabel}
                      </p>
                      {contactInfo.email ? (
                        <a
                          href={`mailto:${contactInfo.email}`}
                          className="mt-0.5 block text-sm font-semibold text-forest-800 hover:underline"
                        >
                          {contactInfo.email}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm text-muted">{t.contact.emailPending}</p>
                      )}
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-forest-800 shadow-sm">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-earth-700">
                        {t.contact.hoursLabel}
                      </p>
                      <p className="mt-0.5 text-sm text-muted">{t.contact.hoursPending}</p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* WhatsApp Card */}
              <div className="rounded-2xl border border-[#1C8B4C]/25 bg-[#F2FAF5] p-6">
                <h3 className="font-display text-lg font-bold text-forest-950">
                  {t.contact.whatsappCardTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {contactInfo.whatsappNumber
                    ? t.contact.whatsappCardBody
                    : t.contact.whatsappCardPending}
                </p>
                <div className="mt-4">
                  <WhatsAppAction
                    locale={locale}
                    productName={product}
                    whatsappNumber={contactInfo.whatsappNumber}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Google Maps Section */}
          <div className="overflow-hidden rounded-2xl border border-sage-200 bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-sage-100 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-950">
                  {t.contact.mapTitle}
                </h2>
                <p className="text-xs text-muted">{t.contact.mapSubtitle}</p>
              </div>
              <div className="flex items-center gap-3">
                {contactInfo.googleMapsUrl && (
                  <a
                    href={contactInfo.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-forest-200 bg-forest-50 px-3.5 py-2 text-xs font-semibold text-forest-900 transition-colors hover:bg-forest-100"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <MapIcon className="h-5 w-5 text-earth-600" aria-hidden="true" />
              </div>
            </div>

            {contactInfo.googleMapsEmbedUrl ? (
              <div className="relative aspect-[4/3] min-h-[280px] max-h-[520px] w-full overflow-hidden bg-sage-50 sm:aspect-[16/9] lg:aspect-[21/9]">
                <iframe
                  src={contactInfo.googleMapsEmbedUrl}
                  title="New Senthil Traders location map"
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center bg-gradient-to-br from-sage-50 to-earth-50 px-6 text-center">
                <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-white text-forest-800 shadow-soft">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="font-display text-lg font-bold text-forest-950">
                  {contactInfo.googleMapsUrl
                    ? 'View New Senthil Traders on Google Maps'
                    : t.contact.mapPendingTitle}
                </p>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  {contactInfo.googleMapsUrl
                    ? 'Open our verified location pin directly in Google Maps, or add the Google Maps embed URL in .env.local to show an interactive inline map.'
                    : t.contact.mapPendingBody}
                </p>
                {contactInfo.googleMapsUrl && (
                  <a
                    href={contactInfo.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary mt-5"
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Open Google Maps
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          <DraftNotice prefix={t.common.draftNoticePrefix} text={t.contact.notice} />
        </div>
      </section>
    </>
  );
}
