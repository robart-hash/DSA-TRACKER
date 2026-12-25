import type { Metadata, Viewport } from 'next';
import PwaRegister from '@/components/pwa-register';
import './globals.css';

export const metadata: Metadata = {
  title: 'DSA Quest — Level Up Your Logic',
  description: 'A game-inspired, full C++ DSA roadmap and study tracker.',
  manifest: '/manifest.webmanifest',
  applicationName: 'DSA QUEST',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'DSA QUEST' },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#08070D',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><PwaRegister />{children}</body>
    </html>
  );
}
