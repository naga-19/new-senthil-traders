import type { Locale } from '@/lib/i18n';

export type EnquiryChannel = 'whatsapp' | 'email' | 'sms' | 'none';

export interface EnquirySharePayload {
  name: string;
  phone: string;
  email?: string;
  product?: string;
  quantity?: string;
  message: string;
  locale: Locale;
}

const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  ta: 'Tamil',
  ml: 'Malayalam',
};

export function formatEnquirySubject(data: EnquirySharePayload): string {
  const parts = ['Quotation Enquiry'];
  if (data.product?.trim()) parts.push(data.product.trim());
  return `${parts.join(' - ')} (${data.name.trim()})`;
}

export function formatEnquiryMessage(data: EnquirySharePayload): string {
  const lines = [
    'New Quotation Enquiry - New Senthil Traders',
    '',
    `Name / Business: ${data.name.trim()}`,
    `Phone / WhatsApp: ${data.phone.trim()}`,
  ];

  if (data.email?.trim()) {
    lines.push(`Email: ${data.email.trim()}`);
  }
  if (data.product?.trim()) {
    lines.push(`Product: ${data.product.trim()}`);
  }
  if (data.quantity?.trim()) {
    lines.push(`Estimated Quantity: ${data.quantity.trim()}`);
  }

  lines.push(`Language: ${LOCALE_LABELS[data.locale] ?? 'English'}`);
  lines.push('');
  lines.push('Requirements:');
  lines.push(data.message.trim());

  return lines.join('\n');
}

export function buildEnquiryWhatsAppUrl(
  whatsappNumber: string | null | undefined,
  data: EnquirySharePayload,
): string | null {
  const digits = whatsappNumber?.replace(/\D/g, '') ?? '';
  if (digits.length < 10) return null;
  const text = encodeURIComponent(formatEnquiryMessage(data));
  return `https://wa.me/${digits}?text=${text}`;
}

export function buildEnquiryMailtoUrl(
  recipientEmail: string | null | undefined,
  data: EnquirySharePayload,
): string | null {
  const cleanEmail = recipientEmail?.trim() ?? '';
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return null;
  const subject = encodeURIComponent(formatEnquirySubject(data));
  const body = encodeURIComponent(formatEnquiryMessage(data));
  return `mailto:${cleanEmail}?subject=${subject}&body=${body}`;
}

export function buildEnquirySmsUrl(
  phoneNumber: string | null | undefined,
  data: EnquirySharePayload,
): string | null {
  const normalized = phoneNumber?.replace(/[^\d+]/g, '') ?? '';
  const digits = normalized.replace(/\D/g, '');
  if (digits.length < 10) return null;
  const body = encodeURIComponent(formatEnquiryMessage(data));
  return `sms:${normalized}?body=${body}`;
}

export function buildEnquiryTelUrl(phoneNumber: string | null | undefined): string | null {
  const normalized = phoneNumber?.replace(/[^\d+]/g, '') ?? '';
  const digits = normalized.replace(/\D/g, '');
  if (digits.length < 10) return null;
  return `tel:${normalized}`;
}
