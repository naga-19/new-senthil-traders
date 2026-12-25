/**
 * Public site configuration read exclusively from non-secret NEXT_PUBLIC_* env vars.
 * Unverified business contact details remain null until approved and configured.
 */

const rawWhatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ?? '';
const digitsOnlyWhatsapp = rawWhatsapp.replace(/\D/g, '');
const hasValidWhatsapp =
  digitsOnlyWhatsapp.length >= 10 &&
  !rawWhatsapp.toUpperCase().includes('X');

export const siteConfig = {
  brandName: 'New Senthil Traders',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000').replace(/\/$/, ''),
  region: 'Tamil Nadu, India',
  whatsappNumber: hasValidWhatsapp ? digitsOnlyWhatsapp : null,
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE?.trim() || null,
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL?.trim() || null,
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS?.trim() || null,
  googleMapsUrl: (() => {
    const url = process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL?.trim() || '';
    return url.startsWith('https://maps.app.goo.gl/') ||
      url.startsWith('https://www.google.com/maps') ||
      url.startsWith('https://maps.google.com/')
      ? url
      : null;
  })(),
  googleMapsEmbedUrl: (() => {
    const url = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL?.trim() || '';
    return url.startsWith('https://www.google.com/maps/embed') ? url : null;
  })(),
  socialLinks: {
    // Add verified social profiles once confirmed by the business
  },
} as const;

export function buildWhatsAppUrl(message: string): string | null {
  if (!siteConfig.whatsappNumber) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encoded}`;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  return (
    Boolean(url) &&
    Boolean(key) &&
    !url.includes('YOUR_PROJECT') &&
    !key.includes('YOUR_SUPABASE_ANON_KEY')
  );
}
