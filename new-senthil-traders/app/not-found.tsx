import Link from 'next/link';
import { Compass, Home } from 'lucide-react';

export default function GlobalNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-sage-50 p-6">
      <div className="max-w-md rounded-2xl border border-sage-200 bg-white p-8 text-center shadow-soft">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-forest-800 text-earth-200">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-earth-700">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-forest-950">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The page you requested does not exist. Return to the New Senthil Traders homepage.
        </p>
        <Link href="/en" className="btn-primary mt-6">
          <Home className="h-4 w-4" aria-hidden="true" />
          Go to Homepage
        </Link>
      </div>
    </main>
  );
}
