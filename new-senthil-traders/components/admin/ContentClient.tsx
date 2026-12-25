'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

interface SiteContentRow {
  content_key: string;
  language_code: 'en' | 'ta' | 'ml';
  title: string | null;
  description: string | null;
  content: string | null;
}

const CONTENT_KEYS = [
  { key: 'home_hero', label: 'Homepage Hero' },
  { key: 'about_intro', label: 'About Us Overview' },
  { key: 'services_intro', label: 'Services Overview' },
  { key: 'contact_intro', label: 'Contact Section Copy' },
  { key: 'footer_summary', label: 'Footer Summary' },
];

export default function ContentClient({ rows }: { rows: SiteContentRow[] }) {
  const router = useRouter();
  const { notify } = useToast();

  const [selectedKey, setSelectedKey] = useState('home_hero');
  const [selectedLang, setSelectedLang] = useState<'en' | 'ta' | 'ml'>('en');

  const getRow = (key: string, lang: 'en' | 'ta' | 'ml') =>
    rows.find((r) => r.content_key === key && r.language_code === lang);

  const [title, setTitle] = useState(getRow('home_hero', 'en')?.title ?? '');
  const [description, setDescription] = useState(getRow('home_hero', 'en')?.description ?? '');
  const [content, setContent] = useState(getRow('home_hero', 'en')?.content ?? '');
  const [saving, setSaving] = useState(false);

  const loadSlot = (key: string, lang: 'en' | 'ta' | 'ml') => {
    setSelectedKey(key);
    setSelectedLang(lang);
    const existing = getRow(key, lang);
    setTitle(existing?.title ?? '');
    setDescription(existing?.description ?? '');
    setContent(existing?.content ?? '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content_key: selectedKey,
          language_code: selectedLang,
          title,
          description,
          content,
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Failed to save content.');
      notify(`Saved "${selectedKey}" (${selectedLang.toUpperCase()}).`, 'success');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle>Content Sections</CardTitle>
          <CardDescription>Select a section to edit across 3 languages</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {CONTENT_KEYS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => loadSlot(item.key, selectedLang)}
              className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                selectedKey === item.key
                  ? 'border-forest-800 bg-forest-800 text-white'
                  : 'border-sage-200 bg-white text-forest-950 hover:bg-sage-50'
              }`}
            >
              {item.label}
              <span className="block font-mono text-[11px] opacity-70">{item.key}</span>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card className="lg:col-span-8">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Edit Content Block</CardTitle>
              <CardDescription>
                Stored in <code>public.site_content</code>
              </CardDescription>
            </div>
            <div className="flex gap-1.5">
              {(['en', 'ta', 'ml'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => loadSlot(selectedKey, lang)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    selectedLang === lang
                      ? 'border-forest-800 bg-forest-800 text-white'
                      : 'border-sage-200 bg-white text-forest-900'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Headline / Title</label>
              <input
                className="input-field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Short Description</label>
              <textarea
                rows={2}
                className="input-field"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Body Content</label>
              <textarea
                rows={5}
                className="input-field"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving…' : 'Save Content'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
