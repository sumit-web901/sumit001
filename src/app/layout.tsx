import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata: Metadata = {
  title: 'Prava Farms — Authentic Traditional Bihar Food Products',
  description:
    'Shop authentic traditional Bihar food products from Prava Farms — Sonachur Chura, Katarni Flattened Rice, Roasted Fry Chuda, heirloom rice, and wholesome pantry staples delivered fresh across India.',
  openGraph: {
    title: 'Prava Farms — Bringing the Taste of Tradition to Your Home',
    description:
      'Premium traditional Indian food products crafted with farm-selected Bihar ingredients, hygienic processing, and trusted packaging.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col bg-cream text-stone-900 font-sans antialiased">
        {children}
        <Analytics />
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
