'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  ClipboardList,
  CheckSquare,
  Package,
  Map,
  Users,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { AdminUser } from '@/types';
import DisubakLogo from '@/components/brand/DisubakLogo';

export type AdminTabKey =
  | 'dashboard'
  | 'orders'
  | 'status'
  | 'products'
  | 'crop_health'
  | 'accounts';

interface AdminSidebarProps {
  activeTab: AdminTabKey;
  onSelectTab: (tab: AdminTabKey) => void;
  currentAdmin: AdminUser;
  onLogout: () => void;
}

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  currentAdmin,
  onLogout,
}: AdminSidebarProps) {
  const navItems: { key: AdminTabKey; label: string; icon: React.ElementType; badge?: string }[] = [
    {
      key: 'dashboard',
      label: 'Beranda (Dashboard)',
      icon: LayoutDashboard,
    },
    {
      key: 'orders',
      label: 'Request Order',
      icon: ClipboardList,
    },
    {
      key: 'status',
      label: 'Status Pesanan',
      icon: CheckSquare,
    },
    {
      key: 'products',
      label: 'Produk Pertanian',
      icon: Package,
    },
    {
      key: 'crop_health',
      label: 'Peta Kesehatan',
      icon: Map,
    },
    {
      key: 'accounts',
      label: 'Pengaturan Akun',
      icon: Users,
    },
  ];

  return (
    <aside className="w-full lg:w-72 bg-white border-b lg:border-b-0 lg:border-r border-emerald-100 flex flex-col justify-between shrink-0 shadow-sm">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-emerald-100 flex items-center justify-between">
          <DisubakLogo size="sm" subtitle="Admin Control Center" />
        </div>

        {/* Profil Admin Aktif */}
        <div className="px-6 py-4 bg-emerald-50/50 border-b border-emerald-100">
          <p className="text-xs text-slate-500">Login sebagai:</p>
          <p className="text-sm font-bold text-slate-900 truncate">{currentAdmin.fullName}</p>
          <div className="flex items-center justify-between gap-2 mt-1.5">
            <span className="text-xs text-slate-500 truncate">{currentAdmin.email}</span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0 ${
                currentAdmin.role === 'super_admin'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-sky-100 text-sky-800 border border-sky-200'
              }`}
            >
              {currentAdmin.role === 'super_admin' ? 'Admin Utama' : 'Operasional'}
            </span>
          </div>
        </div>

        {/* Menu Navigasi Sidebar */}
        <nav className="p-4 grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 lg:px-4 lg:py-3.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isActive ? 'text-white' : 'text-emerald-600'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Sidebar: Lihat Landing Page & Logout */}
      <div className="p-4 border-t border-emerald-100 space-y-2">
        <Link
          href="/"
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-800 border border-emerald-200/70 text-xs font-semibold transition-colors"
        >
          <span>Lihat Landing Page</span>
          <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-sm font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar (Logout)</span>
        </button>
      </div>
    </aside>
  );
}
