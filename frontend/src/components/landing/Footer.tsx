'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, MapPin, Phone } from 'lucide-react';
import DisubakLogo from '@/components/brand/DisubakLogo';

export default function Footer() {
  return (
    <footer className="bg-emerald-50/40 border-t border-emerald-100 text-slate-600 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-emerald-100">
          {/* Brand */}
          <div className="space-y-4">
            <DisubakLogo size="md" subtitle="Digital Subak • Smart Agriculture" />
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              <strong>DiSubak (Digital Subak)</strong> adalah ekosistem pertanian modern dari
              budidaya hingga pasca panen: jasa drone sprayer presisi, produk pertanian, peta
              kesehatan tanaman Bali real-time, serta kemitraan Yarnen B2B melalui Manajemen Subak.
            </p>
          </div>

          {/* Navigasi Cepat */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
              Navigasi Layanan
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-emerald-600 transition-colors">
                  Beranda Utama
                </Link>
              </li>
              <li>
                <Link href="/produk" className="hover:text-emerald-600 transition-colors font-medium">
                  Katalog Produk &amp; Jasa Drone
                </Link>
              </li>
              <li>
                <Link
                  href="/peta-kesehatan"
                  className="hover:text-emerald-600 transition-colors font-medium"
                >
                  Peta Kesehatan Tanaman Bali
                </Link>
              </li>
              <li>
                <a href="/#keunggulan" className="hover:text-emerald-600 transition-colors">
                  Ekosistem &amp; Keunggulan DiSubak
                </a>
              </li>
              <li>
                <a href="/#form-pemesanan" className="hover:text-emerald-600 transition-colors">
                  Formulir Pemesanan Online
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-600 font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Login Pengelola (Admin Panel)
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak Operasional */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
              Pusat Layanan DiSubak
            </h4>
            <div className="space-y-3 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                <span>Sentra Agroteknologi Nusantara, Bali &amp; Jawa, Indonesia</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Hotline Petani &amp; Subak: +62 812-8800-9900 (24 Jam)</span>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="text-center sm:text-left space-y-1">
            <p>
              &copy; {new Date().getFullYear()} <strong>DiSubak</strong> (Digital Subak). Hak Cipta
              Dilindungi.
            </p>
            <p className="text-emerald-700 font-semibold">
              Powered by <span className="font-extrabold tracking-wide">UNIAGROS</span> (Universal
              Agro Solutions)
            </p>
          </div>
          <p>Dilengkapi Proteksi Keamanan CSRF, Sanitasi XSS, &amp; Geolocation HTTPS</p>
        </div>
      </div>
    </footer>
  );
}
