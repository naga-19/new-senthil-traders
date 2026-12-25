'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  adminLoginSchema,
  adminPasswordResetSchema,
} from '@/lib/admin/validators';
import { Button } from '@/components/ui/button';
import type { z } from 'zod';

type LoginValues = z.infer<typeof adminLoginSchema>;
type ResetValues = z.infer<typeof adminPasswordResetSchema>;

const ERROR_MESSAGES: Record<string, string> = {
  unconfigured:
    'Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.',
  role: 'Your account does not have administrator permissions for this console.',
  inactive: 'Your administrator account is currently deactivated. Contact the owner.',
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorKey = searchParams.get('error') ?? '';
  const nextPath = searchParams.get('next');

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [serverError, setServerError] = useState<string | null>(
    errorKey && ERROR_MESSAGES[errorKey] ? ERROR_MESSAGES[errorKey] : null,
  );
  const [resetSent, setResetSent] = useState(false);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(adminPasswordResetSchema),
    defaultValues: { email: '' },
  });

  const onLogin = async (values: LoginValues) => {
    setServerError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setServerError(ERROR_MESSAGES.unconfigured);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(error.message || 'Invalid email or password.');
      return;
    }

    const safeNext =
      nextPath && nextPath.startsWith('/admin/') && nextPath !== '/admin/login'
        ? nextPath
        : '/admin/dashboard';

    router.push(safeNext);
    router.refresh();
  };

  const onReset = async (values: ResetValues) => {
    setServerError(null);
    setResetSent(false);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setServerError(ERROR_MESSAGES.unconfigured);
      return;
    }

    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/admin/login` : undefined;

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo,
    });

    if (error) {
      setServerError(error.message || 'Unable to send password reset email.');
      return;
    }
    setResetSent(true);
  };

  return (
    <div className="space-y-5">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900 sm:text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {resetSent && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-forest-200 bg-forest-50 p-3.5 text-xs leading-relaxed text-forest-950 sm:text-sm"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
          <span>
            If an account matches that email, a password reset link has been sent.
          </span>
        </div>
      )}

      {mode === 'login' ? (
        <form onSubmit={loginForm.handleSubmit(onLogin)} noValidate className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold text-forest-950">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                className="input-field pl-10"
                placeholder="admin@business.com"
                {...loginForm.register('email')}
              />
            </div>
            {loginForm.formState.errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="admin-password" className="text-sm font-semibold text-forest-950">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setServerError(null);
                  setResetSent(false);
                  setMode('reset');
                }}
                className="text-xs font-semibold text-forest-800 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                className="input-field pl-10"
                placeholder="••••••••"
                {...loginForm.register('password')}
              />
            </div>
            {loginForm.formState.errors.password && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={loginForm.formState.isSubmitting}
            className="w-full"
            size="lg"
          >
            {loginForm.formState.isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : (
              'Sign In to Dashboard'
            )}
          </Button>
        </form>
      ) : (
        <form onSubmit={resetForm.handleSubmit(onReset)} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-sm font-semibold text-forest-950">
              Account Email
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              className="input-field"
              placeholder="admin@business.com"
              {...resetForm.register('email')}
            />
            {resetForm.formState.errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {resetForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={resetForm.formState.isSubmitting}
            className="w-full"
            size="lg"
          >
            {resetForm.formState.isSubmitting ? 'Sending link…' : 'Send Reset Link'}
          </Button>

          <button
            type="button"
            onClick={() => {
              setServerError(null);
              setResetSent(false);
              setMode('login');
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Sign In
          </button>
        </form>
      )}
    </div>
  );
}
