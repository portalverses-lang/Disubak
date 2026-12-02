'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import BookingModal from '@/components/landing/BookingModal';
import {
  Sparkles,
  ArrowRight,
  Search,
  Package,
  MessageSquare,
  CheckCircle2,
  MapPin,
  Timer,
  Wheat,
  Sprout,
  Loader2,
  X,
} from 'lucide-react';
import { ProductCategory, ProductItem } from '@/types';
import { buildProductWhatsAppUrl, formatRupiah } from '@/utils/security';

const CATEGORIES: ('Semua' | ProductCategory)[] = [
  'Semua',
  'Pupuk',
  'Pestisida & Nutrisi',
  'Benih Unggul',
  'Alat Pertanian',
  'Lainnya',
];

export default function ProductsPage() {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const res = await fetch('/api/products', { cache: 'no-store' });
        const data = await res.json();
        if (active && res.ok && data.success) {
          setProducts(data.products || []);
        }
      } catch {
        // fallback empty list
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = products.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Semua' || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar onOpenBookingModal={() => setIsBookingModalOpen(true)} />

      <main className="flex-1 pt-28 pb-20">
        {/* Header Halaman Produk */}
        <section className="relative bg-gradient-to-b from-emerald-50/80 via-emerald-50/30 to-white pb-12 pt-6 border-b border-emerald-100/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-4">
              <Sprout className="w-3.5 h-3.5 text-emerald-600" />
              DiSubak (Digital Subak) &bull; Smart Agriculture
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Produk &amp; Layanan{' '}
              <span className="text-emerald-600">Pertanian Modern</span>
            </h1>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              Layanan penyemprotan drone presisi tinggi serta rangkaian pupuk, nutrisi tanaman,
              pestisida ramah lingkungan, dan sarana tani unggulan untuk meningkatkan hasil panen
              Anda.
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-14">
          {/* PRODUK / LAYANAN PERMANEN: JASA PENYEMPROTAN DRONE */}
          <section aria-labelledby="layanan-drone-permanen">
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Layanan Utama DiSubak
              </span>
            </div>

            <div className="rounded-3xl bg-white border-2 border-emerald-200 shadow-xl shadow-emerald-950/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Visual Layanan Drone */}
              <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-emerald-950">
                <img
                  src="/videos/hero-disubak-poster.jpg"
                  alt="Jasa Penyemprotan Drone Lahan Pertanian Disubak"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/75 via-emerald-950/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-emerald-800 text-xs font-bold shadow-sm">
                    Sawah Padi
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/95 text-emerald-800 text-xs font-bold shadow-sm">
                    Kebun Kopi
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/95 text-emerald-800 text-xs font-bold shadow-sm">
                    Kebun Jeruk &amp; Hortikultura
                  </span>
                </div>
              </div>

              {/* Detail & CTA Layanan Drone */}
              <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                      Jasa Penyemprotan Presisi
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Tersedia Setiap Hari
                    </span>
                  </div>

                  <h2
                    id="layanan-drone-permanen"
                    className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight"
                  >
                    Jasa Penyemprotan Lahan Pertanian dengan Drone
                  </h2>

                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    Pintu masuk layanan riil DiSubak untuk penyemprotan pupuk cair dan pestisida
                    secara merata pada sawah, kebun kopi, maupun kebun jeruk menggunakan drone
                    pertanian presisi. Lebih cepat, hemat cairan hingga 90%, aman bagi petani, serta
                    tersedia fasilitas <strong>Yarnen (Bayar Setelah Panen) khusus B2B melalui Manajemen Subak</strong>.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <Timer className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-800">10–15 Menit / Ha</span>
                    </div>
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-800">Titik GPS Presisi</span>
                    </div>
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <Wheat className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-800">Yarnen B2B Subak</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-slate-500 block">Sistem Pemesanan</span>
                    <span className="text-base font-extrabold text-emerald-700">
                      Jadwal Cepat &amp; Kunci Koordinat GPS
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsBookingModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-emerald-600/25 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Pesan Sekarang</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* KATALOG PRODUK PERTANIAN LAINNYA (PUPUK, PESTISIDA, BENIH, ALAT TANI) */}
          <section aria-labelledby="katalog-produk-pertanian" className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2
                  id="katalog-produk-pertanian"
                  className="text-2xl sm:text-3xl font-extrabold text-slate-900"
                >
                  Katalog Produk Pertanian
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Pupuk, nutrisi tanaman, pestisida ramah lingkungan, dan sarana tani pilihan
                  Disubak.
                </p>
              </div>

              {/* Pencarian Produk */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari pupuk, pestisida, benih..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {/* Filter Kategori */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                        : 'bg-emerald-50/70 text-emerald-800 border border-emerald-100 hover:bg-emerald-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Grid Produk */}
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-3">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
                <span className="text-sm font-medium">Memuat katalog produk pertanian...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-3xl bg-emerald-50/40 border border-emerald-100 p-12 text-center">
                <Package className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900">
                  Belum ada produk di kategori ini
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Coba pilih kategori lain atau hapus kata kunci pencarian Anda.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProducts.map((product) => {
                  const isOutOfStock = product.stockStatus === 'Habis';
                  return (
                    <article
                      key={product.id}
                      className="group rounded-3xl bg-white border border-emerald-100 hover:border-emerald-300 shadow-sm hover:shadow-xl hover:shadow-emerald-600/10 transition-all duration-300 flex flex-col overflow-hidden"
                    >
                      {/* Foto Produk */}
                      <div className="relative h-52 bg-emerald-50/70 overflow-hidden">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-emerald-400">
                            <Package className="w-14 h-14" />
                          </div>
                        )}

                        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                          <span className="px-3 py-1 rounded-full bg-white/95 text-emerald-800 text-xs font-bold shadow-sm">
                            {product.category}
                          </span>
                        </div>

                        <div className="absolute top-3 right-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                              product.stockStatus === 'Tersedia'
                                ? 'bg-emerald-600 text-white'
                                : product.stockStatus === 'Stok Terbatas'
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-600 text-white'
                            }`}
                          >
                            {product.stockStatus}
                          </span>
                        </div>
                      </div>

                      {/* Konten Kartu */}
                      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                        <div className="space-y-2.5">
                          <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                            {product.name}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {product.description}
                          </p>
                          <button
                            type="button"
                            onClick={() => setDetailProduct(product)}
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-600 underline underline-offset-2 cursor-pointer"
                          >
                            Lihat Detail Produk
                          </button>
                        </div>

                        <div className="pt-4 border-t border-emerald-100 space-y-4">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xl font-extrabold text-emerald-700">
                              {formatRupiah(product.price)}
                            </span>
                            <span className="text-xs font-medium text-slate-500">
                              / {product.unit}
                            </span>
                          </div>

                          {isOutOfStock ? (
                            <button
                              type="button"
                              disabled
                              className="w-full py-3 px-4 rounded-xl bg-slate-100 text-slate-400 font-bold text-sm cursor-not-allowed"
                            >
                              Stok Sedang Habis
                            </button>
                          ) : (
                            <a
                              href={buildProductWhatsAppUrl(
                                product.name,
                                product.price,
                                product.unit,
                                product.whatsappNumber
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>Pesan via WhatsApp</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Modal Detail Produk */}
      {detailProduct && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailProduct(null);
          }}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-3xl bg-white border border-emerald-200 overflow-hidden shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="relative h-60 bg-emerald-50">
              {detailProduct.imageUrl ? (
                <img
                  src={detailProduct.imageUrl}
                  alt={detailProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-emerald-400">
                  <Package className="w-16 h-16" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Tutup Detail"
                className="absolute top-4 right-4 p-2 rounded-xl bg-white/90 hover:bg-white text-slate-700 shadow-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                  {detailProduct.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                  {detailProduct.stockStatus}
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-slate-900">{detailProduct.name}</h3>

              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-emerald-700">
                  {formatRupiah(detailProduct.price)}
                </span>
                <span className="text-sm text-slate-500">/ {detailProduct.unit}</span>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {detailProduct.description}
              </p>

              <div className="pt-4 border-t border-emerald-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDetailProduct(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  Tutup
                </button>
                {detailProduct.stockStatus !== 'Habis' && (
                  <a
                    href={buildProductWhatsAppUrl(
                      detailProduct.name,
                      detailProduct.price,
                      detailProduct.unit,
                      detailProduct.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Pesan via WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Formulir Pesan Sekarang (Jasa Penyemprotan Drone) */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
      />

      <Footer />
    </div>
  );
}
