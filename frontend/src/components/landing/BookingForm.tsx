'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { LandUnitName } from '@/types';
import { LAND_UNIT_OPTIONS, formatAreaSummary } from '@/utils/landUnits';
import { sanitizeClientText, buildGoogleMapsPinUrl, secureFetch } from '@/utils/security';
import { useGeolocation } from '@/hooks/useGeolocation';

interface BookingFormProps {
  isModal?: boolean;
  onSuccessOrder?: (orderCode: string) => void;
}

export default function BookingForm({ isModal = false, onSuccessOrder }: BookingFormProps) {
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [landArea, setLandArea] = useState('');
  const [landUnit, setLandUnit] = useState<LandUnitName>('Hektar');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedOrderCode, setSubmittedOrderCode] = useState<string | null>(null);

  const {
    isLoading: isLocating,
    error: geoError,
    getCurrentLocation,
    clearError: clearGeoError,
  } = useGeolocation();

  // Handler tombol "Dapatkan Lokasi Saya" menggunakan Browser Geolocation API
  const handleGetMyLocation = () => {
    setFormError(null);
    getCurrentLocation((result) => {
      setLatitude(String(result.latitude));
      setLongitude(String(result.longitude));
      setGpsAccuracy(result.accuracy);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearGeoError();

    const cleanName = sanitizeClientText(fullName);
    const cleanAddress = sanitizeClientText(address);
    const cleanWa = String(whatsappNumber).replace(/\D/g, '');
    const numericArea = Number(landArea);
    const numericLat = Number(latitude);
    const numericLng = Number(longitude);

    if (cleanName.length < 2) {
      setFormError('Mohon isi Nama Lengkap Anda dengan benar (minimal 2 karakter).');
      return;
    }
    if (cleanAddress.length < 5) {
      setFormError('Mohon isi Alamat Lengkap lokasi lahan pertanian Anda.');
      return;
    }
    if (cleanWa.length < 9 || cleanWa.length > 16) {
      setFormError('Nomor WhatsApp harus berupa angka aktif (9 - 16 digit).');
      return;
    }
    if (!landArea || isNaN(numericArea) || numericArea <= 0) {
      setFormError('Luas Lahan harus berupa angka lebih dari 0.');
      return;
    }
    if (
      latitude === '' ||
      longitude === '' ||
      isNaN(numericLat) ||
      isNaN(numericLng) ||
      numericLat < -90 ||
      numericLat > 90 ||
      numericLng < -180 ||
      numericLng > 180
    ) {
      setFormError(
        'Titik Koordinat Lahan belum lengkap. Klik tombol "Dapatkan Lokasi Saya" atau masukkan Latitude & Longitude yang valid.'
      );
      return;
    }

    try {
      setSubmitting(true);
      const response = await secureFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          fullName: cleanName,
          address: cleanAddress,
          whatsappNumber: cleanWa,
          landArea: numericArea,
          landUnit,
          latitude: numericLat,
          longitude: numericLng,
          gpsAccuracy,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Gagal mengirim pesanan.');
      }

      const code = result.data?.orderCode || 'DRN-SUCCESS';
      setSubmittedOrderCode(code);
      if (onSuccessOrder) {
        onSuccessOrder(code);
      }

      // Reset form
      setFullName('');
      setAddress('');
      setWhatsappNumber('');
      setLandArea('');
      setLatitude('');
      setLongitude('');
      setGpsAccuracy(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan jaringan.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedOrderCode) {
    return (
      <div className="rounded-3xl bg-white border border-emerald-200 p-8 text-center shadow-xl shadow-emerald-950/5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h3 className="text-2xl font-extrabold text-slate-900 mb-2">Pesanan Berhasil Dikirim!</h3>
        <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto mb-6">
          Terima kasih! Tim pilot drone DiSubak telah menerima titik koordinat lahan Anda dan akan
          segera menghubungi Anda melalui WhatsApp.
        </p>
        <div className="inline-block px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 mb-6">
          <span className="text-xs text-emerald-700 font-semibold block uppercase tracking-wider">
            Kode Booking Anda
          </span>
          <span className="text-xl font-mono font-extrabold text-emerald-700">
            {submittedOrderCode}
          </span>
        </div>
        <div>
          <button
            type="button"
            onClick={() => setSubmittedOrderCode(null)}
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
          >
            Buat Pesanan Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${
        isModal
          ? 'space-y-5'
          : 'rounded-3xl bg-white border border-emerald-100 p-6 sm:p-10 shadow-xl shadow-emerald-950/5 space-y-6'
      }`}
    >
      {/* Alert Error Validasi / Geolocation */}
      {(formError || geoError) && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <span>{formError || geoError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* 1. Nama Lengkap (Input Text) */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Nama Lengkap <span className="text-emerald-600">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Contoh: H. Suryono Putro"
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
          />
        </div>

        {/* 2. Nomor WhatsApp (Input Number) */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-2">
            Nomor WhatsApp Aktif <span className="text-emerald-600">*</span>
          </label>
          <input
            type="number"
            inputMode="numeric"
            required
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="Contoh: 081234567890"
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>
      </div>

      {/* 3. Alamat Lengkap (Textarea) */}
      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-2">
          Alamat Lengkap Lahan <span className="text-emerald-600">*</span>
        </label>
        <textarea
          rows={3}
          required
          maxLength={500}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Contoh: Blok Sawah Kidul RT 04/RW 02, Desa Sukamaju, Kec. Cianjur, Jawa Barat"
          className="w-full px-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm resize-none"
        />
      </div>

      {/* 4. Luas Lahan (Input Number) + Dropdown Satuan (Meter Persegi, Are, Hektar, Ru, Tumbak) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label className="block text-sm font-semibold text-slate-800">
            Luas Lahan &amp; Satuan <span className="text-emerald-600">*</span>
          </label>
          {Number(landArea) > 0 && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Setara: {formatAreaSummary(Number(landArea), landUnit)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <div className="sm:col-span-3">
            <input
              type="number"
              step="any"
              min="0.01"
              required
              value={landArea}
              onChange={(e) => setLandArea(e.target.value)}
              placeholder="Masukkan angka luas lahan (misal: 2.5)"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <select
              value={landUnit}
              onChange={(e) => setLandUnit(e.target.value as LandUnitName)}
              aria-label="Satuan Luas Lahan"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-sm font-medium cursor-pointer"
            >
              {LAND_UNIT_OPTIONS.map((unit) => (
                <option key={unit.name} value={unit.name} className="bg-white text-slate-900">
                  {unit.name} ({unit.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 5. Titik Koordinat Lahan + Tombol "Dapatkan Lokasi Saya" (Geolocation API) */}
      <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Titik Koordinat Lahan (GPS) <span className="text-emerald-600">*</span>
            </label>
            <p className="text-xs text-slate-600 mt-0.5">
              Klik tombol di samping saat berada di lokasi lahan atau isi koordinat secara manual.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGetMyLocation}
            disabled={isLocating}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-300 hover:border-emerald-600 font-semibold text-xs sm:text-sm shadow-sm transition-all shrink-0 cursor-pointer disabled:opacity-60"
          >
            {isLocating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mencari Sinyal GPS...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4" />
                <span>Dapatkan Lokasi Saya</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1">
              Latitude (Garis Lintang)
            </span>
            <input
              type="number"
              step="any"
              required
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-6.8168214"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-mono text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1">
              Longitude (Garis Bujur)
            </span>
            <input
              type="number"
              step="any"
              required
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="107.1424812"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-mono text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Preview Link ke Google Maps jika koordinat sudah terisi */}
        {latitude !== '' && longitude !== '' && !isNaN(Number(latitude)) && !isNaN(Number(longitude)) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200/70 text-xs">
            <span className="text-emerald-700 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Koordinat siap dikirim
              {gpsAccuracy ? ` (Akurasi GPS ±${gpsAccuracy} meter)` : ''}
            </span>
            <a
              href={buildGoogleMapsPinUrl(latitude, longitude)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 underline underline-offset-2 font-semibold"
            >
              <span>Cek Titik di Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* 6. Tombol "Kirim Pesanan" */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-base sm:text-lg shadow-lg shadow-emerald-600/25 transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Mengirim Pesanan...</span>
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            <span>Kirim Pesanan</span>
          </>
        )}
      </button>
    </form>
  );
}
