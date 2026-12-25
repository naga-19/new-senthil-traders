'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MessageCircle, X, ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/config';
import { getDictionary, formatTemplate, type Locale } from '@/lib/i18n';

interface WhatsAppActionProps {
  locale: Locale;
  productName?: string;
  label?: string;
  variant?: 'button' | 'fab' | 'outline';
  className?: string;
  whatsappNumber?: string | null;
}

export default function WhatsAppAction({
  locale,
  productName,
  label,
  variant = 'button',
  className = '',
  whatsappNumber,
}: WhatsAppActionProps) {
  const t = getDictionary(locale);
  const [modalOpen, setModalOpen] = useState(false);

  const message = productName
    ? formatTemplate(t.common.whatsappPreFillProduct, { product: productName })
    : t.common.whatsappPreFillGeneral;

  const digits = whatsappNumber?.replace(/\D/g, '') ?? '';
  const whatsappUrl =
    digits.length >= 10
      ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
      : buildWhatsAppUrl(message);
  const displayLabel = label ?? t.common.whatsappEnquiry;

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const variantClasses =
    variant === 'fab'
      ? 'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 inline-flex h-12 w-12 items-center justify-center gap-2.5 rounded-full bg-[#1C8B4C] text-sm font-semibold text-white shadow-elevated transition-all duration-200 hover:scale-105 hover:bg-[#16743E] focus-visible:outline-forest-900 sm:bottom-5 sm:right-5 sm:h-auto sm:w-auto sm:px-5 sm:py-3.5'
      : variant === 'outline'
        ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#1C8B4C]/40 bg-white px-5 py-2.5 text-sm font-semibold text-[#16743E] transition-all hover:border-[#1C8B4C] hover:bg-[#F0FAF4]'
        : 'btn-whatsapp';

  const contactHref = productName
    ? `/${locale}/contact?product=${encodeURIComponent(productName)}`
    : `/${locale}/contact`;

  return (
    <>
      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={displayLabel}
          className={`${variantClasses} ${className}`}
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className={variant === 'fab' ? 'hidden sm:inline' : ''}>{displayLabel}</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label={displayLabel}
          className={`${variantClasses} ${className}`}
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className={variant === 'fab' ? 'hidden sm:inline' : ''}>{displayLabel}</span>
        </button>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-pending-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-sage-200 bg-white p-6 shadow-elevated animate-scale-in sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label={t.common.close}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition-colors hover:bg-sage-100 hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-earth-100 text-earth-800">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </div>

            <h2
              id="whatsapp-pending-title"
              className="font-display text-xl font-bold text-forest-950"
            >
              {t.common.whatsappNotConfiguredTitle}
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              {t.common.whatsappNotConfiguredBody}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={contactHref}
                onClick={() => setModalOpen(false)}
                className="btn-primary flex-1"
              >
                {t.common.goToContact}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn-secondary"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
