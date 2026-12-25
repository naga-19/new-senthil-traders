import type { Locale } from '@/lib/i18n';
import { createSupabasePublicServerClient } from './server';
import type { Json, LocalizedSiteContent } from './types';

export async function getSiteContent(
  contentKey: string,
  locale: Locale,
): Promise<LocalizedSiteContent | null> {
  const client = createSupabasePublicServerClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('site_content')
      .select('content_key, language_code, title, description, content')
      .eq('content_key', contentKey)
      .eq('language_code', locale)
      .maybeSingle();

    if (error || !data) return null;

    return {
      contentKey: data.content_key,
      languageCode: data.language_code,
      title: data.title,
      description: data.description,
      content: data.content,
      source: 'supabase',
    };
  } catch {
    return null;
  }
}

export async function getSiteSetting(settingKey: string): Promise<Json | null> {
  const client = createSupabasePublicServerClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from('site_settings')
      .select('setting_value')
      .eq('setting_key', settingKey)
      .maybeSingle();

    if (error || !data) return null;
    return data.setting_value;
  } catch {
    return null;
  }
}

export interface PublicContactInfo {
  phone: string | null;
  whatsappNumber: string | null;
  email: string | null;
  address: string | null;
  googleMapsUrl: string | null;
  googleMapsEmbedUrl: string | null;
}

/**
 * Resolves live public contact info from Supabase `site_settings.contact_info`,
 * falling back to `.env.local` (`siteConfig`). Ensures admin settings edits apply dynamically.
 */
export async function getPublicContactInfo(): Promise<PublicContactInfo> {
  const { siteConfig } = await import('@/lib/config');
  const raw = await getSiteSetting('contact_info');
  const db =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

  const dbWhatsapp = str(db.whatsapp)?.replace(/\D/g, '') ?? '';
  const validDbWhatsapp = dbWhatsapp.length >= 10 ? dbWhatsapp : null;

  const dbMapsUrl = str(db.maps_url);
  const validDbMapsUrl =
    dbMapsUrl &&
    (dbMapsUrl.startsWith('https://maps.app.goo.gl/') ||
      dbMapsUrl.startsWith('https://www.google.com/maps') ||
      dbMapsUrl.startsWith('https://maps.google.com/'))
      ? dbMapsUrl
      : null;

  const dbEmbed = str(db.maps_embed_url);
  const validDbEmbed =
    dbEmbed && dbEmbed.startsWith('https://www.google.com/maps/embed')
      ? dbEmbed
      : null;

  return {
    phone: str(db.phone) ?? siteConfig.phone,
    whatsappNumber: validDbWhatsapp ?? siteConfig.whatsappNumber,
    email: str(db.email) ?? siteConfig.email,
    address: str(db.address) ?? siteConfig.address,
    googleMapsUrl: validDbMapsUrl ?? siteConfig.googleMapsUrl,
    googleMapsEmbedUrl: validDbEmbed ?? siteConfig.googleMapsEmbedUrl,
  };
}
