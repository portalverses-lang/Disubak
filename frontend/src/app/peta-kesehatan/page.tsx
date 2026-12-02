'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import BookingModal from '@/components/landing/BookingModal';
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
} from 'lucide-react';
import { formatWhatsAppNumber } from '@/utils/security';

type HealthStatus = 'Sehat Optimal' | 'Perlu Pemupukan' | 'Waspada Hama';

interface BaliRegionData {
  id: string;
  name: string;
  subakArea: string;
  commodity: string;
  monitoredHa: string;
  ndviScore: number;
  status: HealthStatus;
  lastUpdated: string;
  fertilizerRec: string;
  pestRec: string;
  postHarvestNote: string;
  // Koordinat titik pada SVG peta Bali (viewBox 0 0 600 340)
  cx: number;
  cy: number;
}

const BALI_REGIONS: BaliRegionData[] = [
  {
    id: 'tabanan',
    name: 'Kab. Tabanan',
    subakArea: 'Subak Jatiluwih & Penebel',
    commodity: 'Padi Sawah Terasering & Padi Merah',
    monitoredHa: '4.250 Ha',
    ndviScore: 0.84,
    status: 'Sehat Optimal',
    lastUpdated: 'Update Real-Time • Hari ini',
    fertilizerRec:
      'Pertahankan pemupukan berimbang: Pupuk Organik Cair Subak Pro (2 L/Ha via drone) untuk menjaga fase pengisian bulir optimal.',
    pestRec:
      'Tekanan hama rendah. Lakukan monitoring rutin wereng cokelat & penggerek batang setiap 10 hari di blok hilir.',
    postHarvestNote:
      'Estimasi panen serentak 3–4 minggu lagi. Siap koordinasi pasca panen & skema Yarnen B2B dengan Pekaseh Subak.',
    cx: 245,
    cy: 185,
  },
  {
    id: 'gianyar',
    name: 'Kab. Gianyar',
    subakArea: 'Subak Tegallalang & Tampaksiring',
    commodity: 'Padi Sawah & Palawija',
    monitoredHa: '2.890 Ha',
    ndviScore: 0.62,
    status: 'Perlu Pemupukan',
    lastUpdated: 'Update Real-Time • Hari ini',
    fertilizerRec:
      'Terdeteksi defisiensi nitrogen ringan pada 18% petak vegetatif. Rekomendasi: NPK 16-16-16 susulan + Pupuk Organik Cair (2,5 L/Ha) via penyemprotan drone.',
    pestRec:
      'Indikasi awal ulat penggulung daun di beberapa blok utara. Disarankan aplikasi biopestisida nabati preventif pada pagi hari.',
    postHarvestNote:
      'Penjadwalan penyemprotan kolektif per subak dapat menekan biaya operasional hingga 35%.',
    cx: 350,
    cy: 190,
  },
  {
    id: 'bangli',
    name: 'Kab. Bangli',
    subakArea: 'Dataran Tinggi Kintamani',
    commodity: 'Kopi Arabika Kintamani & Jeruk Siam',
    monitoredHa: '3.410 Ha',
    ndviScore: 0.54,
    status: 'Waspada Hama',
    lastUpdated: 'Update Real-Time • Hari ini',
    fertilizerRec:
      'Tambahkan nutrisi mikro (Kalium & Boron) melalui semprotan daun presisi untuk mendukung pembungaan kopi dan pembesaran buah jeruk.',
    pestRec:
      'Waspada serangan kutu daun (aphids) pada jeruk dan penggerek buah kopi (PBKo). Rekomendasi segera jadwalkan drone sprayer biopestisida secara terukur.',
    postHarvestNote:
      'Pengendalian dini mencegah penurunan mutu buah jeruk & biji kopi saat panen raya.',
    cx: 375,
    cy: 130,
  },
  {
    id: 'badung',
    name: 'Kab. Badung',
    subakArea: 'Subak Mengwi & Abiansemal',
    commodity: 'Padi Sawah Irigasi Teknis',
    monitoredHa: '2.180 Ha',
    ndviScore: 0.81,
    status: 'Sehat Optimal',
    lastUpdated: 'Update Real-Time • Hari ini',
    fertilizerRec:
      'Kondisi klorofil daun merata. Lanjutkan jadwal nutrisi fase generatif dosis standar agar bulir padat dan seragam.',
    pestRec:
      'Bebas serangan OPT mayor. Tetap jaga sanitasi pematang dan lakukan pemantauan mingguan berbasis citra drone.',
    postHarvestNote:
      'Kualitas gabah diproyeksikan tinggi; cocok untuk kemitraan offtaker pasca panen Subak.',
    cx: 295,
    cy: 215,
  },
  {
    id: 'buleleng',
    name: 'Kab. Buleleng',
    subakArea: 'Busungbiu, Munduk & Seririt',
    commodity: 'Kopi Robusta, Padi & Hortikultura',
    monitoredHa: '3.680 Ha',
    ndviScore: 0.65,
    status: 'Perlu Pemupukan',
    lastUpdated: 'Update Real-Time • Hari ini',
    fertilizerRec:
      'Kelembapan kanopi bervariasi di lereng perbukitan. Rekomendasi pemupukan cair berpresisi tinggi via drone agar menjangkau area terjal secara merata.',
    pestRec:
      'Pantau potensi jamur daun (karat daun) pada kebun kopi akibat kabut pagi yang tinggi.',
    postHarvestNote:
      'Akses lahan berbukit sangat terbantu efisiensi waktu drone sprayer dibandingkan semprot manual.',
    cx: 255,
    cy: 95,
  },
  {
    id: 'karangasem',
    name: 'Kab. Karangasem',
    subakArea: 'Subak Sidemen & Rendang',
    commodity: 'Padi Sawah Terasering & Salak',
    monitoredHa: '1.940 Ha',
    ndviScore: 0.79,
    status: 'Sehat Optimal',
    lastUpdated: 'Update Real-Time • Hari ini',
    fertilizerRec:
      'Kesehatan tajuk baik. Gunakan pupuk hayati cair dosis pemeliharaan untuk menjaga keseimbangan unsur hara tanah vulkanik.',
    pestRec:
      'Risiko hama terkendali. Disarankan pemantauan rutin pada transisi musim hujan.',
    postHarvestNote:
      'Siap integrasi pencatatan hasil panen digital bersama pengurus Subak Sidemen.',
    cx: 455,
    cy: 165,
  },
];

function getStatusStyles(status: HealthStatus) {
  if (status === 'Sehat Optimal') {
    return {
      pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: '#059669',
      ring: '#a7f3d0',
      icon: CheckCircle2,
    };
  }
  if (status === 'Perlu Pemupukan') {
    return {
      pill: 'bg-amber-50 text-amber-800 border-amber-200',
      dot: '#d97706',
      ring: '#fde68a',
      icon: AlertTriangle,
    };
  }
  return {
    pill: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: '#e11d48',
    ring: '#fecdd3',
    icon: ShieldAlert,
  };
}

export default function CropHealthMapPage() {
  const [selectedId, setSelectedId] = useState<string>('tabanan');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const selected = BALI_REGIONS.find((r) => r.id === selectedId) || BALI_REGIONS[0];
  const st = getStatusStyles(selected.status);
  const StatusIcon = st.icon;

  const b2bWaUrl = `https://wa.me/${formatWhatsAppNumber('6281288009900')}?text=${encodeURIComponent(
    'Halo Tim DiSubak (Digital Subak), kami tertarik berdiskusi mengenai akses Data Kesehatan Tanaman Real-Time Bali / Kemitraan B2B Manajemen Subak (Yarnen).'
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar onOpenBookingModal={() => setIsBookingModalOpen(true)} />

      <main className="flex-1 pt-28 pb-20">
        {/* Header Seksi */}
        <section className="bg-gradient-to-b from-emerald-50/80 via-emerald-50/30 to-white pb-12 pt-6 border-b border-emerald-100/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-widest mb-4">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              DiSubak Crop Health Intelligence &bull; Bali
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Peta Kesehatan Tanaman{' '}
              <span className="text-emerald-600">Wilayah Bali</span>
            </h1>
            <p className="mt-4 text-slate-600 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed">
              Pantau kondisi kesehatan lahan pertanian di berbagai sentra Subak &amp; perkebunan
              Bali secara visual, lengkap dengan <strong>rekomendasi pemupukan</strong>,{' '}
              <strong>pengendalian hama-penyakit (OPT)</strong>, serta layanan{' '}
              <strong>data kesehatan tanaman real-time</strong> untuk keberlanjutan budidaya hingga
              pasca panen.
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
          {/* Grid Interaktif: Peta Bali (Kiri) + Panel Analisis & Rekomendasi (Kanan) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Kolom Kiri: Peta Interaktif Bali */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-emerald-100 shadow-lg shadow-emerald-950/5 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    Peta Pemantauan Subak &amp; Lahan Bali
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Klik titik wilayah pada peta atau tombol kabupaten di bawah untuk melihat
                    rekomendasi budidaya.
                  </p>
                </div>

                {/* Legenda Status */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                    Sehat
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Perlu Pupuk
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                    Waspada Hama
                  </span>
                </div>
              </div>

              {/* Kanvas SVG Peta Bali */}
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50/70 via-sky-50/40 to-emerald-50/60 border border-emerald-100 p-4 overflow-hidden">
                <svg
                  viewBox="0 0 600 340"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="Peta Kesehatan Tanaman Bali"
                >
                  {/* Grid koordinat halus */}
                  <defs>
                    <pattern id="bali-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path
                        d="M 30 0 L 0 0 0 30"
                        fill="none"
                        stroke="#10b981"
                        strokeOpacity="0.08"
                        strokeWidth="1"
                      />
                    </pattern>
                    <linearGradient id="bali-island" x1="60" y1="60" x2="540" y2="290" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#d1fae5" />
                      <stop offset="50%" stopColor="#a7f3d0" />
                      <stop offset="100%" stopColor="#6ee7b7" />
                    </linearGradient>
                  </defs>
                  <rect width="600" height="340" fill="url(#bali-grid)" rx="16" />

                  {/* Siluet Pulau Bali (stylized clean geographic contour) */}
                  <path
                    d="M65,145 C85,115 130,95 190,85 C245,75 305,65 365,85 C425,105 495,125 535,165 C550,180 545,205 515,215 C475,228 430,225 390,235 C355,245 335,265 322,295 C312,312 288,315 280,295 C272,272 285,252 270,238 C235,220 185,208 135,195 C95,185 55,168 65,145 Z"
                    fill="url(#bali-island)"
                    stroke="#059669"
                    strokeWidth="2.5"
                    strokeOpacity="0.45"
                  />
                  {/* Nusa Penida kecil */}
                  <path
                    d="M420,265 C440,255 468,262 475,280 C480,295 458,308 438,300 C420,294 410,275 420,265 Z"
                    fill="#d1fae5"
                    stroke="#059669"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                  />

                  {/* Garis kontur pegunungan tengah Bali */}
                  <path
                    d="M170,130 C230,115 310,110 385,128 C435,140 475,155 505,172"
                    fill="none"
                    stroke="#047857"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                    strokeOpacity="0.3"
                  />

                  {/* Titik Wilayah Interaktif */}
                  {BALI_REGIONS.map((region) => {
                    const styles = getStatusStyles(region.status);
                    const isSelected = region.id === selected.id;
                    return (
                      <g
                        key={region.id}
                        onClick={() => setSelectedId(region.id)}
                        className="cursor-pointer"
                      >
                        {isSelected && (
                          <circle
                            cx={region.cx}
                            cy={region.cy}
                            r="22"
                            fill={styles.ring}
                            fillOpacity="0.7"
                          />
                        )}
                        <circle
                          cx={region.cx}
                          cy={region.cy}
                          r={isSelected ? 11 : 8}
                          fill={styles.dot}
                          stroke="#ffffff"
                          strokeWidth="3"
                        />
                        <text
                          x={region.cx}
                          y={region.cy - 16}
                          textAnchor="middle"
                          fontSize={isSelected ? '12' : '11'}
                          fontWeight={isSelected ? '800' : '700'}
                          fill="#0f172a"
                        >
                          {region.name.replace('Kab. ', '')}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Tombol Cepat Pilih Wilayah */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {BALI_REGIONS.map((region) => {
                  const active = region.id === selected.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setSelectedId(region.id)}
                      className={`px-3.5 py-2.5 rounded-xl text-left text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 hover:bg-emerald-50 text-slate-700 border-slate-200 hover:border-emerald-200'
                      }`}
                    >
                      <span className="block truncate">{region.name}</span>
                      <span
                        className={`block text-[11px] font-medium truncate mt-0.5 ${
                          active ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        NDVI {region.ndviScore.toFixed(2)} &bull; {region.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kolom Kanan: Panel Analisis & Rekomendasi Pemupukan / Hama */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-emerald-200 shadow-xl shadow-emerald-950/5 p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-emerald-100">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <MapPin className="w-3.5 h-3.5" />
                    {selected.subakArea}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-slate-900 mt-1">
                    {selected.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{selected.lastUpdated}</p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${st.pill}`}
                >
                  <StatusIcon className="w-3.5 h-3.5" />
                  {selected.status}
                </span>
              </div>

              {/* Metrik Ringkas Wilayah */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Indeks Kesehatan (NDVI)
                  </span>
                  <span className="text-2xl font-extrabold text-emerald-700 mt-0.5 block">
                    {selected.ndviScore.toFixed(2)}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Luas Lahan Terpantau
                  </span>
                  <span className="text-2xl font-extrabold text-slate-900 mt-0.5 block">
                    {selected.monitoredHa}
                  </span>
                </div>
              </div>

              <div className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2.5 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Komoditas Utama: {selected.commodity}</span>
              </div>

              {/* Rekomendasi Pemupukan */}
              <div className="space-y-2 p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-emerald-600" />
                  Rekomendasi Pemupukan
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {selected.fertilizerRec}
                </p>
              </div>

              {/* Rekomendasi Pengendalian Hama & Penyakit */}
              <div className="space-y-2 p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Bug className="w-4 h-4 text-amber-600" />
                  Pengendalian Hama &amp; Penyakit (OPT)
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {selected.pestRec}
                </p>
              </div>

              {/* Catatan Pasca Panen & Sustainability */}
              <p className="text-xs text-slate-500 leading-relaxed">
                <strong className="text-slate-700">Dukungan Pasca Panen:</strong>{' '}
                {selected.postHarvestNote}
              </p>

              {/* Tombol Aksi Langsung */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setIsBookingModalOpen(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                >
                  <span>Pesan Drone Sprayer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href="/produk"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-sm transition-all"
                >
                  <Package className="w-4 h-4 text-emerald-600" />
                  <span>Lihat Pupuk</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Banner Kemitraan Data Kesehatan Tanaman Real-Time & Yarnen B2B Subak */}
          <section className="rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-8 sm:p-12 text-white shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider">
                  <Database className="w-3.5 h-3.5" />
                  Layanan Data B2B &amp; Kemitraan Manajemen Subak
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
                  Akses Data Kesehatan Tanaman Real-Time Bali &amp; Program Yarnen B2B
                </h2>
                <p className="text-emerald-50 text-sm sm:text-base leading-relaxed">
                  <strong>DiSubak</strong> membuka kemitraan akses <em>real-time crop health data</em>{' '}
                  bagi pelaku agribisnis, produsen pupuk, lembaga riset, dan pemerintah daerah.
                  Khusus untuk <strong>Manajemen Subak &amp; Kelompok Tani (B2B)</strong>, tersedia
                  fasilitas <strong>Yarnen (Bayar Setelah Panen)</strong> terintegrasi dari tahap
                  budidaya hingga pasca panen.
                </p>

                <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm font-semibold text-emerald-100">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-300" />
                    Yarnen Khusus B2B via Manajemen Subak
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-300" />
                    API &amp; Laporan NDVI Real-Time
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
