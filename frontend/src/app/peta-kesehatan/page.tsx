'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import BookingModal from '@/components/landing/BookingModal';
import type { UserGpsLocation } from '@/components/map/BaliHealthMap';
import {
  MapPin,
  Activity,
  FlaskConical,
  Bug,
  ArrowRight,
  Building2,
  Database,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  MessageSquare,
  Sprout,
  Package,
  ExternalLink,
  Loader2,
  Camera,
  Calendar,
  Maximize2,
  Navigation,
  Leaf,
  X,
  Sparkles,
  BookOpen,
  Search,
} from 'lucide-react';
import { CropHealthDataType, CropHealthPoint, CropHealthStatus } from '@/types';
import { buildGoogleMapsPinUrl, formatWhatsAppNumber } from '@/utils/security';
import { useGeolocation } from '@/hooks/useGeolocation';

const BaliHealthMap = dynamic(() => import('@/components/map/BaliHealthMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[460px] sm:h-[540px] rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col items-center justify-center text-emerald-700 gap-3">
      <Loader2 className="w-8 h-8 animate-spin" />
      <span className="text-sm font-semibold">Memuat Peta Satelit Interaktif Bali...</span>
    </div>
  ),
});

/**
 * Menghitung jarak garis lurus (Haversine) dalam kilometer antara 2 titik koordinat GPS
 */
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} meter`;
  return `${km.toFixed(1)} km`;
}

function mergeUniqueCsv(values: (string | undefined)[]): string {
  const set = new Set<string>();
  values.forEach((v) => {
    if (!v) return;
    v.split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((item) => set.add(item));
  });
  return Array.from(set).join(', ');
}

function parseNumericPh(raw?: string): number | null {
  if (!raw) return null;
  const m = raw.replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function nutrientToScore(val?: string): number | null {
  const v = (val || '').toLowerCase();
  if (v.includes('rendah')) return 1;
  if (v.includes('sedang')) return 2;
  if (v.includes('tinggi')) return 3;
  return null;
}

function scoreToNutrient(score: number | null): string {
  if (score === null) return '-';
  if (score < 1.5) return 'Rendah';
  if (score < 2.5) return 'Sedang';
  return 'Tinggi';
}

function phLabel(ph: number): string {
  if (ph < 5.5) return `${ph.toFixed(1)} (Masam)`;
  if (ph < 6.0) return `${ph.toFixed(1)} (Agak Masam)`;
  if (ph <= 7.0) return `${ph.toFixed(1)} (Netral)`;
  return `${ph.toFixed(1)} (Agak Basa)`;
}

function getStatusBadge(status: CropHealthStatus) {
  if (status === 'Sehat Optimal') {
    return {
      pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    };
  }
  if (status === 'Perlu Pemupukan') {
    return {
      pill: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: AlertTriangle,
    };
  }
  return {
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: ShieldAlert,
  };
}

export default function CropHealthMapPage() {
  const [points, setPoints] = useState<CropHealthPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'ALL' | CropHealthDataType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CropHealthStatus>('ALL');
  const [regencyFilter, setRegencyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPoint, setSelectedPoint] = useState<CropHealthPoint | null>(null);
  const [userLocation, setUserLocation] = useState<UserGpsLocation | null>(null);
  const [detectedPlaceName, setDetectedPlaceName] = useState<string | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const {
    isLoading: isLocating,
    error: geoError,
    getCurrentLocation,
    clearError: clearGeoError,
  } = useGeolocation();

  const loadPoints = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/crop-health', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        const list: CropHealthPoint[] = data.points || [];
        setPoints(list);
        if (list.length > 0) {
          setSelectedPoint((prev) => prev || list[0]);
        }
      }
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPoints();
  }, [loadPoints]);

  const regencyOptions = useMemo(() => {
    return Array.from(new Set(points.map((p) => p.regency))).sort();
  }, [points]);

  const filteredPoints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return points.filter((p) => {
      const matchType = typeFilter === 'ALL' || p.dataType === typeFilter;
      const matchStatus = statusFilter === 'ALL' || p.healthStatus === statusFilter;
      const matchRegency = regencyFilter === 'ALL' || p.regency === regencyFilter;
      const matchQuery =
        !q ||
        p.locationName.toLowerCase().includes(q) ||
        (p.district || '').toLowerCase().includes(q) ||
        p.regency.toLowerCase().includes(q) ||
        p.commodity.toLowerCase().includes(q);
      return matchType && matchStatus && matchRegency && matchQuery;
    });
  }, [points, typeFilter, statusFilter, regencyFilter, searchQuery]);

  // Reverse geocoding ringan untuk menampilkan nama Desa / Kecamatan / Kabupaten dari pin GPS
  useEffect(() => {
    if (!userLocation) {
      setDetectedPlaceName(null);
      return;
    }
    const controller = new AbortController();
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${userLocation.latitude}&lon=${userLocation.longitude}&accept-language=id`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.address) return;
        const a = data.address;
        const parts = [
          a.village || a.suburb || a.hamlet,
          a.municipality || a.city_district || a.town,
          a.county || a.city || a.state_district,
        ].filter(Boolean);
        if (parts.length > 0) {
          setDetectedPlaceName(parts.join(', '));
        }
      })
      .catch(() => {
        // silent fallback if offline/rate-limited
      });
    return () => controller.abort();
  }, [userLocation]);

  // Hitung rangkuman otomatis kondisi lahan menggunakan Inverse-Distance Weighting (IDW) dari titik terdekat
  const gpsSummary = useMemo(() => {
    if (!userLocation || points.length === 0) return null;

    const ranked = points
      .map((pt) => ({
        point: pt,
        distanceKm: haversineKm(
          userLocation.latitude,
          userLocation.longitude,
          pt.latitude,
          pt.longitude
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const nearestOverall = ranked[0];
    const putsRanked = ranked.filter((r) => r.point.dataType === 'puts');
    const msRanked = ranked.filter((r) => r.point.dataType === 'multispectral');
    const nearestPuts = putsRanked[0] || null;
    const nearestMs = msRanked[0] || null;

    // Interpolasi IDW (Inverse Distance Weighting) dari maks 3 titik PUTS terdekat (dalam 25 km, atau 3 terdekat)
    const putsSample = putsRanked.slice(0, 3);
    let phNumSum = 0;
    let phW = 0;
    let nSum = 0;
    let nW = 0;
    let pSum = 0;
    let pW = 0;
    let kSum = 0;
    let kW = 0;

    putsSample.forEach(({ point, distanceKm }) => {
      const w = 1 / Math.pow(distanceKm + 0.5, 2);
      const ph = parseNumericPh(point.soilPh);
      if (ph !== null) {
        phNumSum += ph * w;
        phW += w;
      }
      const ns = nutrientToScore(point.nitrogenLevel);
      if (ns !== null) {
        nSum += ns * w;
        nW += w;
      }
      const ps = nutrientToScore(point.phosphorusLevel);
      if (ps !== null) {
        pSum += ps * w;
        pW += w;
      }
      const ks = nutrientToScore(point.potassiumLevel);
      if (ks !== null) {
        kSum += ks * w;
        kW += w;
      }
    });

    const estimatedPh = phW > 0 ? phLabel(phNumSum / phW) : nearestPuts?.point.soilPh || '-';
    const estimatedN = nW > 0 ? scoreToNutrient(nSum / nW) : nearestPuts?.point.nitrogenLevel || '-';
    const estimatedP = pW > 0 ? scoreToNutrient(pSum / pW) : nearestPuts?.point.phosphorusLevel || '-';
    const estimatedK = kW > 0 ? scoreToNutrient(kSum / kW) : nearestPuts?.point.potassiumLevel || '-';

    // Hanya gabungkan tanaman & hama dari titik yang benar-benar dekat (<= 12 km), jika tidak ada pakai 1 terdekat saja
    const closeCluster = ranked.filter((r) => r.distanceKm <= 12).slice(0, 2);
    const localCluster = closeCluster.length > 0 ? closeCluster : [nearestOverall];
    const combinedCrops = mergeUniqueCsv(localCluster.map((r) => r.point.recommendedCrops));
    const combinedPests = mergeUniqueCsv(localCluster.map((r) => r.point.vulnerablePests));

    // Tingkat akurasi estimasi berdasarkan jarak ke titik terdekat
    const d0 = nearestOverall.distanceKm;
    const confidence =
      d0 <= 3
        ? { label: 'Akurasi Tinggi (< 3 km)', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
        : d0 <= 10
        ? { label: 'Akurasi Sedang (Interpolasi 3–10 km)', color: 'bg-sky-100 text-sky-800 border-sky-200' }
        : { label: 'Estimasi Awal (> 10 km)', color: 'bg-amber-100 text-amber-800 border-amber-200' };

    return {
      nearestOverall,
      nearestPuts,
      nearestMs,
      top3Refs: ranked.slice(0, 3),
      estimatedPh,
      estimatedN,
      estimatedP,
      estimatedK,
      combinedCrops,
      combinedPests,
      estimatedStatus: nearestOverall.point.healthStatus,
      confidence,
      isFarFromCoverage: d0 > 35,
    };
  }, [userLocation, points]);

  const applyUserLocation = useCallback(
    (loc: UserGpsLocation) => {
      setUserLocation(loc);
      if (points.length > 0) {
        let best = points[0];
        let bestDist = Infinity;
        for (const pt of points) {
          const d = haversineKm(loc.latitude, loc.longitude, pt.latitude, pt.longitude);
          if (d < bestDist) {
            bestDist = d;
            best = pt;
          }
        }
        setSelectedPoint(best);
      }
    },
    [points]
  );

  const handleDetectMyLocation = () => {
    clearGeoError();
    getCurrentLocation((result) => {
      applyUserLocation({
        latitude: result.latitude,
        longitude: result.longitude,
        accuracy: result.accuracy,
        isManualPin: false,
      });
    });
  };

  const activePoint =
    selectedPoint && filteredPoints.some((p) => p.id === selectedPoint.id)
      ? selectedPoint
      : filteredPoints[0] || null;

  const b2bWaUrl = `https://wa.me/${formatWhatsAppNumber('6281288009900')}?text=${encodeURIComponent(
    'Halo Tim DiSubak (Digital Subak), kami tertarik berdiskusi mengenai akses Data Kesehatan Tanaman Real-Time Bali (PUTS & Multispektral) / Kemitraan B2B Manajemen Subak (Yarnen).'
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar onOpenBookingModal={() => setIsBookingModalOpen(true)} />

      <main className="flex-1 pt-28 pb-20">
        {/* Header Seksi */}
        <section className="bg-gradient-to-b from-emerald-50/80 via-emerald-50/30 to-white pb-10 pt-6 border-b border-emerald-100/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-4">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              DiSubak Crop Health Intelligence &bull; Bali Real-Time Map
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Peta Kesehatan Tanaman{' '}
              <span className="text-emerald-600">Wilayah Bali</span>
            </h1>
            <p className="mt-4 text-slate-600 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed">
              Peta interaktif hasil uji kesuburan tanah metode <strong>PUTS</strong> dan{' '}
              <strong>Multispektral / Indeks Vegetasi</strong>. Arahkan kursor ke titik berwarna
              untuk melihat info cepat, atau aktifkan <strong>Lokasi GPS Anda</strong> agar sistem
              merangkum otomatis kondisi tanah, rekomendasi tanaman, dan hama di sekitar Anda.
            </p>

            {/* Tombol Utama Deteksi GPS Lokasi Saya */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleDetectMyLocation}
                disabled={isLocating}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
              >
                {isLocating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mendeteksi Koordinat GPS...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-4 h-4" />
                    <span>Deteksi Lokasi GPS Saya &amp; Analisis Otomatis</span>
                  </>
                )}
              </button>
            </div>

            {geoError && (
              <div className="mt-4 max-w-xl mx-auto p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{geoError}</span>
              </div>
            )}
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
          {/* KARTU RANGKUMAN OTOMATIS BERDASARKAN KOORDINAT GPS PENGGUNA */}
          {userLocation && gpsSummary && (
            <section
              aria-label="Rangkuman Otomatis Lokasi GPS Anda"
              className="rounded-3xl bg-gradient-to-br from-blue-50/90 via-white to-emerald-50/70 border-2 border-blue-200 shadow-lg shadow-blue-950/5 p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-blue-100">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      Rangkuman Otomatis (Interpolasi IDW)
                    </span>
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold border ${gpsSummary.confidence.color}`}
                    >
                      {gpsSummary.confidence.label}
                    </span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                    {detectedPlaceName
                      ? `Kondisi Lahan Sekitar ${detectedPlaceName}`
                      : 'Estimasi Kondisi Lahan di Sekitar Lokasi Anda'}
                  </h2>
                  <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono font-semibold text-blue-700">
                      {userLocation.latitude.toFixed(5)}, {userLocation.longitude.toFixed(5)}
                    </span>
                    {userLocation.accuracy && !userLocation.isManualPin && (
                      <span>(&plusmn;{userLocation.accuracy} m)</span>
                    )}
                    <span>&bull;</span>
                    <span>
                      Terdekat:{' '}
                      <strong className="text-slate-900">
                        {gpsSummary.nearestOverall.point.district
                          ? `${gpsSummary.nearestOverall.point.district} — `
                          : ''}
                        {gpsSummary.nearestOverall.point.locationName}
                      </strong>{' '}
                      ({formatDistance(gpsSummary.nearestOverall.distanceKm)})
                    </span>
                  </p>
                  <p className="text-[11px] text-blue-700 font-medium">
                    Tip: Jika GPS laptop/Wi-Fi sedikit bergeser, <strong>geser pin biru di peta</strong> tepat ke petak sawah Anda agar rangkuman makin presisi.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {(() => {
                    const badge = getStatusBadge(gpsSummary.estimatedStatus);
                    const StatusIcon = badge.icon;
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${badge.pill}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        Estimasi: {gpsSummary.estimatedStatus}
                      </span>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => setUserLocation(null)}
                    title="Tutup rangkuman GPS"
                    className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {gpsSummary.isFarFromCoverage && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Koordinat GPS Anda berjarak{' '}
                    <strong>{formatDistance(gpsSummary.nearestOverall.distanceKm)}</strong> dari
                    titik pengamatan Bali terdekat. Rangkuman di bawah menggunakan referensi stasiun
                    terdekat (<strong>{gpsSummary.nearestOverall.point.locationName}</strong>)
                    sebagai acuan awal.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Ringkasan Kesuburan Tanah PUTS Terdekat */}
                <div className="rounded-2xl bg-white border border-emerald-100 p-4 space-y-2 shadow-sm">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-emerald-600" />
                    Estimasi Tanah (PUTS Terdekat)
                  </h3>
                  {gpsSummary.nearestPuts ? (
                    <>
                      <p className="text-[11px] text-slate-500">
                        Interpolasi tertimbang 3 titik PUTS terdekat (utama:{' '}
                        {gpsSummary.nearestPuts.point.district || gpsSummary.nearestPuts.point.locationName},{' '}
                        {formatDistance(gpsSummary.nearestPuts.distanceKm)})
                      </p>
                      <div className="grid grid-cols-2 gap-1.5 text-xs pt-1">
                        <div className="bg-emerald-50/70 rounded-lg px-2.5 py-1.5">
                          <span className="text-slate-500">pH:</span>{' '}
                          <strong className="text-slate-900">{gpsSummary.estimatedPh}</strong>
                        </div>
                        <div className="bg-emerald-50/70 rounded-lg px-2.5 py-1.5">
                          <span className="text-slate-500">N:</span>{' '}
                          <strong className="text-emerald-700">{gpsSummary.estimatedN}</strong>
                        </div>
                        <div className="bg-emerald-50/70 rounded-lg px-2.5 py-1.5">
                          <span className="text-slate-500">P:</span>{' '}
                          <strong className="text-emerald-700">{gpsSummary.estimatedP}</strong>
                        </div>
                        <div className="bg-emerald-50/70 rounded-lg px-2.5 py-1.5">
                          <span className="text-slate-500">K:</span>{' '}
                          <strong className="text-emerald-700">{gpsSummary.estimatedK}</strong>
                        </div>
                      </div>
                      {gpsSummary.nearestPuts.point.fertilizerRecommendation && (
                        <p className="text-xs text-slate-600 leading-relaxed pt-1">
                          <strong>Dosis Pupuk:</strong>{' '}
                          {gpsSummary.nearestPuts.point.fertilizerRecommendation}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-slate-500">Belum ada data PUTS di sekitar lokasi.</p>
                  )}
                </div>

                {/* 2. Jenis Tanaman Rekomendasi */}
                <div className="rounded-2xl bg-white border border-emerald-100 p-4 space-y-2 shadow-sm">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-emerald-600" />
                    Jenis Tanaman Rekomendasi
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                    {gpsSummary.combinedCrops ||
                      gpsSummary.nearestOverall.point.commodity ||
                      'Padi Sawah, Palawija'}
                  </p>
                  {gpsSummary.nearestMs && (
                    <div className="pt-2 mt-2 border-t border-emerald-100 text-xs text-slate-600 space-y-0.5">
                      <span className="font-bold text-emerald-700 block">
                        Indeks Vegetasi Terdekat ({formatDistance(gpsSummary.nearestMs.distanceKm)}
                        ):
                      </span>
                      <span>
                        NDVI <strong>{gpsSummary.nearestMs.point.ndviScore || '-'}</strong> &bull;{' '}
                        {gpsSummary.nearestMs.point.plantAgeHst || '-'} &bull;{' '}
                        {gpsSummary.nearestMs.point.areaSize || '-'}
                      </span>
                    </div>
                  )}
                </div>

                {/* 3. Peringatan Hama Rentan + Aksi */}
                <div className="rounded-2xl bg-white border border-amber-200 p-4 flex flex-col justify-between gap-3 shadow-sm">
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                      <Bug className="w-4 h-4 text-amber-600" />
                      Hama Rentan di Sekitar Anda
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {gpsSummary.combinedPests || gpsSummary.nearestOverall.point.vulnerablePests}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsBookingModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm cursor-pointer transition-colors"
                  >
                    <span>Pesan Drone di Lokasi Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Link Sumber Referensi Rangkuman GPS */}
              {gpsSummary.nearestOverall.point.sources &&
                gpsSummary.nearestOverall.point.sources.length > 0 && (
                  <div className="pt-3 border-t border-blue-100 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold text-slate-600 inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                      Sumber acuan terdekat:
                    </span>
                    {gpsSummary.nearestOverall.point.sources.map((src, i) => (
                      <a
                        key={`${src.url}-${i}`}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold transition-colors"
                      >
                        <span className="truncate max-w-[220px]">{src.label}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 text-emerald-600" />
                      </a>
                    ))}
                  </div>
                )}
            </section>
          )}

          {/* Bar Filter Peta: Pencarian Kecamatan, Kabupaten, Jenis Data & Kondisi */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kecamatan, subak, atau komoditas (mis: Penebel, Kintamani)..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-emerald-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="md:col-span-4">
                <select
                  value={regencyFilter}
                  onChange={(e) => setRegencyFilter(e.target.value)}
                  aria-label="Filter Kabupaten/Kota Bali"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-emerald-200 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="ALL">
                    Semua Kabupaten/Kota ({regencyOptions.length})
                  </option>
                  {regencyOptions.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg} ({points.filter((p) => p.regency === reg).length} titik)
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 flex items-center justify-end text-xs font-semibold text-emerald-800">
                Menampilkan {filteredPoints.length} dari {points.length} titik kecamatan
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-emerald-100/80">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
                  Jenis Data:
                </span>
                {(
                  [
                    { key: 'ALL', label: `Semua (${points.length})` },
                    {
                      key: 'puts',
                      label: `PUTS Tanah (${points.filter((p) => p.dataType === 'puts').length})`,
                    },
                    {
                      key: 'multispectral',
                      label: `Multispektral (${points.filter((p) => p.dataType === 'multispectral').length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTypeFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      typeFilter === tab.key
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
                  Kondisi:
                </span>
                {(['ALL', 'Sehat Optimal', 'Perlu Pemupukan', 'Waspada Hama'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      statusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {st === 'ALL' ? 'Semua Kondisi' : st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid Utama: Peta Satelit Interaktif Bali (Kiri) + Panel Detail Titik (Kanan) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Peta Interaktif */}
            <div className="lg:col-span-7 space-y-4">
              <BaliHealthMap
                points={filteredPoints}
                selectedId={activePoint?.id || null}
                onSelectPoint={setSelectedPoint}
                userLocation={userLocation}
                onUpdateUserLocation={applyUserLocation}
                nearestPoint={gpsSummary?.nearestOverall.point || null}
                isLocating={isLocating}
                onRequestLocation={handleDetectMyLocation}
              />

              {/* Daftar Cepat Titik Per Kecamatan di Bawah Peta (Scrollable & Ringan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                {filteredPoints.map((pt) => {
                  const isSel = activePoint?.id === pt.id;
                  const dotColor =
                    pt.healthStatus === 'Sehat Optimal'
                      ? 'bg-emerald-600'
                      : pt.healthStatus === 'Perlu Pemupukan'
                      ? 'bg-amber-500'
                      : 'bg-rose-600';
                  const distLabel = userLocation
                    ? formatDistance(
                        haversineKm(
                          userLocation.latitude,
                          userLocation.longitude,
                          pt.latitude,
                          pt.longitude
                        )
                      )
                    : null;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedPoint(pt)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                        isSel
                          ? 'bg-emerald-50 border-emerald-400 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-emerald-200 hover:bg-emerald-50/40'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 shrink-0 ${
                          pt.dataType === 'multispectral' ? 'rounded-lg' : 'rounded-full'
                        } ${dotColor} text-white text-xs font-extrabold flex items-center justify-center`}
                      >
                        {pt.dataType === 'multispectral' ? 'M' : 'P'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-slate-900 truncate">
                          {pt.district ? `${pt.district} — ` : ''}
                          {pt.locationName}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {pt.regency} &bull; {pt.healthStatus}
                          {distLabel ? ` • ${distLabel}` : ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panel Detail Titik Terpilih */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-emerald-200 shadow-xl shadow-emerald-950/5 p-6 sm:p-7 space-y-5">
              {loading ? (
                <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-3">
                  <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
                  <span className="text-sm font-medium">Memuat data titik pengamatan...</span>
                </div>
              ) : !activePoint ? (
                <div className="py-14 text-center text-slate-500 space-y-2">
                  <MapPin className="w-10 h-10 text-emerald-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">
                    Tidak ada titik data pada filter ini.
                  </p>
                  <p className="text-xs">Ubah filter di atas untuk melihat titik pengamatan lain.</p>
                </div>
              ) : (
                <>
                  {(() => {
                    const badge = getStatusBadge(activePoint.healthStatus);
                    const StatusIcon = badge.icon;
                    return (
                      <div className="flex items-start justify-between gap-3 pb-4 border-b border-emerald-100">
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
                            {activePoint.dataType === 'puts'
                              ? 'Metode PUTS • Kesuburan Tanah'
                              : 'Multispektral • Indeks Vegetasi'}
                          </span>
                          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5 leading-snug">
                            {activePoint.locationName}
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {activePoint.district ? (
                              <>
                                <strong className="text-emerald-700">{activePoint.district}</strong>{' '}
                                &bull;{' '}
                              </>
                            ) : null}
                            {activePoint.regency} &bull; {activePoint.commodity}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border shrink-0 ${badge.pill}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {activePoint.healthStatus}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Koordinat GPS + Link Google Maps */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs">
                    <span className="font-mono font-semibold text-slate-700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      {activePoint.latitude.toFixed(5)}, {activePoint.longitude.toFixed(5)}
                    </span>
                    <a
                      href={buildGoogleMapsPinUrl(activePoint.latitude, activePoint.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-600 font-bold"
                    >
                      <span>Buka Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Foto Multispektral / Lahan jika ada */}
                  {activePoint.photoUrl && (
                    <div className="rounded-2xl overflow-hidden border border-emerald-100 bg-emerald-50/50">
                      <img
                        src={activePoint.photoUrl}
                        alt={`Foto citra ${activePoint.locationName}`}
                        className="w-full h-44 object-cover"
                      />
                      <div className="px-3.5 py-2 text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5 bg-emerald-50/80">
                        <Camera className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Foto Citra Lahan / Multispektral Terkini</span>
                      </div>
                    </div>
                  )}

                  {/* Data Spesifik PUTS */}
                  {activePoint.dataType === 'puts' ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[11px] text-slate-500 block">pH Tanah</span>
                        <span className="text-base font-extrabold text-slate-900">
                          {activePoint.soilPh || '-'}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[11px] text-slate-500 block">Kadar N (Nitrogen)</span>
                        <span className="text-base font-extrabold text-emerald-700">
                          {activePoint.nitrogenLevel || '-'}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[11px] text-slate-500 block">Kadar P (Phospat)</span>
                        <span className="text-base font-extrabold text-emerald-700">
                          {activePoint.phosphorusLevel || '-'}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[11px] text-slate-500 block">Kadar K (Kalium)</span>
                        <span className="text-base font-extrabold text-emerald-700">
                          {activePoint.potassiumLevel || '-'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* Data Spesifik Multispektral / Indeks Vegetasi */
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Maximize2 className="w-3 h-3 text-emerald-600" /> Luas
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                          {activePoint.areaSize || '-'}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-emerald-600" /> Usia (HST)
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 mt-0.5 block">
                          {activePoint.plantAgeHst || '-'}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Sprout className="w-3 h-3 text-emerald-600" /> NDVI
                        </span>
                        <span className="text-sm font-extrabold text-emerald-700 mt-0.5 block">
                          {activePoint.ndviScore || '-'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Jenis Tanaman Rekomendasi */}
                  {activePoint.recommendedCrops && (
                    <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/80 space-y-1.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-900 flex items-center gap-1.5">
                        <Leaf className="w-4 h-4 text-teal-600" />
                        Jenis Tanaman Rekomendasi
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-semibold">
                        {activePoint.recommendedCrops}
                      </p>
                    </div>
                  )}

                  {/* Rekomendasi Dosis Pupuk */}
                  {activePoint.fertilizerRecommendation && (
                    <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                        <FlaskConical className="w-4 h-4 text-emerald-600" />
                        Rekomendasi Dosis Pupuk &amp; Nutrisi
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {activePoint.fertilizerRecommendation}
                      </p>
                    </div>
                  )}

                  {/* Jenis Hama yang Rentan & Sering Terjangkit */}
                  <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                      <Bug className="w-4 h-4 text-amber-600" />
                      Jenis Hama Rentan &amp; Sering Terjangkit
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {activePoint.vulnerablePests}
                    </p>
                  </div>

                  {activePoint.notes && (
                    <p className="text-xs text-slate-500 leading-relaxed">
                      <strong className="text-slate-700">Catatan Lapangan:</strong>{' '}
                      {activePoint.notes}
                    </p>
                  )}

                  {/* Sumber Informasi & Referensi Terpercaya */}
                  {activePoint.sources && activePoint.sources.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                        Sumber Informasi &amp; Referensi ({activePoint.sources.length})
                      </h4>
                      <ul className="space-y-1.5">
                        {activePoint.sources.map((src, idx) => (
                          <li key={`${src.url}-${idx}`}>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs text-slate-700 hover:text-emerald-800 font-medium transition-colors"
                            >
                              <span className="truncate">{src.label}</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-emerald-600 opacity-75 group-hover:opacity-100" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* CTA Aksi */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsBookingModalOpen(true)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                    >
                      <span>Pesan Drone Sprayer</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <Link
                      href="/produk"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs sm:text-sm transition-all"
                    >
                      <Package className="w-4 h-4 text-emerald-600" />
                      <span>Katalog Pupuk</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Banner Kemitraan Data Real-Time B2B & Yarnen Subak */}
          <section className="rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-8 sm:p-10 text-white shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider">
                  <Database className="w-3.5 h-3.5" />
                  Layanan Data B2B &amp; Kemitraan Manajemen Subak
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                  Akses Data PUTS &amp; Multispektral Real-Time Bali + Program Yarnen B2B
                </h2>
                <p className="text-emerald-50 text-sm sm:text-base leading-relaxed">
                  <strong>DiSubak</strong> menyediakan akses data kesehatan tanaman &amp; kesuburan
                  tanah real-time bagi mitra B2B, agribisnis, dan institusi. Fasilitas{' '}
                  <strong>Yarnen (Bayar Setelah Panen)</strong> disalurkan secara{' '}
                  <strong>B2B melalui Manajemen Subak</strong> untuk menopang keberlanjutan budidaya
                  hingga pasca panen.
                </p>
                <div className="flex flex-wrap gap-4 pt-1 text-xs sm:text-sm font-semibold text-emerald-100">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-300" />
                    Yarnen Khusus B2B via Manajemen Subak
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-300" />
                    Data PUTS &amp; Citra Multispektral Real-Time
                  </span>
                </div>
              </div>

              <div className="lg:col-span-4 flex lg:justify-end">
                <a
                  href={b2bWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold text-sm sm:text-base shadow-lg transition-all"
                >
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                  <span>Hubungi Tim B2B DiSubak</span>
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
      />

      <Footer />
    </div>
  );
}
