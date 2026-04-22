import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AstroLens | Mystical Cosmic Astrology',
  description: 'A mobile-first, astrology web app powered by cosmic math and AI.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh">
      <body className={`${inter.className} bg-slate-950 text-slate-100 min-h-screen overflow-x-hidden antialiased`}>
        {children}
      </body>
    </html>
  );
}
