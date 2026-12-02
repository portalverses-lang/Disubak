import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Outfit } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DiSubak (Digital Subak) | Ekosistem Pertanian Presisi, Drone Sprayer & Peta Kesehatan Tanaman Bali',
  description:
    'DiSubak (Digital Subak) menghadirkan ekosistem pertanian modern dari budidaya hingga pasca panen: jasa drone penyemprotan presisi, produk pertanian, peta kesehatan tanaman Bali real-time, rekomendasi pemupukan & pengendalian hama, serta fasilitas Yarnen B2B melalui manajemen Subak. Powered by UNIAGROS (Universal Agro Solutions).',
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
    <html lang="id" className={`${jakarta.variable} ${outfit.variable}`}>
      <body className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-emerald-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
