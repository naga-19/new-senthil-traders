'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

interface SettingsProps {
  businessProfile: Record<string, unknown>;
  contactInfo: Record<string, unknown>;
  socialLinks: Record<string, unknown>;
}

export default function SettingsClient({
  businessProfile,
  contactInfo,
  socialLinks,
}: SettingsProps) {
  const router = useRouter();
  const { notify } = useToast();

  const [brandName, setBrandName] = useState(
    String(businessProfile.brand_name ?? 'New Senthil Traders'),
  );
  const [region, setRegion] = useState(String(businessProfile.region ?? 'Tamil Nadu, India'));
  const [logoPath, setLogoPath] = useState(String(businessProfile.logo_path ?? ''));

  const [phone, setPhone] = useState(String(contactInfo.phone ?? ''));
  const [whatsapp, setWhatsapp] = useState(String(contactInfo.whatsapp ?? ''));
  const [email, setEmail] = useState(String(contactInfo.email ?? ''));
  const [address, setAddress] = useState(String(contactInfo.address ?? ''));
  const [mapsUrl, setMapsUrl] = useState(String(contactInfo.maps_embed_url ?? ''));
  const [mapsLink, setMapsLink] = useState(String(contactInfo.maps_url ?? ''));

  const [facebook, setFacebook] = useState(String(socialLinks.facebook ?? ''));
  const [instagram, setInstagram] = useState(String(socialLinks.instagram ?? ''));
  const [saving, setSaving] = useState<string | null>(null);

  const saveGroup = async (key: string, value: Record<string, unknown>) => {
    setSaving(key);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setting_key: key, setting_value: value }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Failed to save settings.');
      notify(`Saved ${key}.`, 'success');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Company Profile &amp; Branding</CardTitle>
          <CardDescription>Stored in <code>public.site_settings (business_profile)</code></CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Company Name</label>
            <input className="input-field" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Operating Region</label>
            <input className="input-field" value={region} onChange={(e) => setRegion(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Logo Storage Path (website-assets)</label>
            <input
              className="input-field"
              placeholder="branding/logo.png"
              value={logoPath}
              onChange={(e) => setLogoPath(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              disabled={saving === 'business_profile'}
              onClick={() =>
                saveGroup('business_profile', {
                  brand_name: brandName,
                  region,
                  logo_path: logoPath || null,
                  verified: true,
                })
              }
            >
              <Save className="h-4 w-4" />
              {saving === 'business_profile' ? 'Saving…' : 'Save Company Profile'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Verified Contact Information</CardTitle>
          <CardDescription>
            Leave blank until officially approved by New Senthil Traders.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Phone</label>
            <input className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp Number (digits only)</label>
            <input className="input-field" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Email</label>
            <input className="input-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Google Maps Share Link</label>
            <input
              className="input-field"
              placeholder="https://maps.app.goo.gl/..."
              value={mapsLink}
              onChange={(e) => setMapsLink(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Google Maps Embed URL</label>
            <input className="input-field" value={mapsUrl} onChange={(e) => setMapsUrl(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Business Address</label>
            <textarea rows={2} className="input-field" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Button
              disabled={saving === 'contact_info'}
              onClick={() =>
                saveGroup('contact_info', {
                  phone: phone || null,
                  whatsapp: whatsapp || null,
                  email: email || null,
                  address: address || null,
                  maps_url: mapsLink || null,
                  maps_embed_url: mapsUrl || null,
                  verified: Boolean(phone || email || address),
                })
              }
            >
              <Save className="h-4 w-4" />
              {saving === 'contact_info' ? 'Saving…' : 'Save Contact Info'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Facebook URL</label>
            <input className="input-field" value={facebook} onChange={(e) => setFacebook(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Instagram URL</label>
            <input className="input-field" value={instagram} onChange={(e) => setInstagram(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Button
              disabled={saving === 'social_links'}
              onClick={() =>
                saveGroup('social_links', {
                  facebook: facebook || null,
                  instagram: instagram || null,
                })
              }
            >
              <Save className="h-4 w-4" />
              {saving === 'social_links' ? 'Saving…' : 'Save Social Links'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
