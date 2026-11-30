'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Package,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  Upload,
  Search,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { ProductCategory, ProductItem, ProductStockStatus } from '@/types';
import { formatRupiah, sanitizeClientText, secureFetch } from '@/utils/security';

const CATEGORY_OPTIONS: ProductCategory[] = [
  'Pupuk',
  'Pestisida & Nutrisi',
  'Benih Unggul',
  'Alat Pertanian',
  'Lainnya',
];

const STOCK_OPTIONS: ProductStockStatus[] = ['Tersedia', 'Stok Terbatas', 'Habis'];

/**
 * Mengompres & mengubah ukuran foto produk di sisi klien (maks 800x600 JPEG)
 * agar ringan, cepat dimuat, dan selalu tampil konsisten tanpa broken path.
 */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const maxW = 800;
        const maxH = 600;
        let { width, height } = img;
        const ratio = Math.min(maxW / width, maxH / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung kompresi gambar.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProductManagement() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // State Modal Tambah / Edit Produk
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Pupuk');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('Sak (50 Kg)');
  const [stockStatus, setStockStatus] = useState<ProductStockStatus>('Tersedia');
  const [whatsappNumber, setWhatsappNumber] = useState('6281288009900');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/products?all=true', {
        credentials: 'include',
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProducts(data.products || []);
      } else {
        setError(data.message || 'Gagal memuat daftar produk.');
      }
    } catch {
      setError('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Pupuk');
    setPrice('');
    setUnit('Botol (1 Liter)');
    setStockStatus('Tersedia');
    setWhatsappNumber('6281288009900');
    setDescription('');
    setImageUrl('');
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (prd: ProductItem) => {
    setEditingProduct(prd);
    setName(prd.name);
    setCategory(prd.category);
    setPrice(String(prd.price));
    setUnit(prd.unit);
    setStockStatus(prd.stockStatus);
    setWhatsappNumber(prd.whatsappNumber || '6281288009900');
    setDescription(prd.description);
    setImageUrl(prd.imageUrl || '');
    setIsActive(prd.isActive);
    setError(null);
    setModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Mohon pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file gambar maksimal 10 MB.');
      return;
    }
    try {
      setError(null);
      setUploadingPhoto(true);
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto produk.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanName = sanitizeClientText(name);
    const cleanDesc = sanitizeClientText(description);
    const cleanUnit = sanitizeClientText(unit) || 'Unit';
    const numericPrice = Number(price);

    if (cleanName.length < 2) {
      setError('Nama produk minimal 2 karakter.');
      return;
    }
    if (cleanDesc.length < 10) {
      setError('Deskripsi produk minimal 10 karakter.');
      return;
    }
    if (price === '' || isNaN(numericPrice) || numericPrice < 0) {
      setError('Harga produk harus berupa angka valid (minimal 0).');
      return;
    }

    try {
      setSubmitting(true);
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await secureFetch(url, {
        method,
        body: JSON.stringify({
          name: cleanName,
          category,
          price: numericPrice,
          unit: cleanUnit,
          stockStatus,
          whatsappNumber,
          description: cleanDesc,
          imageUrl: imageUrl.trim(),
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menyimpan produk.');
      }

      setSuccessMsg(data.message);
      setModalOpen(false);
      await fetchProducts();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (prd: ProductItem) => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus produk "${prd.name}" dari katalog?`
    );
    if (!confirmed) return;

    try {
      setError(null);
      setSuccessMsg(null);
      const res = await secureFetch(`/api/products/${prd.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menghapus produk.');
      }
      setSuccessMsg(data.message);
      await fetchProducts();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus produk.');
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Manajemen Produk Pertanian
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Tambah, ubah, atau hapus produk pertanian (pupuk, pestisida, benih, alat tani) yang
            tampil di halaman{' '}
            <Link
              href="/produk"
              target="_blank"
              className="text-emerald-700 hover:text-emerald-600 font-semibold inline-flex items-center gap-1"
            >
              /produk <ExternalLink className="w-3 h-3" />
            </Link>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk Baru</span>
        </button>
      </div>

      {/* Banner Info Layanan Permanen */}
      <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <strong>Layanan Permanen Aktif:</strong> Kartu{' '}
          <strong>Jasa Penyemprotan Lahan dengan Drone</strong> ditampilkan permanen di bagian atas
          halaman <code>/produk</code> dan langsung mengarah ke <em>Formulir Pesan Sekarang</em>.
          Produk yang Anda tambahkan di bawah ini akan tampil di katalog produk pertanian.
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && !modalOpen && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bar Pencarian */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk, kategori (Pupuk, Pestisida, Benih), atau deskripsi..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {/* Tabel Daftar Produk */}
      <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-50/60 text-slate-600 text-xs uppercase tracking-wider border-b border-emerald-100">
                <th className="py-4 px-5">Produk</th>
                <th className="py-4 px-5">Kategori</th>
                <th className="py-4 px-5">Harga &amp; Satuan</th>
                <th className="py-4 px-5">Stok</th>
                <th className="py-4 px-5">Status Tampil</th>
                <th className="py-4 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Memuat katalog produk...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Belum ada produk yang sesuai. Klik &ldquo;Tambah Produk Baru&rdquo; untuk mulai
                    menambahkan katalog.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prd) => (
                  <tr key={prd.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5 max-w-md">
                        <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-100 overflow-hidden shrink-0 flex items-center justify-center">
                          {prd.imageUrl ? (
                            <img
                              src={prd.imageUrl}
                              alt={prd.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-6 h-6 text-emerald-500" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{prd.name}</p>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {prd.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className="inline-flex px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                        {prd.category}
                      </span>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className="font-extrabold text-emerald-700 block">
                        {formatRupiah(prd.price)}
                      </span>
                      <span className="text-xs text-slate-500">/ {prd.unit}</span>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                          prd.stockStatus === 'Tersedia'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : prd.stockStatus === 'Stok Terbatas'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {prd.stockStatus}
                      </span>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                          prd.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {prd.isActive ? 'Ditampilkan' : 'Disembunyikan'}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(prd)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prd)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white border border-emerald-200 p-6 sm:p-8 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-emerald-100">
              <h3 className="text-xl font-extrabold text-slate-900">
                {editingProduct ? 'Edit Produk Pertanian' : 'Tambah Produk Pertanian Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              {/* Upload Foto / URL Foto */}
              <div className="rounded-2xl bg-emerald-50/50 border border-emerald-100 p-4 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Foto Produk
                </label>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-28 h-24 rounded-xl bg-white border border-emerald-200 overflow-hidden flex items-center justify-center shrink-0">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Preview Foto Produk"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-emerald-300" />
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        id="product-photo-upload"
                      />
                      <label
                        htmlFor="product-photo-upload"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors shadow-sm"
                      >
                        {uploadingPhoto ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span>{uploadingPhoto ? 'Memproses Foto...' : 'Upload Foto dari Perangkat'}</span>
                      </label>

                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="px-3 py-2 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-semibold cursor-pointer"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={imageUrl.startsWith('data:') ? '' : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Atau tempel URL foto (https://...)"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nama Produk <span className="text-emerald-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Pupuk Organik Cair Subak Pro"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Harga (Rp) <span className="text-emerald-600">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="85000"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Satuan Kemasan
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Sak (50 Kg) / Botol (1 L)"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Ketersediaan Stok
                  </label>
                  <select
                    value={stockStatus}
                    onChange={(e) => setStockStatus(e.target.value as ProductStockStatus)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    {STOCK_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Deskripsi Produk <span className="text-emerald-600">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan manfaat, komposisi, dosis pemakaian, dan keunggulan produk ini bagi petani..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nomor WhatsApp Pemesanan
                  </label>
                  <input
                    type="text"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="6281288009900"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Visibilitas Katalog
                  </label>
                  <select
                    value={isActive ? 'true' : 'false'}
                    onChange={(e) => setIsActive(e.target.value === 'true')}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="true">Ditampilkan di Halaman Produk</option>
                    <option value="false">Disembunyikan (Draft)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-emerald-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingPhoto}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingProduct ? 'Simpan Perubahan' : 'Simpan Produk'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
