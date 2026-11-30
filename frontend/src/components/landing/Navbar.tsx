'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ShieldCheck, Sparkles } from 'lucide-react';
import DisubakLogo from '@/components/brand/DisubakLogo';

interface NavbarProps {
  onOpenBookingModal: () => void;
}

export default function Navbar({ onOpenBookingModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-emerald-100 py-3 shadow-sm shadow-emerald-950/5'
          : 'bg-white/80 backdrop-blur-md border-b border-emerald-100/60 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="group focus:outline-none">
          <DisubakLogo size="md" subtitle="Smart Drone Agriculture" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
          <a href="#beranda" className="hover:text-emerald-600 transition-colors">
            Beranda
          </a>
          <a href="#keunggulan" className="hover:text-emerald-600 transition-colors">
            Keunggulan Layanan
          </a>
          <a href="#form-pemesanan" className="hover:text-emerald-600 transition-colors">
            Formulir Pesanan
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-emerald-600 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Admin Panel
          </Link>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/25 hover:shadow-lg hover:shadow-emerald-600/30 transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Pesan Sekarang
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-b border-emerald-100 px-4 pt-4 pb-6 space-y-3 shadow-lg">
          <a
            href="#beranda"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 hover:text-emerald-600 font-semibold"
          >
            Beranda
          </a>
          <a
            href="#keunggulan"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 hover:text-emerald-600 font-semibold"
          >
            Keunggulan Layanan
          </a>
          <a
            href="#form-pemesanan"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 hover:text-emerald-600 font-semibold"
          >
            Formulir Pesanan
          </a>
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 py-2 text-slate-700 hover:text-emerald-600 font-semibold"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Portal Admin
          </Link>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenBookingModal();
            }}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-center shadow-md shadow-emerald-600/20"
          >
            Pesan Sekarang
          </button>
        </div>
      )}
    </header>
  );
}
