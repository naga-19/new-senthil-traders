import './globals.css';
import type { Metadata, Viewport } from 'next';
import {
  Inter,
  Plus_Jakarta_Sans,
  Noto_Sans_Tamil,
  Noto_Sans_Malayalam,
} from 'next/font/google';
import { siteConfig } from '@/lib/config';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-tamil',
  display: 'swap',
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ['malayalam'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-malayalam',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#174C35',
};

export const metadata: Metadata = {
  title: 'New Senthil Traders | Agricultural Products & Wholesale Supply',
  description:
    'Explore Groundnut Cake, Neem Cake, Karanja Cake, Neem Oil, Neem Powder, and Moova Cake from New Senthil Traders.',
  metadataBase: new URL(siteConfig.siteUrl),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${notoTamil.variable} ${notoMalayalam.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col bg-white font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
