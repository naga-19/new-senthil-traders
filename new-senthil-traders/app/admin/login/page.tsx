import { Suspense } from 'react';
import Link from 'next/link';
import { Sprout, ShieldCheck, ArrowLeft } from 'lucide-react';
import LoginForm from '@/components/admin/LoginForm';

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="rounded-3xl border border-white/10 bg-white p-7 shadow-elevated sm:p-9">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-800 text-earth-200">
              <Sprout className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-forest-950">
                Admin Sign In
              </h1>
              <p className="text-xs text-muted">New Senthil Traders Management Console</p>
            </div>
          </div>

          <Suspense fallback={<div className="h-44 animate-pulse rounded-xl bg-sage-100" />}>
            <LoginForm />
          </Suspense>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-sage-50 p-3 text-xs text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
            <span>
              Protected by Supabase Auth &amp; server-verified role-based access. Public
              registration is disabled.
            </span>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/en"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-100/80 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to public website
          </Link>
        </div>
      </div>
    </main>
  );
}
