'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import type { GalleryItem, GalleryCategory } from '@/lib/gallery';
import { getDictionary, formatTemplate, type Locale } from '@/lib/i18n';

interface GalleryClientProps {
  locale: Locale;
  items: GalleryItem[];
}

type FilterOption = 'all' | GalleryCategory;

export default function GalleryClient({ locale, items }: GalleryClientProps) {
  const t = getDictionary(locale);
  const [filter, setFilter] = useState<FilterOption>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current - 1 + filtered.length) % filtered.length;
    });
  }, [filtered.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current + 1) % filtered.length;
    });
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const filterOptions: Array<{ key: FilterOption; label: string }> = [
    { key: 'all', label: t.gallery.filters.all },
    { key: 'products', label: t.gallery.filters.products },
    { key: 'business', label: t.gallery.filters.business },
    { key: 'factory', label: t.gallery.filters.factory },
  ];

  const activeItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label={t.gallery.title} className="flex flex-wrap gap-2">
          {filterOptions.map((opt) => {
            const active = filter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(opt.key);
                  setLightboxIndex(null);
                }}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                    : 'border-sage-200 bg-white text-forest-900 hover:border-forest-400 hover:bg-forest-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <p className="text-sm font-medium text-muted" role="status" aria-live="polite">
          {formatTemplate(t.gallery.imageCount, { count: filtered.length })}
        </p>
      </div>

      {/* Image Grid */}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 2xl:grid-cols-4">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            aria-label={`${t.gallery.openLightboxPrefix} ${item.title[locale]}`}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-sage-200 bg-white text-left shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card focus-visible:outline-forest-700"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
              <Image
                src={item.src}
                alt={item.title[locale]}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold capitalize text-forest-900 shadow-sm">
                {t.gallery.filters[item.category]}
              </span>
              <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-forest-900 opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="p-4">
              <h2 className="font-display text-base font-bold text-forest-950">
                {item.title[locale]}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                {item.caption[locale]}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[locale]}
          className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-forest-950/92 p-4 backdrop-blur-sm animate-fade-in"
          onClick={closeLightbox}
        >
          <div className="mb-4 flex w-full max-w-5xl items-center justify-between text-white">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
              {lightboxIndex + 1} / {filtered.length}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label={t.gallery.closeLightbox}
              className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex w-full max-w-5xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {filtered.length > 1 && (
              <button
                type="button"
                onClick={showPrev}
                aria-label={t.gallery.previous}
                className="absolute left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30 sm:left-4"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            )}

            <div className="relative h-[62vh] w-full overflow-hidden rounded-2xl bg-black/30">
              <Image
                src={activeItem.src}
                alt={activeItem.title[locale]}
                fill
                sizes="92vw"
                className="object-contain"
              />
            </div>

            {filtered.length > 1 && (
              <button
                type="button"
                onClick={showNext}
                aria-label={t.gallery.next}
                className="absolute right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/30 sm:right-4"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="mt-4 max-w-2xl text-center text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold">{activeItem.title[locale]}</h3>
            <p className="mt-1 text-sm text-forest-100/80">{activeItem.caption[locale]}</p>
          </div>
        </div>
      )}
    </div>
  );
}
