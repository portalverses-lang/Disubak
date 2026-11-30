import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Disubak | Layanan Sewa Drone Penyemprotan Lahan Pertanian Presisi',
  description:
    'Pesan layanan drone penyemprotan pupuk & pestisida presisi tinggi dari Disubak. Efisien waktu, hemat biaya, aman bagi petani, ramah lingkungan, dan bisa bayar setelah panen.',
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
