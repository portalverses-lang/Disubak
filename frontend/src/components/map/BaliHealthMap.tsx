'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, RotateCcw, Navigation, Loader2 } from 'lucide-react';
import { CropHealthPoint } from '@/types';

export interface UserGpsLocation {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

interface BaliHealthMapProps {
  points: CropHealthPoint[];
  selectedId: string | null;
  onSelectPoint: (point: CropHealthPoint) => void;
  userLocation?: UserGpsLocation | null;
  nearestPoint?: CropHealthPoint | null;
  isLocating?: boolean;
  onRequestLocation?: () => void;
}

type MapStyle = 'hybrid' | 'street';

const BALI_CENTER: [number, number] = [-8.4095, 115.22];
const BALI_DEFAULT_ZOOM = 11;

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getMarkerColors(status: CropHealthPoint['healthStatus']) {
  if (status === 'Sehat Optimal') {
    return {
      fill: '#059669',
      ring: 'rgba(16, 185, 129, 0.32)',
      badgeBg: '#ecfdf5',
      badgeText: '#047857',
    };
  }
  if (status === 'Perlu Pemupukan') {
    return {
      fill: '#d97706',
      ring: 'rgba(245, 158, 11, 0.34)',
      badgeBg: '#fffbeb',
      badgeText: '#b45309',
    };
  }
  return {
    fill: '#e11d48',
    ring: 'rgba(225, 29, 72, 0.34)',
    badgeBg: '#fff1f2',
    badgeText: '#be123c',
  };
}

function buildHoverTooltipHtml(p: CropHealthPoint): string {
  const c = getMarkerColors(p.healthStatus);
  const typeLabel = p.dataType === 'puts' ? 'PUTS (Kesuburan Tanah)' : 'Multispektral / Vegetasi';

  const metricsHtml =
    p.dataType === 'puts'
      ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:6px;font-size:11px;background:#f8fafc;padding:6px 8px;border-radius:8px;border:1px solid #e2e8f0;">
          <div><span style="color:#64748b;">pH:</span> <strong>${escapeHtml(p.soilPh || '-')}</strong></div>
          <div><span style="color:#64748b;">N:</span> <strong>${escapeHtml(p.nitrogenLevel || '-')}</strong></div>
          <div><span style="color:#64748b;">P:</span> <strong>${escapeHtml(p.phosphorusLevel || '-')}</strong></div>
          <div><span style="color:#64748b;">K:</span> <strong>${escapeHtml(p.potassiumLevel || '-')}</strong></div>
        </div>`
      : `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:6px;font-size:11px;background:#f8fafc;padding:6px 8px;border-radius:8px;border:1px solid #e2e8f0;">
          <div><span style="color:#64748b;">Luas:</span> <strong>${escapeHtml(p.areaSize || '-')}</strong></div>
          <div><span style="color:#64748b;">Usia:</span> <strong>${escapeHtml(p.plantAgeHst || '-')}</strong></div>
          ${p.ndviScore ? `<div style="grid-column:span 2;"><span style="color:#64748b;">Indeks Vegetasi (NDVI):</span> <strong style="color:#047857;">${escapeHtml(p.ndviScore)}</strong></div>` : ''}
        </div>`;

  const cropsHtml = p.recommendedCrops
    ? `<div style="margin-top:5px;font-size:11px;line-height:1.35;">
        <span style="color:#047857;font-weight:700;">Tanaman Rekomendasi:</span>
        <span style="color:#334155;">${escapeHtml(p.recommendedCrops)}</span>
      </div>`
    : '';

  return `
    <div style="min-width:225px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#047857;">${escapeHtml(typeLabel)}</span>
        <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:${c.badgeBg};color:${c.badgeText};border:1px solid ${c.fill}33;">${escapeHtml(p.healthStatus)}</span>
      </div>
      <div style="font-weight:800;font-size:13px;color:#0f172a;line-height:1.25;">${escapeHtml(p.locationName)}</div>
      <div style="font-size:11px;color:#64748b;margin-top:1px;">${p.district ? `${escapeHtml(p.district)} &bull; ` : ''}${escapeHtml(p.regency)} &bull; ${escapeHtml(p.commodity)}</div>
      ${metricsHtml}
      ${cropsHtml}
      <div style="margin-top:5px;font-size:11px;line-height:1.35;">
        <span style="color:#b45309;font-weight:700;">Hama Rentan:</span>
        <span style="color:#334155;">${escapeHtml(p.vulnerablePests)}</span>
      </div>
      <div style="margin-top:6px;font-size:10px;color:#059669;font-weight:600;">Klik titik untuk detail lengkap &rarr;</div>
    </div>
  `;
}

export default function BaliHealthMap({
  points,
  selectedId,
  onSelectPoint,
  userLocation = null,
  nearestPoint = null,
  isLocating = false,
  onRequestLocation,
}: BaliHealthMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const [mapStyle, setMapStyle] = useState<MapStyle>('hybrid');

  // Inisialisasi peta Leaflet sekali
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: BALI_CENTER,
      zoom: BALI_DEFAULT_ZOOM,
      minZoom: 8,
      maxZoom: 18,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    tileGroupRef.current = L.layerGroup().addTo(map);
    markerGroupRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileGroupRef.current = null;
      markerGroupRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  // Ganti layer peta (Satelit Hybrid vs Peta Jalan OpenStreetMap)
  useEffect(() => {
    const tileGroup = tileGroupRef.current;
    if (!tileGroup) return;

    tileGroup.clearLayers();

    if (mapStyle === 'hybrid') {
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
          maxZoom: 18,
        }
      ).addTo(tileGroup);

      L.tileLayer(
        'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          opacity: 0.9,
        }
      ).addTo(tileGroup);
    } else {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(tileGroup);
    }
  }, [mapStyle]);

  // Render marker titik data berwarna & tooltip hover interaktif
  useEffect(() => {
    const markerGroup = markerGroupRef.current;
    const map = mapRef.current;
    if (!markerGroup || !map) return;

    markerGroup.clearLayers();

    points.forEach((point) => {
      const colors = getMarkerColors(point.healthStatus);
      const isSelected = point.id === selectedId;
      const isMultispectral = point.dataType === 'multispectral';

      const size = isSelected ? 26 : 20;
      const iconHtml = `
        <div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;inset:-6px;border-radius:999px;background:${colors.ring};${isSelected ? 'transform:scale(1.25);' : ''}"></span>
          <span style="position:relative;width:${size}px;height:${size}px;border-radius:${isMultispectral ? '6px' : '999px'};background:${colors.fill};border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:10px;font-weight:800;">
            ${isMultispectral ? 'M' : 'P'}
          </span>
        </div>
      `;

      const icon = L.divIcon({
        html: iconHtml,
        className: 'disubak-custom-marker',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([point.latitude, point.longitude], { icon });

      marker.bindTooltip(buildHoverTooltipHtml(point), {
        direction: 'top',
        offset: [0, -14],
        opacity: 1,
        className: 'disubak-map-tooltip',
      });

      marker.on('click', () => {
        onSelectPoint(point);
        map.flyTo([point.latitude, point.longitude], Math.max(map.getZoom(), 12), {
          duration: 0.65,
        });
      });

      marker.addTo(markerGroup);
    });
  }, [points, selectedId, onSelectPoint]);

  // Render marker GPS lokasi pengguna (titik biru ala Google Maps + garis ke referensi terdekat)
  useEffect(() => {
    const userLayer = userLayerRef.current;
    const map = mapRef.current;
    if (!userLayer || !map) return;

    userLayer.clearLayers();
    if (!userLocation) return;

    const { latitude, longitude, accuracy } = userLocation;

    // Lingkaran radius akurasi GPS halus
    if (accuracy && accuracy > 0) {
      L.circle([latitude, longitude], {
        radius: Math.min(accuracy, 1500),
        color: '#2563eb',
        weight: 1.5,
        fillColor: '#3b82f6',
        fillOpacity: 0.14,
      }).addTo(userLayer);
    }

    // Garis putus-putus ke titik referensi pengamatan terdekat
    if (nearestPoint) {
      L.polyline(
        [
          [latitude, longitude],
          [nearestPoint.latitude, nearestPoint.longitude],
        ],
        {
          color: '#2563eb',
          weight: 2.5,
          dashArray: '6 6',
          opacity: 0.8,
        }
      ).addTo(userLayer);
    }

    const userIcon = L.divIcon({
      html: `
        <div style="position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;">
          <span style="position:absolute;inset:-8px;border-radius:999px;background:rgba(37,99,235,0.28);"></span>
          <span style="position:relative;width:16px;height:16px;border-radius:999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 2px 10px rgba(37,99,235,0.6);"></span>
        </div>
      `,
      className: 'disubak-user-gps-marker',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const userMarker = L.marker([latitude, longitude], { icon: userIcon, zIndexOffset: 1000 });
    userMarker.bindTooltip(
      `<div style="font-size:12px;">
        <div style="font-weight:800;color:#1d4ed8;">Posisi GPS Anda</div>
        <div style="font-family:monospace;font-size:11px;color:#334155;margin-top:2px;">${latitude.toFixed(5)}, ${longitude.toFixed(5)}</div>
        ${accuracy ? `<div style="font-size:10px;color:#64748b;margin-top:2px;">Akurasi GPS ±${accuracy} meter</div>` : ''}
      </div>`,
      {
        direction: 'top',
        offset: [0, -12],
        opacity: 1,
        className: 'disubak-map-tooltip',
      }
    );
    userMarker.addTo(userLayer);

    // Fokus peta ke lokasi pengguna (atau muat pengguna + titik terdekat jika dekat)
    map.flyTo([latitude, longitude], 12, { duration: 0.8 });
  }, [userLocation, nearestPoint]);

  const handleResetView = () => {
    mapRef.current?.flyTo(BALI_CENTER, BALI_DEFAULT_ZOOM, { duration: 0.7 });
  };

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] rounded-2xl overflow-hidden border border-emerald-200 shadow-inner bg-emerald-50">
      <div ref={containerRef} className="w-full h-full" />

      {/* Kontrol Gaya Peta, Tombol GPS Saya & Reset Zoom */}
      <div className="absolute top-3 right-3 z-[400] flex flex-wrap items-center justify-end gap-2">
        {onRequestLocation && (
          <button
            type="button"
            onClick={onRequestLocation}
            disabled={isLocating}
            title="Deteksi lokasi GPS saya dan rangkum kondisi lahan terdekat"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md cursor-pointer transition-colors disabled:opacity-60"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span>{isLocating ? 'Mencari GPS...' : 'Lokasi Saya'}</span>
          </button>
        )}

        <div className="inline-flex rounded-xl bg-white/95 backdrop-blur-md border border-emerald-200 p-1 shadow-md">
          <button
            type="button"
            onClick={() => setMapStyle('hybrid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mapStyle === 'hybrid'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Satelit</span>
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('street')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mapStyle === 'street'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            Peta Jalan
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetView}
          title="Reset tampilan ke seluruh Pulau Bali"
          className="p-2 rounded-xl bg-white/95 hover:bg-emerald-50 text-slate-700 border border-emerald-200 shadow-md cursor-pointer transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Legenda Mengambang di Bawah Kiri Peta */}
      <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-md border border-emerald-200 rounded-xl px-3.5 py-2 shadow-md text-[11px] font-semibold text-slate-700 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[9px] font-extrabold inline-flex items-center justify-center">
            P
          </span>
          PUTS
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-emerald-600 text-white text-[9px] font-extrabold inline-flex items-center justify-center">
            M
          </span>
          Multispektral
        </span>
        <span className="text-slate-300">|</span>
        <span className="inline-flex items-center gap-1 text-emerald-700">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          Sehat
        </span>
        <span className="inline-flex items-center gap-1 text-amber-700">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          Perlu Pupuk
        </span>
        <span className="inline-flex items-center gap-1 text-rose-700">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
          Waspada Hama
        </span>
        {userLocation && (
          <>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 text-blue-700">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              GPS Anda
            </span>
          </>
        )}
      </div>
    </div>
  );
}
