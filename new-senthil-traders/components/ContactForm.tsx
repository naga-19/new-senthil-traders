'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Database,
  Loader2,
  MessageCircle,
  Mail,
  MessageSquare,
  PhoneCall,
  Copy,
  Check,
  Globe,
} from 'lucide-react';
import { getDictionary, type Locale } from '@/lib/i18n';
import { productCategories } from '@/lib/products';
import type { LocalizedCategory } from '@/lib/supabase/types';
import {
  buildEnquiryMailtoUrl,
  buildEnquirySmsUrl,
  buildEnquiryTelUrl,
  buildEnquiryWhatsAppUrl,
  formatEnquiryMessage,
  type EnquiryChannel,
  type EnquirySharePayload,
} from '@/lib/enquiry-share';

interface ContactFormProps {
  locale: Locale;
  initialProduct?: string;
  categories?: LocalizedCategory[];
  businessPhone?: string | null;
  businessEmail?: string | null;
  whatsappNumber?: string | null;
}

type FieldErrors = Partial<Record<'name' | 'phone' | 'email' | 'message', string>>;

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'success'; openedChannel: EnquiryChannel }
  | { kind: 'unconfigured'; message: string }
  | { kind: 'error'; message: string };

export default function ContactForm({
  locale,
  initialProduct = '',
  categories,
  businessPhone = null,
  businessEmail = null,
  whatsappNumber = null,
}: ContactFormProps) {
  const t = getDictionary(locale);

  const hasWhatsApp = Boolean(whatsappNumber && whatsappNumber.replace(/\D/g, '').length >= 10);
  const hasEmail = Boolean(
    businessEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail.trim()),
  );
  const hasSms = Boolean(businessPhone && businessPhone.replace(/\D/g, '').length >= 10);

  const availableChannels = useMemo<EnquiryChannel[]>(() => {
    const list: EnquiryChannel[] = [];
    if (hasWhatsApp) list.push('whatsapp');
    if (hasEmail) list.push('email');
    if (hasSms) list.push('sms');
    list.push('none');
    return list;
  }, [hasWhatsApp, hasEmail, hasSms]);

  const [selectedChannel, setSelectedChannel] = useState<EnquiryChannel>(
    hasWhatsApp ? 'whatsapp' : hasEmail ? 'email' : hasSms ? 'sms' : 'none',
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState(initialProduct);
  const [quantity, setQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<SubmitState>({ kind: 'idle' });
  const [lastSubmission, setLastSubmission] = useState<EnquirySharePayload | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialProduct) {
      setProduct(initialProduct);
    }
  }, [initialProduct]);

  useEffect(() => {
    if (!availableChannels.includes(selectedChannel)) {
      setSelectedChannel(availableChannels[0] ?? 'none');
    }
  }, [availableChannels, selectedChannel]);

  const shareUrls = useMemo(() => {
    if (!lastSubmission) return null;
    return {
      whatsapp: buildEnquiryWhatsAppUrl(whatsappNumber, lastSubmission),
      email: buildEnquiryMailtoUrl(businessEmail, lastSubmission),
      sms: buildEnquirySmsUrl(businessPhone, lastSubmission),
      tel: buildEnquiryTelUrl(businessPhone),
      plainText: formatEnquiryMessage(lastSubmission),
    };
  }, [lastSubmission, whatsappNumber, businessEmail, businessPhone]);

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

  const triggerChannel = (channel: EnquiryChannel, payload: EnquirySharePayload) => {
    if (channel === 'whatsapp') {
      const url = buildEnquiryWhatsAppUrl(whatsappNumber, payload);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    } else if (channel === 'email') {
      const url = buildEnquiryMailtoUrl(businessEmail, payload);
      if (url) window.location.href = url;
    } else if (channel === 'sms') {
      const url = buildEnquirySmsUrl(businessPhone, payload);
      if (url) window.location.href = url;
    }
  };

  const handleCopy = async () => {
    if (!shareUrls?.plainText) return;
    try {
      await navigator.clipboard.writeText(shareUrls.plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setState({ kind: 'idle' });
    setCopied(false);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload: EnquirySharePayload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      product: product.trim() || undefined,
      quantity: quantity.trim() || undefined,
      message: message.trim(),
      locale,
    };

    setBusy(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: payload.name,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          product: payload.product,
          quantity: payload.quantity,
          message: payload.message,
          language_code: locale,
          locale,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 503) {
        setLastSubmission(payload);
        setState({
          kind: 'unconfigured',
          message: typeof data.error === 'string' ? data.error : t.contact.unconfiguredBody,
        });
        return;
      }

      if (!response.ok) {
        setLastSubmission(payload);
        setState({
          kind: 'error',
          message: typeof data.error === 'string' ? data.error : t.contact.errorFallback,
        });
        return;
      }

      setLastSubmission(payload);
      setState({ kind: 'success', openedChannel: selectedChannel });
      setName('');
      setPhone('');
      setEmail('');
      setQuantity('');
      setMessage('');
      setErrors({});

      if (selectedChannel !== 'none') {
        triggerChannel(selectedChannel, payload);
      }
    } catch {
      setLastSubmission(payload);
      setState({ kind: 'error', message: t.contact.errorFallback });
    } finally {
      setBusy(false);
    }
  };

  const showDirectActions =
    lastSubmission &&
    shareUrls &&
    (state.kind === 'success' || state.kind === 'unconfigured' || state.kind === 'error') &&
    Boolean(shareUrls.whatsapp || shareUrls.email || shareUrls.sms || shareUrls.tel);

  const channelMeta: Record<EnquiryChannel, { icon: typeof MessageCircle; label: string }> = {
    whatsapp: { icon: MessageCircle, label: t.contact.dispatch.channels.whatsapp },
    email: { icon: Mail, label: t.contact.dispatch.channels.email },
    sms: { icon: MessageSquare, label: t.contact.dispatch.channels.sms },
    none: { icon: Globe, label: t.contact.dispatch.channels.none },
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
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{t.contact.successTitle}</p>
            <p className="mt-1 text-forest-900/80">{t.contact.successBody}</p>
            {state.openedChannel !== 'none' && (
              <p className="mt-1.5 text-xs font-medium text-forest-800">
                {t.contact.dispatch.popupHint}
              </p>
            )}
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

      {showDirectActions && (
        <div className="mb-6 rounded-xl border border-sage-200 bg-sage-50/70 p-4 sm:p-5">
          <p className="text-sm font-bold text-forest-950">
            {t.contact.dispatch.directActionsTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {t.contact.dispatch.directActionsBody}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-2.5">
            {shareUrls.whatsapp && (
              <a
                href={shareUrls.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1C8B4C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16743E]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.contact.dispatch.sendWhatsApp}
              </a>
            )}
            {shareUrls.email && (
              <a
                href={shareUrls.email}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-forest-300 bg-white px-4 py-2 text-xs font-semibold text-forest-900 transition-colors hover:bg-forest-50"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.contact.dispatch.sendEmail}
              </a>
            )}
            {shareUrls.sms && (
              <a
                href={shareUrls.sms}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-earth-300 bg-white px-4 py-2 text-xs font-semibold text-earth-900 transition-colors hover:bg-earth-50"
              >
                <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.contact.dispatch.sendSms}
              </a>
            )}
            {shareUrls.tel && (
              <a
                href={shareUrls.tel}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-sage-300 bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-sage-100"
              >
                <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.contact.dispatch.callNow}
              </a>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-sage-300 bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-sage-100"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />
                  {t.contact.dispatch.copied}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.contact.dispatch.copyDetails}
                </>
              )}
            </button>
          </div>

          <details className="mt-3.5 text-xs text-muted">
            <summary className="cursor-pointer font-semibold text-forest-900 hover:underline">
              {t.contact.dispatch.summaryTitle}
            </summary>
            <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-sage-200 bg-white p-3 font-sans text-xs leading-relaxed text-ink">
              {shareUrls.plainText}
            </pre>
          </details>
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

        {availableChannels.length > 1 && (
          <fieldset className="rounded-xl border border-sage-200 bg-sage-50/50 p-4">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-forest-900">
              {t.contact.dispatch.title}
            </legend>
            <p className="mt-0.5 text-xs text-muted">{t.contact.dispatch.subtitle}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              {availableChannels.map((ch) => {
                const { icon: Icon, label } = channelMeta[ch];
                const active = selectedChannel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setSelectedChannel(ch)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? ch === 'whatsapp'
                          ? 'border-[#1C8B4C] bg-[#1C8B4C] text-white'
                          : 'border-forest-800 bg-forest-800 text-white'
                        : 'border-sage-200 bg-white text-ink hover:border-forest-300 hover:bg-forest-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.contact.submitting}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              {t.contact.dispatch.submitVia[selectedChannel]}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
