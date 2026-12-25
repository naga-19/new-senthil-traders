'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Menu, X, Sprout, ArrowUpRight, Globe } from 'lucide-react';
import { getDictionary, locales, localeNames, type Locale } from '@/lib/i18n';

interface HeaderProps {
  locale: Locale;
}

export default function Header({ locale }: HeaderProps) {
  const t = getDictionary(locale);
  const pathname = usePathname() || `/${locale}`;
  const searchParams = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navItems = [
    { href: `/${locale}`, label: t.nav.home, exact: true },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/products`, label: t.nav.products },
    { href: `/${locale}/services`, label: t.nav.services },
    { href: `/${locale}/gallery`, label: t.nav.gallery },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href || pathname === `${href}/`;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const buildLocaleHref = (targetLocale: Locale) => {
    const stripped = pathname.replace(/^\/(en|ta|ml)(?=\/|$)/, '');
    const query = searchParams.toString();
    return `/${targetLocale}${stripped}${query ? `?${query}` : ''}`;
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {t.nav.skipToContent}
      </a>

      <header
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
          scrolled
            ? 'border-sage-200/90 bg-white/95 shadow-soft backdrop-blur-md'
            : 'border-sage-100 bg-white'
        }`}
      >
        <div className="container-site flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
          {/* Brand */}
          <Link
            href={`/${locale}`}
            className="group flex min-w-0 shrink items-center gap-2.5 focus-visible:rounded-lg sm:gap-3"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-forest-800 to-forest-950 text-earth-200 shadow-soft transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-display text-sm font-bold tracking-tight text-forest-950 sm:text-base">
                {t.common.brandName}
              </span>
              <span className="hidden truncate text-[11px] font-medium text-muted sm:block">
                {t.common.brandSub}
              </span>
            </span>
          </Link>

          {/* Desktop Navigation — switches cleanly at xl for long Tamil/Malayalam labels */}
          <nav
            aria-label="Main navigation"
            className={`hidden items-center gap-0.5 whitespace-nowrap ${
              locale === 'en' ? 'lg:flex' : 'xl:flex'
            }`}
          >
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors xl:px-3.5 ${
                    active
                      ? 'bg-forest-50 font-semibold text-forest-800'
                      : 'text-ink/80 hover:bg-sage-50 hover:text-forest-800'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Switcher + CTA + Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Desktop Language Switcher */}
            <div
              role="group"
              aria-label={t.nav.languageLabel}
              className="hidden items-center gap-0.5 rounded-lg border border-sage-200 bg-sage-50 p-1 sm:flex"
            >
              <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-muted" aria-hidden="true" />
              {locales.map((l) => {
                const active = l === locale;
                return (
                  <Link
                    key={l}
                    href={buildLocaleHref(l)}
                    hrefLang={localeNames[l].htmlLang}
                    aria-current={active ? 'true' : undefined}
                    className={`rounded-md px-2 py-1 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-forest-800 text-white shadow-sm'
                        : 'text-muted hover:bg-white hover:text-forest-900'
                    }`}
                  >
                    {localeNames[l].short}
                  </Link>
                );
              })}
            </div>

            {/* Desktop Primary CTA */}
            <Link
              href={`/${locale}/contact`}
              className="hidden items-center gap-1.5 rounded-lg bg-earth-400 px-4 py-2.5 text-xs font-semibold text-forest-950 transition-all hover:bg-earth-300 xl:inline-flex"
            >
              {t.nav.getQuote}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sage-200 text-forest-900 transition-colors hover:bg-sage-50 ${
                locale === 'en' ? 'lg:hidden' : 'xl:hidden'
              }`}
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            className={`max-h-[calc(100dvh-4rem)] animate-slide-down overflow-y-auto border-t border-sage-200 bg-white sm:max-h-[calc(100dvh-5rem)] ${
              locale === 'en' ? 'lg:hidden' : 'xl:hidden'
            }`}
          >
            <div className="container-site flex flex-col gap-2 py-4">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-forest-50 font-semibold text-forest-900'
                          : 'text-ink hover:bg-sage-50'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-2 border-t border-sage-100 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t.nav.languageLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {locales.map((l) => {
                    const active = l === locale;
                    return (
                      <Link
                        key={l}
                        href={buildLocaleHref(l)}
                        hrefLang={localeNames[l].htmlLang}
                        onClick={() => setMenuOpen(false)}
                        className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition-colors ${
                          active
                            ? 'border-forest-800 bg-forest-800 text-white'
                            : 'border-sage-200 bg-sage-50 text-ink hover:border-forest-400'
                        }`}
                      >
                        {localeNames[l].native}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <Link
                href={`/${locale}/contact`}
                onClick={() => setMenuOpen(false)}
                className="btn-accent mt-3 w-full"
              >
                {t.nav.getQuote}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
