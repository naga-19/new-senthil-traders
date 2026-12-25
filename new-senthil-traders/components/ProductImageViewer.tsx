'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Maximize2, X } from 'lucide-react';

interface ProductImageViewerProps {
  images: string[];
  alt: string;
  representativeLabel: string;
  closeLabel: string;
}

export default function ProductImageViewer({
  images,
  alt,
  representativeLabel,
  closeLabel,
}: ProductImageViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeImage = images[activeIndex] ?? images[0];

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  return (
    <div className="space-y-4">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-sage-200 bg-cream shadow-card">
        <Image
          src={activeImage}
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-3.5 left-3.5 rounded-full bg-forest-950/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          {representativeLabel}
        </span>
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label={`Zoom ${alt}`}
          className="absolute bottom-3.5 right-3.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-soft transition-transform hover:scale-105"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Select image ${idx + 1} of ${alt}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-cream transition-all ${
                idx === activeIndex
                  ? 'border-forest-700 ring-2 ring-forest-600/20'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <Image
                src={src}
                alt={`${alt} thumbnail ${idx + 1}`}
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-forest-950/90 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label={closeLabel}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
          <div
            className="relative h-[75vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeImage}
              alt={alt}
              fill
              sizes="95vw"
              className="rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
