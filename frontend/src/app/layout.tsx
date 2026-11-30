import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Disubak | Solusi Pertanian Modern: Jasa Drone Penyemprotan & Produk Pertanian',
  description:
    'Disubak menghadirkan layanan sewa drone penyemprotan presisi tinggi serta produk pertanian unggulan seperti pupuk, nutrisi tanaman, pestisida ramah lingkungan, dan sarana tani modern.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-white text-slate-900 antialiased selection:bg-emerald-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
