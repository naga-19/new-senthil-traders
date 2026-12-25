import Link from 'next/link';
import { Sprout, MapPin, Mail, Phone, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { getDictionary, type Locale } from '@/lib/i18n';
import { getCategories, getPublicContactInfo } from '@/lib/data-service';
import { siteConfig } from '@/lib/config';

export default async function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const year = new Date().getFullYear();
  const [categories, contactInfo] = await Promise.all([
    getCategories(locale),
    getPublicContactInfo(),
  ]);

  return (
    <footer className="bg-forest-950 text-white">
      <div className="container-site py-14 lg:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href={`/${locale}`} className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-800 text-earth-200 ring-1 ring-white/10">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-base font-bold tracking-tight text-white">
                  {t.common.brandName}
                </p>
                <p className="text-xs text-forest-200/80">{t.common.regionBadge}</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-forest-100/75">
              {t.common.footerSummary}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-earth-400/30 bg-earth-900/40 px-3 py-1 text-[11px] font-medium text-earth-200">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Phase 1 Draft Content</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-earth-300">
              {t.common.quickLinks}
            </h2>
            <ul className="space-y-2.5 text-sm text-forest-100/80">
              <li>
                <Link href={`/${locale}`} className="transition-colors hover:text-white">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="transition-colors hover:text-white">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/products`} className="transition-colors hover:text-white">
                  {t.nav.products}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/services`} className="transition-colors hover:text-white">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/gallery`} className="transition-colors hover:text-white">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/contact`} className="transition-colors hover:text-white">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-earth-300">
              {t.common.productCategoriesTitle}
            </h2>
            <ul className="space-y-2.5 text-sm text-forest-100/80">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/${locale}/products?category=${cat.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Business Enquiries */}
          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-earth-300">
              {t.common.connectTitle}
            </h2>
            <ul className="space-y-3 break-words text-sm text-forest-100/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-earth-300" aria-hidden="true" />
                <span>{contactInfo.address ?? `${siteConfig.region} (${t.common.pendingVerification})`}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-earth-300" aria-hidden="true" />
                {contactInfo.phone ? (
                  <a href={`tel:${contactInfo.phone}`} className="transition-colors hover:text-white">
                    {contactInfo.phone}
                  </a>
                ) : (
                  <span className="text-forest-200/70">{t.contact.phonePending}</span>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-earth-300" aria-hidden="true" />
                {contactInfo.email ? (
                  <a href={`mailto:${contactInfo.email}`} className="transition-colors hover:text-white">
                    {contactInfo.email}
                  </a>
                ) : (
                  <span className="text-forest-200/70">{t.contact.emailPending}</span>
                )}
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-earth-400 px-4 py-2 text-xs font-semibold text-forest-950 transition-colors hover:bg-earth-300"
              >
                {t.common.requestQuote}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-forest-100/80 transition-colors hover:border-white/30 hover:text-white"
              >
                {t.nav.adminPreview}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-forest-200/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.brandName}. {t.common.allRightsReserved}
          </p>
          <p className="max-w-xl sm:text-right">{t.common.footerDisclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
