'use client';

import React, { useState } from 'react';
import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesGrid from '@/components/landing/FeaturesGrid';
import BookingForm from '@/components/landing/BookingForm';
import BookingModal from '@/components/landing/BookingModal';
import Footer from '@/components/landing/Footer';
import { Lock, MapPin, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Navigasi Utama */}
      <Navbar onOpenBookingModal={() => setIsBookingModalOpen(true)} />

      {/* Bagian 1: Hero Section dengan Background Video Drone Menyemprot Lahan */}
      <main className="flex-1">
        <HeroSection onOpenBookingModal={() => setIsBookingModalOpen(true)} />

        {/* Bagian 2: Keunggulan Layanan Kami (Grid Layout 6 Poin) */}
        <FeaturesGrid />

        {/* Bagian 3: Seksi Formulir "Pesan Sekarang" */}
        <section
          id="form-pemesanan"
          className="relative py-24 bg-gradient-to-b from-emerald-50/50 via-emerald-50/30 to-white border-t border-emerald-100"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Kolom Kiri: Panduan Singkat Pemesanan */}
              <div className="lg:col-span-5 space-y-6">
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-widest">
                  Pemesanan Cepat &amp; Mudah
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                  Jadwalkan Penyemprotan Drone untuk Lahan Anda{' '}
                  <span className="text-emerald-600">Hari Ini</span>
                </h2>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  Cukup isi data diri, satuan luas lahan (Meter Persegi, Are, Hektar, Ru, atau
                  Tumbak), lalu tekan tombol{' '}
                  <strong className="text-emerald-700">&ldquo;Dapatkan Lokasi Saya&rdquo;</strong>{' '}
                  agar tim pilot drone DiSubak mengetahui titik koordinat GPS presisi sawah/kebun Anda.
                  Untuk pengajuan fasilitas <strong>Yarnen (Bayar Pasca Panen)</strong>, koordinasi
                  dilakukan secara <strong>B2B melalui Manajemen Subak</strong>.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-emerald-100 shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Otomatisasi Titik Koordinat GPS
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Terintegrasi langsung dengan Geolocation API perangkat Anda dan Google Maps.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-emerald-100 shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Konfirmasi Langsung via WhatsApp
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Admin operasional kami akan langsung menghubungi nomor WhatsApp Anda untuk
                        konfirmasi jadwal terbang.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-emerald-100 shadow-sm">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Keamanan Data &amp; Privasi Terjamin
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Formulir dilindungi enkripsi HTTPS, sanitasi input anti-XSS, dan token CSRF.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: Komponen Modular BookingForm */}
              <div className="lg:col-span-7">
                <BookingForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modal Popup "Pesan Sekarang" saat tombol CTA Hero/Navbar diklik */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}
