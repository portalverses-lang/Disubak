'use client';

import React from 'react';
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  Loader,
  Sprout,
  ArrowUpRight,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import { OrderItem, OrderStats } from '@/types';
import { buildGoogleMapsPinUrl, buildWhatsAppUrl } from '@/utils/security';
import { AdminTabKey } from './AdminSidebar';

interface DashboardHomeProps {
  stats: OrderStats;
  orders: OrderItem[];
  onNavigateTab: (tab: AdminTabKey) => void;
}

export default function DashboardHome({ stats, orders, onNavigateTab }: DashboardHomeProps) {
  const totalHectares = (Number(stats.totalAreaSqm || 0) / 10000).toFixed(2);
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header Beranda */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Beranda Ringkasan Operasional
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Statistik pemesanan penyemprotan drone lahan pertanian Disubak secara real-time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('orders')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-colors self-start cursor-pointer"
        >
          <span>Kelola Semua Pesanan</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Grid Kartu Statistik Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Total Pesanan */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Pesanan
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{stats.totalOrders}</p>
          <p className="text-xs text-slate-500 mt-1">Seluruh pesanan masuk dari Landing Page</p>
        </div>

        {/* 2. Pesanan Selesai */}
        <div className="rounded-2xl bg-white border border-emerald-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Pesanan Selesai
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-emerald-600">{stats.completedOrders}</p>
          <p className="text-xs text-slate-500 mt-1">Penyemprotan lahan telah dituntaskan</p>
        </div>

        {/* 3. Sedang Diproses */}
        <div className="rounded-2xl bg-white border border-sky-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Sedang Diproses
            </span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center">
              <Loader className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-sky-600">{stats.processingOrders}</p>
          <p className="text-xs text-slate-500 mt-1">Tim drone sedang bertugas di lapangan</p>
        </div>

        {/* 4. Menunggu Konfirmasi */}
        <div className="rounded-2xl bg-white border border-amber-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Menunggu Jadwal
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-amber-600">{stats.pendingOrders}</p>
          <p className="text-xs text-slate-500 mt-1">Perlu segera dihubungi via WhatsApp</p>
        </div>
      </div>

      {/* Banner Total Luas Lahan Terdata */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md shadow-emerald-600/15 text-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-white shrink-0">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Total Akumulasi Luas Lahan Pemesanan
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100">
              Dikonversi otomatis dari satuan Meter Persegi, Are, Hektar, Ru, dan Tumbak.
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {totalHectares} Hektar
          </span>
          <span className="block text-xs text-emerald-100">
            ({Number(stats.totalAreaSqm || 0).toLocaleString('id-ID')} m²)
          </span>
        </div>
      </div>

      {/* Ringkasan 5 Pesanan Terbaru */}
      <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Pesanan Masuk Terbaru</h3>
            <p className="text-xs text-slate-500">5 permintaan penyemprotan terakhir</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-600 cursor-pointer"
          >
            Lihat Tabel Lengkap &rarr;
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-50/60 text-slate-600 text-xs uppercase tracking-wider border-b border-emerald-100">
                <th className="py-3.5 px-5">Kode</th>
                <th className="py-3.5 px-5">Pelanggan</th>
                <th className="py-3.5 px-5">WhatsApp</th>
                <th className="py-3.5 px-5">Luas Lahan</th>
                <th className="py-3.5 px-5">Titik GPS</th>
                <th className="py-3.5 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-emerald-50/30 transition-colors">
                  <td className="py-4 px-5 font-mono text-xs font-bold text-emerald-700 whitespace-nowrap">
                    {order.orderCode}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-slate-900">{order.fullName}</p>
                    <p className="text-xs text-slate-500 truncate max-w-xs">{order.address}</p>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <a
                      href={buildWhatsAppUrl(order.whatsappNumber, order.fullName, order.orderCode)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{order.whatsappNumber}</span>
                    </a>
                  </td>
                  <td className="py-4 px-5">
                    <span className="font-semibold text-slate-900">
                      {order.landArea} {order.landUnit}
                    </span>
                    <span className="block text-xs text-slate-500">
                      ({Number(order.landAreaSqm).toLocaleString('id-ID')} m²)
                    </span>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <a
                      href={buildGoogleMapsPinUrl(order.latitude, order.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-mono transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>
                        {Number(order.latitude).toFixed(5)}, {Number(order.longitude).toFixed(5)}
                      </span>
                    </a>
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                        order.status === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : order.status === 'Diproses'
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Belum ada pesanan penyemprotan yang masuk.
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
