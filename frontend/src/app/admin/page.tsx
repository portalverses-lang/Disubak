'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import AdminSidebar, { AdminTabKey } from '@/components/admin/AdminSidebar';
import DashboardHome from '@/components/admin/DashboardHome';
import OrdersTable from '@/components/admin/OrdersTable';
import ProductManagement from '@/components/admin/ProductManagement';
import CropHealthManagement from '@/components/admin/CropHealthManagement';
import AdminManagement from '@/components/admin/AdminManagement';
import { AdminUser, OrderItem, OrderStats } from '@/types';
import { secureFetch } from '@/utils/security';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabKey>('dashboard');
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    pendingOrders: 0,
    processingOrders: 0,
    completedOrders: 0,
    totalAreaSqm: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      const authRes = await fetch('/api/auth/me', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!authRes.ok) {
        router.replace('/admin/login');
        return;
      }
      const authData = await authRes.json();
      setCurrentAdmin(authData.admin);

      const ordersRes = await fetch('/api/orders', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData.orders || []);
        if (ordersData.stats) {
          setStats(ordersData.stats);
        }
      }
    } catch {
      router.replace('/admin/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLogout = async () => {
    try {
      await secureFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
    }
  };

  if (loading || !currentAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-50/40 text-slate-600 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium">Memverifikasi sesi keamanan Admin Panel...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f6faf7] text-slate-900">
      {/* Sidebar Navigasi Admin */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentAdmin={currentAdmin}
        onLogout={handleLogout}
      />

      {/* Area Konten Utama */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <DashboardHome
            stats={stats}
            orders={orders}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersTable
            orders={orders}
            currentAdmin={currentAdmin}
            onRefresh={loadDashboardData}
          />
        )}

        {activeTab === 'status' && (
          <OrdersTable
            orders={orders}
            currentAdmin={currentAdmin}
            onRefresh={loadDashboardData}
            focusStatusMode
          />
        )}

        {activeTab === 'products' && <ProductManagement />}

        {activeTab === 'crop_health' && <CropHealthManagement />}

        {activeTab === 'accounts' && (
          <AdminManagement currentAdmin={currentAdmin} />
        )}
      </main>
    </div>
  );
}
