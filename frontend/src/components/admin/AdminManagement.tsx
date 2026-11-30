'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Edit3,
  Trash2,
  Shield,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
} from 'lucide-react';
import { AdminRole, AdminUser } from '@/types';
import { sanitizeClientText, secureFetch } from '@/utils/security';

interface AdminManagementProps {
  currentAdmin: AdminUser;
}

export default function AdminManagement({ currentAdmin }: AdminManagementProps) {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // State Modal Tambah / Edit Admin
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('operational_admin');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const isSuperAdmin = currentAdmin.role === 'super_admin';

  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admins', { credentials: 'include', cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdmins(data.admins);
      } else {
        setError(data.message || 'Gagal memuat daftar akun admin.');
      }
    } catch {
      setError('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const openCreateModal = () => {
    setEditingAdmin(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('operational_admin');
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (adm: AdminUser) => {
    setEditingAdmin(adm);
    setFullName(adm.fullName);
    setEmail(adm.email);
    setPassword('');
    setRole(adm.role);
    setIsActive(adm.isActive);
    setError(null);
    setModalOpen(true);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanName = sanitizeClientText(fullName);
    const cleanEmail = sanitizeClientText(email).toLowerCase();

    if (cleanName.length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!editingAdmin && password.length < 8) {
      setError('Password admin baru minimal 8 karakter.');
      return;
    }

    try {
      setSubmitting(true);
      const url = editingAdmin ? `/api/admins/${editingAdmin.id}` : '/api/admins';
      const method = editingAdmin ? 'PUT' : 'POST';

      const res = await secureFetch(url, {
        method,
        body: JSON.stringify({
          fullName: cleanName,
          email: cleanEmail,
          password: password || undefined,
          role,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menyimpan data admin.');
      }

      setSuccessMsg(data.message);
      setModalOpen(false);
      await fetchAdmins();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAdmin = async (adm: AdminUser) => {
    if (adm.id === currentAdmin.id) {
      alert('Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.');
      return;
    }

    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus akses admin "${adm.fullName}" (${adm.email})?`
    );
    if (!confirmed) return;

    try {
      setError(null);
      setSuccessMsg(null);
      const res = await secureFetch(`/api/admins/${adm.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menghapus akun admin.');
      }
      setSuccessMsg(`Akun admin "${adm.fullName}" berhasil dihapus.`);
      await fetchAdmins();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghapus admin.';
      setError(msg);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Pengaturan Akun */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Pengaturan Akun &amp; Manajemen Admin
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Manajemen CRUD (Create, Read, Update, Delete) hak akses pengelola sistem Disubak.
          </p>
        </div>

        {isSuperAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all self-start cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Admin Baru</span>
          </button>
        )}
      </div>

      {!isSuperAdmin && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-3">
          <Shield className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            Anda login sebagai <strong>Admin Operasional</strong>. Hanya{' '}
            <strong>Admin Utama (Super Admin)</strong> yang dapat menambah, mengedit, atau menghapus
            akun admin lainnya.
          </span>
        </div>
      )}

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

      {/* Tabel Daftar Pengguna Admin */}
      <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-50/60 text-slate-600 text-xs uppercase tracking-wider border-b border-emerald-100">
                <th className="py-4 px-5">Nama Lengkap</th>
                <th className="py-4 px-5">Email Login</th>
                <th className="py-4 px-5">Peran (Role)</th>
                <th className="py-4 px-5">Status Akun</th>
                <th className="py-4 px-5">Terdaftar Pada</th>
                <th className="py-4 px-5 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Memuat data akun admin...
                  </td>
                </tr>
              ) : (
                admins.map((adm) => (
                  <tr key={adm.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-4 px-5 font-bold text-slate-900">
                      {adm.fullName}
                      {adm.id === currentAdmin.id && (
                        <span className="ml-2 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                          Anda
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-slate-600 font-mono text-xs">{adm.email}</td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-bold ${
                          adm.role === 'super_admin'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}
                      >
                        {adm.role === 'super_admin' ? 'Admin Utama' : 'Admin Operasional'}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                          adm.isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {adm.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-xs text-slate-500">
                      {new Date(adm.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-4 px-5 text-right">
                      {isSuperAdmin ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(adm)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Edit</span>
                          </button>

                          {adm.id !== currentAdmin.id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmin(adm)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Read-only</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Admin */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white border border-emerald-200 p-6 sm:p-8 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-emerald-100">
              <h3 className="text-xl font-extrabold text-slate-900">
                {editingAdmin ? 'Edit Akun Admin' : 'Tambah Akun Admin Baru'}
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

            <form onSubmit={handleSaveAdmin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Nama Lengkap Admin
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Alamat Email Login
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin.cabang@disubak.id"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  {editingAdmin
                    ? 'Password Baru (Kosongkan jika tidak ingin mengubah)'
                    : 'Password Login (Minimal 8 Karakter)'}
                </label>
                <input
                  type="password"
                  required={!editingAdmin}
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Level Akses (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as AdminRole)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="operational_admin">Admin Operasional</option>
                    <option value="super_admin">Admin Utama (Super Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Status Akun
                  </label>
                  <select
                    value={isActive ? 'true' : 'false'}
                    onChange={(e) => setIsActive(e.target.value === 'true')}
                    disabled={editingAdmin?.id === currentAdmin.id}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingAdmin ? 'Simpan Perubahan' : 'Buat Akun Admin'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
