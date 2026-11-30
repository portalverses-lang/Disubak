'use client';

import React, { useState } from 'react';
import {
  Search,
  MessageSquare,
  MapPin,
  ExternalLink,
  Filter,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Loader2,
} from 'lucide-react';
import { AdminUser, OrderItem, OrderStatus } from '@/types';
import { buildGoogleMapsPinUrl, buildWhatsAppUrl, secureFetch } from '@/utils/security';

interface OrdersTableProps {
  orders: OrderItem[];
  currentAdmin: AdminUser;
  onRefresh: () => Promise<void>;
  focusStatusMode?: boolean;
}

const STATUS_OPTIONS: OrderStatus[] = ['Menunggu', 'Diproses', 'Selesai'];

export default function OrdersTable({
  orders,
  currentAdmin,
  onRefresh,
  focusStatusMode = false,
}: OrdersTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isSuperAdmin = currentAdmin.role === 'super_admin';

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      setUpdatingId(orderId);
      setToastMessage(null);
      const res = await secureFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal mengubah status pesanan.');
      }
      setToastMessage(`Status pesanan berhasil diubah menjadi "${newStatus}".`);
      await onRefresh();
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui status.';
      alert(msg);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (order: OrderItem) => {
    if (!isSuperAdmin) return;
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus pesanan ${order.orderCode} atas nama "${order.fullName}"? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(order.id);
      setToastMessage(null);
      const res = await secureFetch(`/api/orders/${order.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menghapus pesanan.');
      }
      setToastMessage(data.message || `Pesanan ${order.orderCode} berhasil dihapus.`);
      await onRefresh();
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus pesanan.';
      alert(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredOrders = orders.filter((item) => {
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.fullName.toLowerCase().includes(q) ||
      item.orderCode.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.whatsappNumber.includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {focusStatusMode ? 'Manajemen Status Pesanan' : 'Daftar Request Order Penyemprotan'}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Klik Nomor WhatsApp untuk langsung chat pelanggan via API{' '}
            <code className="text-emerald-700 font-semibold">wa.me</code>, atau klik Titik Koordinat
            untuk membuka pin Google Maps.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-semibold shadow-sm transition-colors self-start cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-emerald-600" />
          <span>Muat Ulang Data</span>
        </button>
      </div>

      {/* Notifikasi Toast Sukses Update Status */}
      {toastMessage && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Bar Pencarian & Filter Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama petani, kode pesanan, nomor WA, atau alamat lahan..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="relative flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter Status Pesanan"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">Semua Status ({orders.length})</option>
            <option value="Menunggu">
              Menunggu ({orders.filter((o) => o.status === 'Menunggu').length})
            </option>
            <option value="Diproses">
              Diproses ({orders.filter((o) => o.status === 'Diproses').length})
            </option>
            <option value="Selesai">
              Selesai ({orders.filter((o) => o.status === 'Selesai').length})
            </option>
          </select>
        </div>
      </div>

      {/* Tabel Request Order */}
      <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-50/60 text-slate-600 text-xs uppercase tracking-wider border-b border-emerald-100">
                <th className="py-4 px-5">Kode &amp; Waktu</th>
                <th className="py-4 px-5">Nama &amp; Alamat Lengkap</th>
                <th className="py-4 px-5">Nomor WhatsApp (Chat API)</th>
                <th className="py-4 px-5">Luas Lahan</th>
                <th className="py-4 px-5">Titik Koordinat (Google Maps)</th>
                <th className="py-4 px-5">Status Pesanan</th>
                {isSuperAdmin && <th className="py-4 px-5 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-emerald-50/30 transition-colors">
                  {/* Kode & Tanggal */}
                  <td className="py-4 px-5 align-top whitespace-nowrap">
                    <span className="font-mono text-xs font-extrabold text-emerald-700 block">
                      {order.orderCode}
                    </span>
                    <span className="text-xs text-slate-500 mt-1 block">
                      {new Date(order.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </td>

                  {/* Nama & Alamat */}
                  <td className="py-4 px-5 align-top max-w-xs">
                    <p className="font-bold text-slate-900">{order.fullName}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{order.address}</p>
                  </td>

                  {/* Nomor WhatsApp -> wa.me/nomor */}
                  <td className="py-4 px-5 align-top whitespace-nowrap">
                    <a
                      href={buildWhatsAppUrl(order.whatsappNumber, order.fullName, order.orderCode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Klik untuk membuka chat WhatsApp"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-all shadow-sm"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{order.whatsappNumber}</span>
                      <ExternalLink className="w-3 h-3 opacity-75" />
                    </a>
                  </td>

                  {/* Luas Lahan & Konversi */}
                  <td className="py-4 px-5 align-top">
                    <span className="font-bold text-slate-900 block">
                      {order.landArea} {order.landUnit}
                    </span>
                    <span className="text-xs text-slate-500">
                      ≈ {Number(order.landAreaSqm).toLocaleString('id-ID')} m²
                    </span>
                  </td>

                  {/* Titik Koordinat -> Tab Baru Google Maps Pin */}
                  <td className="py-4 px-5 align-top whitespace-nowrap">
                    <a
                      href={buildGoogleMapsPinUrl(order.latitude, order.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Klik untuk membuka lokasi lahan di Google Maps"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-mono font-semibold transition-all shadow-sm"
                    >
                      <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>
                        {Number(order.latitude).toFixed(6)}, {Number(order.longitude).toFixed(6)}
                      </span>
                      <ExternalLink className="w-3 h-3 opacity-75" />
                    </a>
                  </td>

                  {/* Dropdown Status Pesanan ("Menunggu", "Diproses", "Selesai") */}
                  <td className="py-4 px-5 align-top">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value as OrderStatus)
                      }
                      aria-label={`Ubah status pesanan ${order.orderCode}`}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer transition-colors ${
                        order.status === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : order.status === 'Diproses'
                          ? 'bg-sky-50 text-sky-800 border-sky-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st} className="bg-white text-slate-900">
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Tombol Hapus Khusus Super Admin */}
                  {isSuperAdmin && (
                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={deletingId === order.id}
                        onClick={() => handleDeleteOrder(order)}
                        title="Hapus pesanan ini (Khusus Admin Utama)"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {deletingId === order.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>Hapus</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={isSuperAdmin ? 7 : 6} className="py-12 text-center text-slate-500">
                    Tidak ada data pesanan yang sesuai dengan pencarian/filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
