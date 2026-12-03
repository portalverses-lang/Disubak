'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Plus,
  Edit3,
  Trash2,
  MapPin,
  FlaskConical,
  Camera,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  Upload,
  ExternalLink,
  Navigation,
  Bug,
  Leaf,
  Link2,
} from 'lucide-react';
import { CropHealthDataType, CropHealthPoint, CropHealthStatus, DataSourceRef } from '@/types';
import { buildGoogleMapsPinUrl, sanitizeClientText, secureFetch } from '@/utils/security';
import { useGeolocation } from '@/hooks/useGeolocation';

const BALI_REGENCIES = [
  'Kab. Tabanan',
  'Kab. Gianyar',
  'Kab. Bangli',
  'Kab. Badung',
  'Kab. Buleleng',
  'Kab. Karangasem',
  'Kab. Klungkung',
  'Kab. Jembrana',
  'Kota Denpasar',
];

const NUTRIENT_OPTIONS = ['Rendah', 'Sedang', 'Tinggi'];
const STATUS_OPTIONS: CropHealthStatus[] = ['Sehat Optimal', 'Perlu Pemupukan', 'Waspada Hama'];

function compressPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const maxW = 900;
        const maxH = 650;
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

export default function CropHealthManagement() {
  const [points, setPoints] = useState<CropHealthPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<CropHealthDataType>('puts');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<CropHealthPoint | null>(null);
  const [dataType, setDataType] = useState<CropHealthDataType>('puts');
  const [locationName, setLocationName] = useState('');
  const [district, setDistrict] = useState('');
  const [regency, setRegency] = useState('Kab. Tabanan');
  const [commodity, setCommodity] = useState('Padi Sawah');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [healthStatus, setHealthStatus] = useState<CropHealthStatus>('Sehat Optimal');
  const [vulnerablePests, setVulnerablePests] = useState('');
  const [recommendedCrops, setRecommendedCrops] = useState('');
  const [sources, setSources] = useState<DataSourceRef[]>([]);

  // PUTS fields
  const [soilPh, setSoilPh] = useState('6.5 (Netral)');
  const [nitrogenLevel, setNitrogenLevel] = useState('Sedang');
  const [phosphorusLevel, setPhosphorusLevel] = useState('Sedang');
  const [potassiumLevel, setPotassiumLevel] = useState('Sedang');
  const [fertilizerRecommendation, setFertilizerRecommendation] = useState('');

  // Multispectral fields
  const [areaSize, setAreaSize] = useState('');
  const [plantAgeHst, setPlantAgeHst] = useState('');
  const [ndviScore, setNdviScore] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [notes, setNotes] = useState('');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { isLoading: isLocating, getCurrentLocation } = useGeolocation();

  const fetchPoints = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/crop-health', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setPoints(data.points || []);
      } else {
        setError(data.message || 'Gagal memuat data peta kesehatan.');
      }
    } catch {
      setError('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPoints();
  }, [fetchPoints]);

  const openCreateModal = (type: CropHealthDataType) => {
    setEditingPoint(null);
    setDataType(type);
    setLocationName('');
    setDistrict('');
    setRegency('Kab. Tabanan');
    setCommodity('Padi Sawah');
    setLatitude('');
    setLongitude('');
    setHealthStatus('Sehat Optimal');
    setVulnerablePests('');
    setRecommendedCrops('');
    setSources([{ label: '', url: '' }]);
    setSoilPh('6.5 (Netral)');
    setNitrogenLevel('Sedang');
    setPhosphorusLevel('Sedang');
    setPotassiumLevel('Sedang');
    setFertilizerRecommendation('');
    setAreaSize('');
    setPlantAgeHst('');
    setNdviScore('');
    setPhotoUrl('');
    setNotes('');
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (pt: CropHealthPoint) => {
    setEditingPoint(pt);
    setDataType(pt.dataType);
    setLocationName(pt.locationName);
    setDistrict(pt.district || '');
    setRegency(pt.regency);
    setCommodity(pt.commodity);
    setLatitude(String(pt.latitude));
    setLongitude(String(pt.longitude));
    setHealthStatus(pt.healthStatus);
    setVulnerablePests(pt.vulnerablePests || '');
    setRecommendedCrops(pt.recommendedCrops || '');
    setSources(pt.sources && pt.sources.length > 0 ? pt.sources : [{ label: '', url: '' }]);
    setSoilPh(pt.soilPh || '');
    setNitrogenLevel(pt.nitrogenLevel || 'Sedang');
    setPhosphorusLevel(pt.phosphorusLevel || 'Sedang');
    setPotassiumLevel(pt.potassiumLevel || 'Sedang');
    setFertilizerRecommendation(pt.fertilizerRecommendation || '');
    setAreaSize(pt.areaSize || '');
    setPlantAgeHst(pt.plantAgeHst || '');
    setNdviScore(pt.ndviScore || '');
    setPhotoUrl(pt.photoUrl || '');
    setNotes(pt.notes || '');
    setError(null);
    setModalOpen(true);
  };

  const handleGetGps = () => {
    getCurrentLocation((res) => {
      setLatitude(String(res.latitude));
      setLongitude(String(res.longitude));
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Mohon pilih file gambar (JPG, PNG, WebP).');
      return;
    }
    try {
      setError(null);
      setUploadingPhoto(true);
      const dataUrl = await compressPhotoFile(file);
      setPhotoUrl(dataUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    if (isNaN(latNum) || isNaN(lngNum) || latitude === '' || longitude === '') {
      setError('Koordinat Latitude & Longitude wajib diisi dengan angka valid.');
      return;
    }

    try {
      setSubmitting(true);
      const url = editingPoint ? `/api/crop-health/${editingPoint.id}` : '/api/crop-health';
      const method = editingPoint ? 'PUT' : 'POST';

      const res = await secureFetch(url, {
        method,
        body: JSON.stringify({
          dataType,
          locationName: sanitizeClientText(locationName),
          district: sanitizeClientText(district),
          regency,
          commodity: sanitizeClientText(commodity),
          latitude: latNum,
          longitude: lngNum,
          healthStatus,
          vulnerablePests: sanitizeClientText(vulnerablePests),
          recommendedCrops: sanitizeClientText(recommendedCrops),
          sources: sources
            .map((s) => ({
              label: sanitizeClientText(s.label),
              url: s.url.trim(),
            }))
            .filter((s) => s.label && /^https?:\/\//i.test(s.url)),
          soilPh: sanitizeClientText(soilPh),
          nitrogenLevel,
          phosphorusLevel,
          potassiumLevel,
          fertilizerRecommendation: sanitizeClientText(fertilizerRecommendation),
          areaSize: sanitizeClientText(areaSize),
          plantAgeHst: sanitizeClientText(plantAgeHst),
          ndviScore: sanitizeClientText(ndviScore),
          photoUrl: photoUrl.trim(),
          notes: sanitizeClientText(notes),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menyimpan data.');
      }

      setSuccessMsg(data.message);
      setActiveSubTab(dataType);
      setModalOpen(false);
      await fetchPoints();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (pt: CropHealthPoint) => {
    const ok = window.confirm(`Hapus titik "${pt.locationName}" dari Peta Kesehatan Bali?`);
    if (!ok) return;
    try {
      setError(null);
      const res = await secureFetch(`/api/crop-health/${pt.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Gagal menghapus titik data.');
      }
      setSuccessMsg(data.message);
      await fetchPoints();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus data.');
    }
  };

  const putsPoints = points.filter((p) => p.dataType === 'puts');
  const msPoints = points.filter((p) => p.dataType === 'multispectral');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Data Peta Kesehatan Tanaman Bali
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Input data kesuburan tanah metode <strong>PUTS</strong> &amp;{' '}
            <strong>Multispektral / Indeks Vegetasi</strong> beserta jenis hama rentan. Titik akan
            langsung muncul di{' '}
            <Link
              href="/peta-kesehatan"
              target="_blank"
              className="text-emerald-700 hover:text-emerald-600 font-semibold inline-flex items-center gap-1"
            >
              /peta-kesehatan <ExternalLink className="w-3 h-3" />
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 self-start">
          <button
            type="button"
            onClick={() => openCreateModal('puts')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Input Data PUTS</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateModal('multispectral')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-teal-600/20 cursor-pointer transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>Input Multispektral</span>
          </button>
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

      {/* Sub-Tab Pilihan Tabel (PUTS vs Multispektral) */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('puts')}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            activeSubTab === 'puts'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          <span>Data Kesuburan Tanah — PUTS ({putsPoints.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('multispectral')}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            activeSubTab === 'multispectral'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Data Multispektral / Indeks Vegetasi ({msPoints.length})</span>
        </button>
      </div>

      {/* TABEL 1: DATA PUTS */}
      {activeSubTab === 'puts' && (
        <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-emerald-50/70 text-slate-600 text-xs uppercase tracking-wider border-b border-emerald-100">
                  <th className="py-4 px-4">No.</th>
                  <th className="py-4 px-4">Lokasi &amp; Koordinat</th>
                  <th className="py-4 px-4">pH Tanah</th>
                  <th className="py-4 px-4">N / P / K</th>
                  <th className="py-4 px-4">Rekomendasi Dosis Pupuk</th>
                  <th className="py-4 px-4">Hama &amp; Tanaman</th>
                  <th className="py-4 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Memuat data PUTS...
                    </td>
                  </tr>
                ) : putsPoints.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Belum ada data PUTS. Klik &ldquo;Input Data PUTS&rdquo; untuk menambahkan.
                    </td>
                  </tr>
                ) : (
                  putsPoints.map((pt, idx) => (
                    <tr key={pt.id} className="hover:bg-emerald-50/30 transition-colors">
                      <td className="py-4 px-4 align-top font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-4 px-4 align-top">
                        <p className="font-bold text-slate-900">{pt.locationName}</p>
                        <p className="text-xs text-slate-500">
                          {pt.district ? <strong className="text-emerald-700">{pt.district}</strong> : null}
                          {pt.district ? ' • ' : ''}
                          {pt.regency} &bull; {pt.commodity}
                        </p>
                        <a
                          href={buildGoogleMapsPinUrl(pt.latitude, pt.longitude)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-1 text-[11px] font-mono text-sky-700 hover:underline"
                        >
                          <MapPin className="w-3 h-3" />
                          {pt.latitude.toFixed(5)}, {pt.longitude.toFixed(5)}
                        </a>
                        <div className="mt-1.5">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              pt.healthStatus === 'Sehat Optimal'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : pt.healthStatus === 'Perlu Pemupukan'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {pt.healthStatus}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap font-bold text-slate-900">
                        {pt.soilPh || '-'}
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap text-xs space-y-0.5">
                        <div>
                          <span className="text-slate-500">N:</span>{' '}
                          <strong className="text-emerald-700">{pt.nitrogenLevel || '-'}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">P:</span>{' '}
                          <strong className="text-emerald-700">{pt.phosphorusLevel || '-'}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">K:</span>{' '}
                          <strong className="text-emerald-700">{pt.potassiumLevel || '-'}</strong>
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top max-w-xs text-xs text-slate-700 leading-relaxed">
                        {pt.fertilizerRecommendation || '-'}
                      </td>
                      <td className="py-4 px-4 align-top max-w-[200px] text-xs space-y-1.5 leading-relaxed">
                        <div className="text-amber-900 font-medium">{pt.vulnerablePests}</div>
                        {pt.recommendedCrops && (
                          <div className="text-teal-800 bg-teal-50/70 border border-teal-100 rounded-lg px-2 py-1 text-[11px]">
                            <strong>Tanaman:</strong> {pt.recommendedCrops}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(pt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(pt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus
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
      )}

      {/* TABEL 2: DATA MULTISPEKTRAL / INDEKS VEGETASI */}
      {activeSubTab === 'multispectral' && (
        <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-emerald-50/70 text-slate-600 text-xs uppercase tracking-wider border-b border-emerald-100">
                  <th className="py-4 px-4">No.</th>
                  <th className="py-4 px-4">Lokasi &amp; Koordinat</th>
                  <th className="py-4 px-4">Luas</th>
                  <th className="py-4 px-4">Usia (HST) &amp; NDVI</th>
                  <th className="py-4 px-4">Foto</th>
                  <th className="py-4 px-4">Hama &amp; Tanaman</th>
                  <th className="py-4 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Memuat data multispektral...
                    </td>
                  </tr>
                ) : msPoints.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Belum ada data multispektral. Klik &ldquo;Input Multispektral&rdquo; untuk
                      menambahkan.
                    </td>
                  </tr>
                ) : (
                  msPoints.map((pt, idx) => (
                    <tr key={pt.id} className="hover:bg-emerald-50/30 transition-colors">
                      <td className="py-4 px-4 align-top font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-4 px-4 align-top">
                        <p className="font-bold text-slate-900">{pt.locationName}</p>
                        <p className="text-xs text-slate-500">
                          {pt.district ? <strong className="text-emerald-700">{pt.district}</strong> : null}
                          {pt.district ? ' • ' : ''}
                          {pt.regency} &bull; {pt.commodity}
                        </p>
                        <a
                          href={buildGoogleMapsPinUrl(pt.latitude, pt.longitude)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-1 text-[11px] font-mono text-sky-700 hover:underline"
                        >
                          <MapPin className="w-3 h-3" />
                          {pt.latitude.toFixed(5)}, {pt.longitude.toFixed(5)}
                        </a>
                        <div className="mt-1.5">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              pt.healthStatus === 'Sehat Optimal'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : pt.healthStatus === 'Perlu Pemupukan'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {pt.healthStatus}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap font-bold text-slate-900">
                        {pt.areaSize || '-'}
                      </td>
                      <td className="py-4 px-4 align-top whitespace-nowrap text-xs space-y-1">
                        <div className="font-bold text-slate-900">{pt.plantAgeHst || '-'}</div>
                        {pt.ndviScore && (
                          <div className="text-emerald-700 font-semibold">
                            NDVI: {pt.ndviScore}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top">
                        {pt.photoUrl ? (
                          <img
                            src={pt.photoUrl}
                            alt={pt.locationName}
                            className="w-20 h-14 rounded-lg object-cover border border-emerald-200"
                          />
                        ) : (
                          <span className="text-xs text-slate-400 italic">Tidak ada foto</span>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top max-w-[200px] text-xs space-y-1.5 leading-relaxed">
                        <div className="text-amber-900 font-medium">{pt.vulnerablePests}</div>
                        {pt.recommendedCrops && (
                          <div className="text-teal-800 bg-teal-50/70 border border-teal-100 rounded-lg px-2 py-1 text-[11px]">
                            <strong>Tanaman:</strong> {pt.recommendedCrops}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(pt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(pt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus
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
      )}

      {/* MODAL INPUT / EDIT DATA PUTS & MULTISPEKTRAL */}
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
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {editingPoint
                    ? 'Edit Titik Data Peta Kesehatan'
                    : dataType === 'puts'
                    ? 'Input Data Kesuburan Tanah (PUTS)'
                    : 'Input Data Multispektral / Indeks Vegetasi'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Data akan tampil otomatis sebagai titik berwarna interaktif di Peta Bali.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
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

            <form onSubmit={handleSave} className="space-y-4">
              {/* Pilihan Jenis Data */}
              <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <button
                  type="button"
                  onClick={() => setDataType('puts')}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    dataType === 'puts'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  Metode PUTS (Kesuburan Tanah)
                </button>
                <button
                  type="button"
                  onClick={() => setDataType('multispectral')}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    dataType === 'multispectral'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  Multispektral / Indeks Vegetasi
                </button>
              </div>

              {/* Lokasi, Kecamatan, Kabupaten */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nama Lokasi / Subak <span className="text-emerald-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="Subak Jatiluwih"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Kecamatan <span className="text-emerald-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Contoh: Kec. Penebel"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Kabupaten / Kota
                  </label>
                  <select
                    value={regency}
                    onChange={(e) => setRegency(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    {BALI_REGENCIES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Komoditas Lahan
                  </label>
                  <input
                    type="text"
                    required
                    value={commodity}
                    onChange={(e) => setCommodity(e.target.value)}
                    placeholder="Contoh: Padi Sawah / Kopi Arabika / Jeruk"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Status Kesehatan (Warna Titik)
                  </label>
                  <select
                    value={healthStatus}
                    onChange={(e) => setHealthStatus(e.target.value as CropHealthStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 font-semibold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st === 'Sehat Optimal'
                          ? '🟢 Sehat Optimal (Hijau)'
                          : st === 'Perlu Pemupukan'
                          ? '🟡 Perlu Pemupukan (Kuning)'
                          : '🔴 Waspada Hama (Merah)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Koordinat GPS */}
              <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    Koordinat Titik di Peta Bali <span className="text-emerald-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGetGps}
                    disabled={isLocating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-300 text-xs font-bold cursor-pointer transition-colors"
                  >
                    {isLocating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    <span>Ambil GPS Saya</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-600 block mb-1">Latitude</span>
                    <input
                      type="number"
                      step="any"
                      required
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="-8.36889"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-emerald-200 font-mono text-xs text-emerald-800 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-600 block mb-1">Longitude</span>
                    <input
                      type="number"
                      step="any"
                      required
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="115.13111"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-emerald-200 font-mono text-xs text-emerald-800 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* FIELD KHUSUS PUTS */}
              {dataType === 'puts' ? (
                <div className="space-y-4 rounded-2xl bg-slate-50/80 border border-slate-200 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    Hasil Uji PUTS (Perangkat Uji Tanah Sawah)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        pH Tanah
                      </label>
                      <input
                        type="text"
                        required
                        value={soilPh}
                        onChange={(e) => setSoilPh(e.target.value)}
                        placeholder="6.5 (Netral)"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Kadar N (Nitrogen)
                      </label>
                      <select
                        value={nitrogenLevel}
                        onChange={(e) => setNitrogenLevel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      >
                        {NUTRIENT_OPTIONS.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Kadar P (Phospat)
                      </label>
                      <select
                        value={phosphorusLevel}
                        onChange={(e) => setPhosphorusLevel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      >
                        {NUTRIENT_OPTIONS.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Kadar K (Kalium)
                      </label>
                      <select
                        value={potassiumLevel}
                        onChange={(e) => setPotassiumLevel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      >
                        {NUTRIENT_OPTIONS.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                /* FIELD KHUSUS MULTISPEKTRAL */
                <div className="space-y-4 rounded-2xl bg-slate-50/80 border border-slate-200 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    Data Multispektral / Indeks Vegetasi
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Luas Lahan <span className="text-emerald-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={areaSize}
                        onChange={(e) => setAreaSize(e.target.value)}
                        placeholder="Contoh: 5.5 Hektar"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Usia Tanaman (HST) <span className="text-emerald-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={plantAgeHst}
                        onChange={(e) => setPlantAgeHst(e.target.value)}
                        placeholder="Contoh: 45 HST"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Indeks Vegetasi (NDVI)
                      </label>
                      <input
                        type="text"
                        value={ndviScore}
                        onChange={(e) => setNdviScore(e.target.value)}
                        placeholder="Contoh: 0.78"
                        className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Upload Foto Multispektral */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-1">
                    <div className="w-24 h-16 rounded-xl bg-white border border-emerald-200 overflow-hidden flex items-center justify-center shrink-0">
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt="Preview Multispektral"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Camera className="w-6 h-6 text-emerald-300" />
                      )}
                    </div>
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                          id="ms-photo-upload"
                        />
                        <label
                          htmlFor="ms-photo-upload"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {uploadingPhoto ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{uploadingPhoto ? 'Memproses...' : 'Upload Foto Citra'}</span>
                        </label>
                        {photoUrl && (
                          <button
                            type="button"
                            onClick={() => setPhotoUrl('')}
                            className="px-2.5 py-1.5 rounded-lg bg-white text-red-600 border border-red-200 text-xs font-semibold cursor-pointer"
                          >
                            Hapus Foto
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={photoUrl.startsWith('data:') ? '' : photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="Atau tempel URL foto (https://...)"
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Rekomendasi Dosis Pupuk */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Rekomendasi Dosis Pupuk
                </label>
                <textarea
                  rows={2}
                  value={fertilizerRecommendation}
                  onChange={(e) => setFertilizerRecommendation(e.target.value)}
                  placeholder="Contoh: Urea 200 kg/Ha, SP-36 75 kg/Ha, KCl 75 kg/Ha + POC Subak Pro 2 L/Ha via drone."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Jenis Tanaman Rekomendasi */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-900 mb-1.5">
                  <Leaf className="w-3.5 h-3.5 text-teal-600" />
                  Jenis Tanaman Rekomendasi di Daerah Ini
                </label>
                <input
                  type="text"
                  value={recommendedCrops}
                  onChange={(e) => setRecommendedCrops(e.target.value)}
                  placeholder="Contoh: Padi Inpari 32, Padi Merah Jatiluwih, Kopi Arabika, Jeruk Siam, Kedelai"
                  className="w-full px-4 py-2.5 rounded-xl bg-teal-50/40 focus:bg-white border border-teal-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Jenis Hama yang Rentan & Sering Terjangkit */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 mb-1.5">
                  <Bug className="w-3.5 h-3.5 text-amber-600" />
                  Jenis Hama Rentan &amp; Sering Terjangkit di Daerah Ini{' '}
                  <span className="text-emerald-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={vulnerablePests}
                  onChange={(e) => setVulnerablePests(e.target.value)}
                  placeholder="Contoh: Wereng Batang Cokelat, Penggerek Batang, Walang Sangit, Ulat Grayak"
                  className="w-full px-4 py-2.5 rounded-xl bg-amber-50/40 focus:bg-white border border-amber-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Catatan Tambahan */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Catatan Lapangan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan tambahan kondisi irigasi, cuaca, atau jadwal panen..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 focus:bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Sumber Informasi / Link Referensi */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-emerald-600" />
                    Sumber Informasi &amp; Link Referensi
                  </label>
                  <button
                    type="button"
                    onClick={() => setSources((prev) => [...prev, { label: '', url: '' }])}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Sumber</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {sources.map((src, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={src.label}
                        onChange={(e) =>
                          setSources((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Nama sumber (mis: Permentan 13/2022)"
                        className="sm:col-span-5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="url"
                        value={src.url}
                        onChange={(e) =>
                          setSources((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, url: e.target.value } : item
                            )
                          )
                        }
                        placeholder="https://..."
                        className="sm:col-span-6 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSources((prev) =>
                            prev.length > 1
                              ? prev.filter((_, i) => i !== idx)
                              : [{ label: '', url: '' }]
                          )
                        }
                        aria-label="Hapus sumber"
                        className="sm:col-span-1 p-2 rounded-xl bg-white hover:bg-red-50 text-red-500 border border-slate-200 hover:border-red-200 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-emerald-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingPhoto}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingPoint ? 'Simpan Perubahan' : 'Simpan ke Peta Bali'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
