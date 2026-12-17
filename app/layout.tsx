import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Inter, Kantumruy_Pro } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const khmer = Kantumruy_Pro({ subsets: ['khmer'], variable: '--font-khmer', display: 'swap' });

export const metadata: Metadata = {
  title: 'Kafe Mekong',
  description: 'Order coffee, tea and bakery inside Telegram.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#F7F3EE',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${khmer.variable}`} suppressHydrationWarning>
      <body>
        {/* Telegram Mini App SDK — gives the app window.Telegram.WebApp */}
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
