'use client';

import React from 'react';
import { ArrowRight, CheckCircle2, Sprout, Timer, Shield } from 'lucide-react';

interface HeroSectionProps {
  onOpenBookingModal: () => void;
}

export default function HeroSection({ onOpenBookingModal }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-28 pb-16 bg-gradient-to-b from-emerald-50/70 via-white to-white"
    >
      {/* Background Video Drone Menyemprot Lahan Pertanian dengan Overlay Putih-Hijau Elegan */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1920&q=80"
          className="w-full h-full object-cover scale-105 opacity-40"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-green-farmland-41465-large.mp4"
            type="video/mp4"
          />
          <source
            src="https://cdn.pixabay.com/video/2021/08/10/84574-586228759_large.mp4"
            type="video/mp4"
          />
          Browser Anda tidak mendukung pemutaran video latar belakang.
        </video>

        {/* Soft luminous white & emerald overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/65 to-white" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.14)_0%,transparent_65%)]" />
      </div>

      {/* Konten Utama Hero */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge Teknologi */}
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm font-semibold mb-8 shadow-sm">
          <Sprout className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>Teknologi Drone Pertanian Presisi Generasi Terbaru</span>
        </div>

        {/* Headline Menarik tentang Revolusi Pertanian dengan Drone */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 max-w-5xl mx-auto leading-[1.12]">
          Revolusi Pertanian Modern dengan{' '}
          <span className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Drone Penyemprot Lahan
          </span>{' '}
          Berpresisi Tinggi
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed font-normal">
          Semprot pupuk cair dan pestisida secara merata ke seluruh sudut lahan dalam hitungan menit.
          Lebih hemat biaya, nihil paparan bahan kimia bagi petani, dan dilengkapi program{' '}
          <span className="text-emerald-700 font-semibold underline decoration-emerald-500/60 underline-offset-4">
            Bayar Setelah Panen
          </span>
          .
        </p>

        {/* Tombol Besar & Menonjol: "Pesan Sekarang" (Call to Action) */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="group relative inline-flex items-center justify-center gap-3 px-9 py-5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:via-emerald-600 hover:to-teal-700 text-white font-extrabold text-lg sm:text-xl shadow-xl shadow-emerald-600/25 hover:shadow-2xl hover:shadow-emerald-600/35 transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 cursor-pointer"
          >
            <span>Pesan Sekarang</span>
            <ArrowRight className="w-6 h-6 transition-transform duration-300 group-hover:translate-x-1.5" />
          </button>

          <a
            href="#keunggulan"
            className="inline-flex items-center justify-center gap-2 px-7 py-5 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-800 font-semibold text-base sm:text-lg border border-emerald-200 shadow-sm hover:border-emerald-300 transition-all"
          >
            Lihat Keunggulan Kami
          </a>
        </div>

        {/* Highlight Indikator Kepercayaan */}
        <div className="mt-14 pt-10 border-t border-emerald-100 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-3.5 bg-white/95 backdrop-blur-md border border-emerald-100 rounded-2xl p-4 shadow-md shadow-emerald-950/5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <Timer className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="text-xl font-extrabold text-slate-900">10-15 Menit / Ha</p>
              <p className="text-xs text-slate-500">60x Lebih Cepat dari Manual</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3.5 bg-white/95 backdrop-blur-md border border-emerald-100 rounded-2xl p-4 shadow-md shadow-emerald-950/5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="text-xl font-extrabold text-slate-900">Bayar Pasca Panen</p>
              <p className="text-xs text-slate-500">Ringankan Arus Kas Petani</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3.5 bg-white/95 backdrop-blur-md border border-emerald-100 rounded-2xl p-4 shadow-md shadow-emerald-950/5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="text-xl font-extrabold text-slate-900">100% Presisi GPS</p>
              <p className="text-xs text-slate-500">Terkoneksi Titik Koordinat Lahan</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
