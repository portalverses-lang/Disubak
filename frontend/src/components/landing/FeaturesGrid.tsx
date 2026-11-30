'use client';

import React from 'react';
import {
  Clock,
  Wallet,
  Wheat,
  Crosshair,
  ShieldPlus,
  Leaf,
  LucideIcon,
} from 'lucide-react';

interface FeatureItem {
  title: string;
  description: string;
  icon: LucideIcon;
  badge: string;
  accent: string;
}

const FEATURES: FeatureItem[] = [
  {
    title: 'Efisiensi Waktu',
    description:
      'Penyemprotan selesai dalam hitungan menit, bukan hari. Menghemat waktu kerja secara drastis.',
    icon: Clock,
    badge: '60x Lebih Cepat',
    accent: 'from-emerald-50/90 to-white',
  },
  {
    title: 'Hemat Biaya',
    description:
      'Biaya operasional lebih rendah dibandingkan metode manual dengan hasil yang lebih maksimal.',
    icon: Wallet,
    badge: 'Hemat s/d 40%',
    accent: 'from-teal-50/80 to-white',
  },
  {
    title: 'Bayar Setelah Panen',
    description:
      'Sistem pembayaran fleksibel yang berpihak pada petani. Anda bisa membayar setelah masa panen tiba.',
    icon: Wheat,
    badge: 'Pro-Petani',
    accent: 'from-emerald-50/70 to-white',
  },
  {
    title: 'Presisi Tinggi & Merata',
    description:
      'Teknologi drone memastikan setiap sudut lahan terkena semprotan pupuk/pestisida dengan takaran yang pas.',
    icon: Crosshair,
    badge: 'Radar & RTK GPS',
    accent: 'from-emerald-50/90 to-white',
  },
  {
    title: 'Aman bagi Petani',
    description:
      'Nihil risiko paparan bahan kimia secara langsung, menjaga kesehatan Anda dan pekerja.',
    icon: ShieldPlus,
    badge: 'Zero Chemical Exposure',
    accent: 'from-teal-50/80 to-white',
  },
  {
    title: 'Ramah Lingkungan',
    description:
      'Penggunaan cairan yang lebih terukur mengurangi limbah kimia ke tanah dan sumber air sekitar.',
    icon: Leaf,
    badge: 'Hemat Air 90%',
    accent: 'from-emerald-50/70 to-white',
  },
];

export default function FeaturesGrid() {
  return (
    <section
      id="keunggulan"
      className="relative py-24 bg-white text-slate-900 overflow-hidden border-t border-emerald-100/80"
    >
      {/* Dekorasi Cahaya Latar Halus */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Seksi */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-4">
            Keunggulan Layanan Kami
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Mengapa Ribuan Petani Beralih ke{' '}
            <span className="text-emerald-600">Drone Disubak?</span>
          </h2>
          <p className="mt-4 text-slate-600 text-base sm:text-lg">
            Solusi penyemprotan modern yang menggabungkan kecepatan teknologi otonom dengan skema
            pembiayaan yang bersahabat bagi petani Indonesia.
          </p>
        </div>

        {/* Grid 6 Keunggulan */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {FEATURES.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                className={`group relative rounded-3xl p-8 bg-gradient-to-b ${item.accent} border border-emerald-100 hover:border-emerald-400 transition-all duration-300 hover:-translate-y-1.5 shadow-sm hover:shadow-xl hover:shadow-emerald-600/10`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-colors shadow-sm">
                    <IconComponent className="w-7 h-7" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white text-emerald-700 border border-emerald-200 shadow-sm">
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-700 transition-colors">
                  {item.title}
                </h3>

                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
