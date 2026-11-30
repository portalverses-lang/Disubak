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
            <DisubakLogo size="md" subtitle="Smart Drone Agriculture" />
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              Layanan sewa drone penyemprotan lahan pertanian modern dengan presisi GPS tinggi,
              ramah lingkungan, dan kemudahan pembayaran pasca panen.
            </p>
          </div>

          {/* Navigasi Cepat */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
              Navigasi Layanan
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#beranda" className="hover:text-emerald-600 transition-colors">
                  Beranda Utama
                </a>
              </li>
              <li>
                <a href="#keunggulan" className="hover:text-emerald-600 transition-colors">
                  6 Keunggulan Drone Kami
                </a>
              </li>
              <li>
                <a href="#form-pemesanan" className="hover:text-emerald-600 transition-colors">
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
              Pusat Komando Drone
            </h4>
            <div className="space-y-3 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                <span>Sentra Agroteknologi Nusantara, Jawa Barat, Indonesia</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Hotline Petani: +62 812-8800-9900 (24 Jam)</span>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Disubak Agricultural Drone Service. Hak Cipta Dilindungi.</p>
          <p>Dilengkapi Proteksi Keamanan CSRF, Sanitasi XSS, &amp; Geolocation HTTPS</p>
        </div>
      </div>
    </footer>
  );
}
