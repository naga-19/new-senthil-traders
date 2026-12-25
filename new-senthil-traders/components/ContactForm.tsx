'use client';

import { useState, useEffect } from 'react';
import { Send, CheckCircle2, AlertCircle, Database, Loader2 } from 'lucide-react';
import { getDictionary, type Locale } from '@/lib/i18n';
import { productCategories } from '@/lib/products';
import type { LocalizedCategory } from '@/lib/supabase/types';

interface ContactFormProps {
  locale: Locale;
  initialProduct?: string;
  categories?: LocalizedCategory[];
}

type FieldErrors = Partial<Record<'name' | 'phone' | 'email' | 'message', string>>;

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'success' }
  | { kind: 'unconfigured'; message: string }
  | { kind: 'error'; message: string };

export default function ContactForm({
  locale,
  initialProduct = '',
  categories,
}: ContactFormProps) {
  const t = getDictionary(locale);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState(initialProduct);
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<SubmitState>({ kind: 'idle' });

  useEffect(() => {
    if (initialProduct) {
      setProduct(initialProduct);
    }
  }, [initialProduct]);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = t.contact.validation.nameRequired;
    }
    const cleanPhone = phone.trim();
    if (!/^[+\d][\d\s\-()]{6,19}$/.test(cleanPhone)) {
      next.phone = t.contact.validation.phoneInvalid;
    }
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      next.email = t.contact.validation.emailInvalid;
    }
    if (message.trim().length < 10) {
      next.message = t.contact.validation.messageMin;
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState({ kind: 'idle' });

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setBusy(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name.trim(),
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          product: product.trim() || undefined,
          quantity: quantity.trim() || undefined,
          message: message.trim(),
          language_code: locale,
          locale,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 503) {
        setState({
          kind: 'unconfigured',
          message: typeof data.error === 'string' ? data.error : t.contact.unconfiguredBody,
        });
        return;
      }

      if (!response.ok) {
        setState({
          kind: 'error',
          message: typeof data.error === 'string' ? data.error : t.contact.errorFallback,
        });
        return;
      }

      setState({ kind: 'success' });
      setName('');
      setPhone('');
      setEmail('');
      setQuantity('');
      setMessage('');
      setErrors({});
    } catch {
      setState({ kind: 'error', message: t.contact.errorFallback });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-sage-200 bg-white p-6 shadow-soft sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-forest-950">
          {t.contact.formTitle}
        </h2>
        <p className="mt-1.5 text-sm text-muted">{t.contact.formSubtitle}</p>
      </div>

      {state.kind === 'success' && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-forest-200 bg-forest-50 p-4 text-sm text-forest-950"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t.contact.successTitle}</p>
            <p className="mt-1 text-forest-900/80">{t.contact.successBody}</p>
          </div>
        </div>
      )}

      {state.kind === 'unconfigured' && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border border-earth-300 bg-earth-50 p-4 text-sm text-earth-950"
        >
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-earth-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t.contact.unconfiguredTitle}</p>
            <p className="mt-1 text-earth-900/85">{t.contact.unconfiguredBody}</p>
          </div>
        </div>
      )}

      {state.kind === 'error' && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <p>{state.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-name" className="mb-1.5 block text-sm font-semibold text-forest-950">
              {t.contact.labels.name} <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder={t.contact.placeholders.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
              className={`input-field ${errors.name ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
              required
              maxLength={100}
            />
            {errors.name && (
              <p id="enquiry-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="enquiry-phone" className="mb-1.5 block text-sm font-semibold text-forest-950">
              {t.contact.labels.phone} <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              placeholder={t.contact.placeholders.phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
              className={`input-field ${errors.phone ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
              required
              maxLength={20}
            />
            {errors.phone && (
              <p id="enquiry-phone-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-email" className="mb-1.5 block text-sm font-semibold text-forest-950">
              {t.contact.labels.email}{' '}
              <span className="text-xs font-normal text-muted">{t.contact.optional}</span>
            </label>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder={t.contact.placeholders.email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
              className={`input-field ${errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
              maxLength={120}
            />
            {errors.email && (
              <p id="enquiry-email-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="enquiry-product" className="mb-1.5 block text-sm font-semibold text-forest-950">
              {t.contact.labels.product}{' '}
              <span className="text-xs font-normal text-muted">{t.contact.optional}</span>
            </label>
            <select
              id="enquiry-product"
              name="product"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="input-field"
            >
              <option value="">{t.contact.placeholders.product}</option>
              {(categories && categories.length > 0
                ? categories.map((cat) => ({ key: cat.slug, label: cat.name }))
                : productCategories.map((cat) => ({ key: cat.slug, label: cat.names[locale] }))
              ).map((opt) => (
                <option key={opt.key} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="enquiry-quantity" className="mb-1.5 block text-sm font-semibold text-forest-950">
            {t.contact.labels.quantity}{' '}
            <span className="text-xs font-normal text-muted">{t.contact.optional}</span>
          </label>
          <input
            id="enquiry-quantity"
            name="quantity"
            type="text"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={t.contact.placeholders.quantity}
            className="input-field"
            maxLength={100}
          />
        </div>

        <div>
          <label htmlFor="enquiry-message" className="mb-1.5 block text-sm font-semibold text-forest-950">
            {t.contact.labels.message} <span className="text-red-600">*</span>
          </label>
          <textarea
            id="enquiry-message"
            name="message"
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
            }}
            placeholder={t.contact.placeholders.message}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'enquiry-message-error' : undefined}
            className={`input-field resize-y ${errors.message ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`}
            required
            maxLength={3000}
          />
          {errors.message && (
            <p id="enquiry-message-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.contact.submitting}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              {t.contact.submit}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
