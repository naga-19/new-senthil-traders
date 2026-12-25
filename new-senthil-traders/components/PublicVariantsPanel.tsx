import Link from 'next/link';
import { Package, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { PublicProductVariant } from '@/lib/supabase/variants';
import type { Locale } from '@/lib/i18n';

interface PublicVariantsPanelProps {
  variants: PublicProductVariant[];
  locale: Locale;
  productName: string;
}

const LABELS = {
  en: {
    heading: 'Available Pack Sizes & Variants',
    subtitle: 'Internal warehouse counts and cost prices are kept private; request a quote for bulk lots.',
    inStock: 'In Stock',
    lowStock: 'Low Stock',
    outOfStock: 'Enquire for Stock',
    retail: 'Retail',
    wholesale: 'Wholesale',
    bulk: 'Bulk',
    quote: 'Quote on enquiry',
    moq: 'MOQ',
  },
  ta: {
    heading: 'கிடைக்கும் பேக்கிங் அளவுகள்',
    subtitle: 'மொத்த ஆர்டர் மற்றும் தற்போதைய விலையை அறிய விலைப்புள்ளி கோரவும்.',
    inStock: 'கையிருப்பில் உள்ளது',
    lowStock: 'குறைந்த இருப்பு',
    outOfStock: 'இருப்பிற்கு விசாரிக்கவும்',
    retail: 'சில்லறை',
    wholesale: 'மொத்த விலை',
    bulk: 'பெரிய அளவு',
    quote: 'விசாரணையில் விலை',
    moq: 'MOQ',
  },
  ml: {
    heading: 'ലഭ്യമായ പാക്കിംഗ് അളവുകൾ',
    subtitle: 'ബൾക്ക് ഓർഡറുകൾക്കും വിലയ്ക്കും ക്വട്ടേഷൻ ആവശ്യപ്പെടുക.',
    inStock: 'ലഭ്യമാണ്',
    lowStock: 'കുറഞ്ഞ സ്റ്റോക്ക്',
    outOfStock: 'സ്റ്റോക്കിനായി അന്വേഷിക്കുക',
    retail: 'ചില്ലറ',
    wholesale: 'മൊത്തവില',
    bulk: 'ബൾക്ക്',
    quote: 'അന്വേഷണത്തിൽ വില',
    moq: 'MOQ',
  },
} as const;

export default function PublicVariantsPanel({
  variants,
  locale,
  productName,
}: PublicVariantsPanelProps) {
  if (variants.length === 0) return null;
  const l = LABELS[locale];

  const statusPill = (status: PublicProductVariant['stockStatus']) => {
    if (status === 'in_stock') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          {l.inStock}
        </span>
      );
    }
    if (status === 'low_stock') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          {l.lowStock}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-semibold text-muted">
        <XCircle className="h-3 w-3" aria-hidden="true" />
        {l.outOfStock}
      </span>
    );
  };

  return (
    <div className="mt-10 rounded-2xl border border-sage-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-800">
          <Package className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-forest-950 sm:text-xl">
            {l.heading}
          </h2>
          <p className="text-xs text-muted sm:text-sm">{l.subtitle}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {variants.map((v) => {
          const hasAnyPrice =
            v.retailPrice !== null ||
            v.discountPrice !== null ||
            v.wholesalePrice !== null ||
            v.bulkPrice !== null;

          return (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-xl border border-sage-200 bg-sage-50/50 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display text-sm font-bold text-forest-950">
                    {v.packagingLabel || v.variantName}
                  </p>
                  {statusPill(v.stockStatus)}
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  {v.sku}
                  {v.weight ? ` · ${v.weight} ${v.unit}` : ''}
                </p>

                <div className="mt-3 space-y-1 text-xs">
                  {hasAnyPrice ? (
                    <>
                      {v.retailPrice !== null && (
                        <div className="flex justify-between">
                          <span className="text-muted">{l.retail}</span>
                          <span className={v.discountPrice !== null ? 'line-through text-muted' : 'font-semibold text-forest-950'}>
                            ₹{v.retailPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                      {v.discountPrice !== null && (
                        <div className="flex justify-between">
                          <span className="text-emerald-700 font-semibold">Offer</span>
                          <span className="font-bold text-emerald-700">
                            ₹{v.discountPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                      {v.wholesalePrice !== null && (
                        <div className="flex justify-between">
                          <span className="text-muted">{l.wholesale}</span>
                          <span className="font-semibold text-forest-950">
                            ₹{v.wholesalePrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                      {v.bulkPrice !== null && (
                        <div className="flex justify-between">
                          <span className="text-muted">
                            {l.bulk}
                            {v.bulkOrderQuantity ? ` (${v.bulkOrderQuantity}+)` : ''}
                          </span>
                          <span className="font-semibold text-forest-950">
                            ₹{v.bulkPrice.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="font-medium text-earth-700">{l.quote}</p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-sage-200/80 pt-2.5 text-[11px]">
                <span className="text-muted">
                  {l.moq}: {v.minOrderQuantity}
                </span>
                <Link
                  href={`/${locale}/contact?product=${encodeURIComponent(`${productName} - ${v.packagingLabel || v.variantName}`)}`}
                  className="font-semibold text-forest-800 hover:underline"
                >
                  Enquire →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
