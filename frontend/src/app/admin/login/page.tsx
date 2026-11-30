'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, AlertCircle, Loader2, ArrowLeft, KeyRound } from 'lucide-react';
import { sanitizeClientText, secureFetch } from '@/utils/security';
import DisubakLogo from '@/components/brand/DisubakLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@disubak.id');
  const [password, setPassword] = useState('AdminDisubak2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = sanitizeClientText(email).toLowerCase();
    if (!cleanEmail || !password) {
      setError('Mohon masukkan email dan password admin Anda.');
      return;
    }

    try {
      setLoading(true);
      const res = await secureFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal login. Periksa kembali email & password.');
      }

      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat proses login.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50/80 via-white to-emerald-50/50 px-4 py-12 relative overflow-hidden">
      {/* Cahaya latar halus */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-emerald-200/35 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-emerald-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Pelanggan</span>
        </Link>

        <div className="rounded-3xl bg-white border border-emerald-100 p-8 shadow-xl shadow-emerald-950/5">
          {/* Header Login */}
          <div className="mb-6 pb-5 border-b border-emerald-100">
            <DisubakLogo size="md" subtitle="Portal Login Admin" />
            <p className="text-xs text-slate-500 mt-2">
              Disubak Smart Agriculture Solutions &bull; Control Center
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@disubak.id"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-60 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi Kredensial...</span>
                </>
              ) : (
                <span>Masuk ke Panel Pengelola</span>
              )}
            </button>
          </form>

          {/* Info Akun Default untuk Pengujian */}
          <div className="mt-6 rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4 text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold mb-1">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Kredensial Admin Utama (Default):</span>
            </div>
            <p>
              Email: <code className="text-slate-900 font-semibold font-mono">admin@disubak.id</code>
            </p>
            <p>
              Password: <code className="text-slate-900 font-semibold font-mono">AdminDisubak2026!</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
