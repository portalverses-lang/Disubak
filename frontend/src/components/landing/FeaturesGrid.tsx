'use client';

import React from 'react';
import Link from 'next/link';
import {
  Crosshair,
  Map,
  FlaskConical,
  Building2,
  ShieldPlus,
  Activity,
  ArrowRight,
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
    title: 'Drone Penyemprot Presisi',
    description:
      'Pintu masuk layanan riil yang bisa langsung dipesan. Penyemprotan selesai dalam 10–15 menit/Ha secara merata dengan takaran pas untuk sawah, kebun kopi, dan jeruk.',
    icon: Crosshair,
    badge: '60x Lebih Cepat',
    accent: 'from-emerald-50/90 to-white',
  },
  {
    title: 'Peta Kesehatan Tanaman Bali',
    description:
      'Pemantauan kondisi kesehatan lahan pertanian per wilayah Subak di Bali secara visual untuk mendeteksi stres tanaman dan potensi serangan hama lebih dini.',
    icon: Map,
    badge: 'Digital Subak Map',
    accent: 'from-teal-50/80 to-white',
  },
  {
    title: 'Rekomendasi Pemupukan & Hama',
    description:
      'Panduan dosis pemupukan tepat guna dan strategi pengendalian hama-penyakit (OPT) yang terukur agar biaya budidaya lebih hemat dan hasil panen meningkat.',
    icon: FlaskConical,
    badge: 'Budidaya Presisi',
    accent: 'from-emerald-50/70 to-white',
  },
  {
    title: 'Fasilitas Yarnen (B2B Subak)',
    description:
      'Skema pembayaran pasca panen (Yarnen) yang disalurkan secara B2B melalui Manajemen Subak / Kelompok Tani — bukan langsung ke petani perorangan (B2C).',
    icon: Building2,
    badge: 'Khusus B2B Subak',
    accent: 'from-emerald-50/90 to-white',
  },
  {
    title: 'Aman & Ramah Ekosistem',
    description:
      'Menghilangkan risiko paparan bahan kimia langsung bagi petani, menghemat penggunaan air hingga 90%, dan menjaga kelestarian tanah serta aliran irigasi Subak.',
    icon: ShieldPlus,
    badge: 'Sustainability',
    accent: 'from-teal-50/80 to-white',
  },
  {
    title: 'Data Real-Time & Pasca Panen',
    description:
      'Menyediakan intelijen data kesehatan tanaman real-time bagi mitra agribisnis, koperasi, dan institusi untuk menopang ketahanan pangan dari budidaya hingga pasca panen.',
    icon: Activity,
    badge: 'Real-Time Agro Data',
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
            Ekosistem &amp; Keunggulan DiSubak
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Lebih dari Sekadar Drone:{' '}
            <span className="text-emerald-600">Solusi Utuh Pertanian Bali</span>
          </h2>
          <p className="mt-4 text-slate-600 text-base sm:text-lg">
            <strong>DiSubak (Digital Subak)</strong> menjawab persoalan inti petani dari hulu
            budidaya hingga pasca panen — menggabungkan layanan drone sprayer, pemetaan kesehatan
            tanaman real-time, rekomendasi pemupukan &amp; hama, serta kemitraan B2B Manajemen
            Subak.
          </p>
        </div>

        {/* Grid 6 Pilar Ekosistem */}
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

                <h3 className="font-display text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-700 transition-colors">
                  {item.title}
                </h3>

                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Banner Ajakan Eksplorasi Peta Kesehatan Bali & Produk */}
        <div className="mt-14 rounded-3xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 p-8 sm:p-10 text-white shadow-xl shadow-emerald-700/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider">
              Monitoring Real-Time &amp; Kemitraan Data B2B
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
              Lihat Peta Kesehatan Tanaman Bali &amp; Rekomendasi Budidaya
            </h3>
            <p className="text-emerald-50 text-sm sm:text-base leading-relaxed">
              Pantau indeks kesehatan lahan per wilayah Subak di Bali, cek rekomendasi pemupukan
              &amp; pengendalian hama, atau ajukan akses data real-time untuk mitra B2B dan
              Manajemen Subak.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/peta-kesehatan"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold text-sm shadow-md transition-all"
            >
              <Map className="w-4 h-4 text-emerald-600" />
              <span>Buka Peta Kesehatan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/produk"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-800/40 hover:bg-emerald-800/60 text-white border border-white/25 font-bold text-sm transition-all"
            >
              <span>Katalog Produk</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
