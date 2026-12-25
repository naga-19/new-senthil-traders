'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, KeyRound, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { AdminProfile } from '@/lib/admin/auth';
import { formatDateTime } from '@/lib/utils';

export default function ProfileClient({ profile }: { profile: AdminProfile }) {
  const router = useRouter();
  const { notify } = useToast();
  const [fullName, setFullName] = useState(profile.full_name ?? '');
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Failed to update profile');
      notify('Profile updated.', 'success');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!profile.email) return;
    setSendingReset(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.auth.resetPasswordForEmail(profile.email, {
        redirectTo: `${window.location.origin}/admin/login`,
      });
      if (error) throw error;
      notify('Password reset link sent to your email.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send reset link.', 'error');
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>Role and account status are managed server-side.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="mb-1.5 block text-sm font-semibold text-forest-950">
                Full Name
              </label>
              <input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-forest-950">
                Email Address
              </label>
              <input value={profile.email ?? ''} disabled className="input-field bg-sage-50 opacity-75" />
            </div>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-forest-700" aria-hidden="true" />
            Security &amp; Role
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted">Role</span>
            <Badge variant="default" className="capitalize">{profile.role}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted">Account Status</span>
            <Badge variant={profile.is_active ? 'success' : 'danger'}>
              {profile.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">Member Since</span>
            <span>{formatDateTime(profile.created_at)}</span>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={sendingReset || !profile.email}
            onClick={handlePasswordReset}
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {sendingReset ? 'Sending…' : 'Send Password Reset Email'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
