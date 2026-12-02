'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, Sprout, Timer, Map, Shield } from 'lucide-react';

interface HeroSectionProps {
  onOpenBookingModal: () => void;
}

export default function HeroSection({ onOpenBookingModal }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-28 pb-16 bg-emerald-950"
    >
      {/* Background Video Asli: Aerial Sawah Terasering Subak Bali (HD Seamless Loop) */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/videos/hero-disubak-poster.jpg"
          className="w-full h-full object-cover"
        >
          <source src="/videos/hero-disubak.mp4" type="video/mp4" />
          Browser Anda tidak mendukung pemutaran video latar belakang.
        </video>

        {/* Gradient halus hanya di tepi atas & bawah agar video tetap jernih, hijau alami, dan menyatu dengan halaman putih */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white" />
      </div>

      {/* Konten Utama Hero dalam Kartu Kaca Putih Elegan (Tema Hijau & Putih Tajam) */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl bg-white/85 backdrop-blur-md border border-white/90 shadow-2xl shadow-emerald-950/15 px-6 py-10 sm:px-12 sm:py-12">
          {/* Badge Ekosistem Digital Subak */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-semibold mb-6 shadow-sm">
            <Sprout className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>DiSubak (Digital Subak) &bull; Ekosistem Pertanian Presisi Bali</span>
          </div>

          {/* Headline Utama: Drone Penyemprot sebagai Pintu Masuk Riil + Ekosistem */}
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.12]">
            Revolusi Pertanian Modern dengan{' '}
            <span className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Drone Penyemprot
            </span>{' '}
            Lahan Berpresisi Tinggi
          </h1>

          {/* Subheadline: Solusi Menyeluruh Budidaya hingga Pasca Panen + Yarnen B2B Subak */}
          <p className="mt-5 text-base sm:text-lg text-slate-700 max-w-3xl mx-auto leading-relaxed font-normal">
            Mulai dari layanan drone sprayer presisi yang bisa langsung dipesan, hingga{' '}
            <strong className="text-slate-900">Peta Kesehatan Tanaman Bali</strong>, rekomendasi
            pemupukan &amp; pengendalian hama-penyakit untuk keberlanjutan budidaya sampai pasca
            panen. Tersedia fasilitas
            <br />
            <span className="text-emerald-700 font-semibold underline decoration-emerald-500/60 underline-offset-4 whitespace-nowrap">
              Yarnen (Bayar Setelah Panen) B2B via Manajemen Subak
            </span>
            .
          </p>

          {/* Tombol Call to Action */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenBookingModal}
              className="group relative inline-flex items-center justify-center gap-3 px-9 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:via-emerald-600 hover:to-teal-700 text-white font-extrabold text-lg sm:text-xl shadow-xl shadow-emerald-600/25 hover:shadow-2xl hover:shadow-emerald-600/35 transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 cursor-pointer"
            >
              <span>Pesan Sekarang</span>
              <ArrowRight className="w-6 h-6 transition-transform duration-300 group-hover:translate-x-1.5" />
            </button>

            <Link
              href="/peta-kesehatan"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 sm:py-5 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-800 font-semibold text-base sm:text-lg border border-emerald-200 shadow-sm hover:border-emerald-300 transition-all"
            >
              <Map className="w-5 h-5 text-emerald-600" />
              <span>Peta Kesehatan Bali</span>
            </Link>
          </div>

          {/* Highlight Indikator Kepercayaan */}
          <div className="mt-10 pt-8 border-t border-emerald-100 grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-3.5 bg-white border border-emerald-100 rounded-2xl p-4 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <Timer className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-lg font-extrabold text-slate-900">10-15 Menit / Ha</p>
                <p className="text-xs text-slate-500">Drone Sprayer 60x Lebih Cepat</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3.5 bg-white border border-emerald-100 rounded-2xl p-4 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-lg font-extrabold text-slate-900">Yarnen B2B Subak</p>
                <p className="text-xs text-slate-500">Via Manajemen Subak (Non-B2C)</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3.5 bg-white border border-emerald-100 rounded-2xl p-4 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <Shield className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-lg font-extrabold text-slate-900">Data Real-Time Bali</p>
                <p className="text-xs text-slate-500">Peta Kesehatan &amp; Rekomendasi</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
