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
  isManualPin?: boolean;
}

interface BaliHealthMapProps {
  points: CropHealthPoint[];
  selectedId: string | null;
  onSelectPoint: (point: CropHealthPoint) => void;
  userLocation?: UserGpsLocation | null;
  onUpdateUserLocation?: (loc: UserGpsLocation) => void;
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

function buildCompactHoverTooltipHtml(p: CropHealthPoint): string {
  const c = getMarkerColors(p.healthStatus);
  const typeLabel = p.dataType === 'puts' ? 'PUTS' : 'Multispektral';

  const summaryLine =
    p.dataType === 'puts'
      ? `pH <strong>${escapeHtml(p.soilPh || '-')}</strong> &bull; N:${escapeHtml(p.nitrogenLevel || '-')} P:${escapeHtml(p.phosphorusLevel || '-')} K:${escapeHtml(p.potassiumLevel || '-')}`
      : `Luas <strong>${escapeHtml(p.areaSize || '-')}</strong> &bull; ${escapeHtml(p.plantAgeHst || '-')}${p.ndviScore ? ` &bull; NDVI <strong>${escapeHtml(p.ndviScore)}</strong>` : ''}`;

  return `
    <div style="min-width:205px;max-width:255px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px;">
        <span style="font-size:10px;font-weight:800;text-transform:uppercase;color:#047857;">${escapeHtml(typeLabel)}</span>
        <span style="font-size:10px;font-weight:700;padding:1px 7px;border-radius:999px;background:${c.badgeBg};color:${c.badgeText};border:1px solid ${c.fill}33;">${escapeHtml(p.healthStatus)}</span>
      </div>
      <div style="font-weight:800;font-size:12.5px;color:#0f172a;line-height:1.25;">${escapeHtml(p.locationName)}</div>
      <div style="font-size:10.5px;color:#64748b;margin-top:1px;">${p.district ? `${escapeHtml(p.district)} &bull; ` : ''}${escapeHtml(p.regency)}</div>
      <div style="margin-top:5px;font-size:10.5px;background:#f8fafc;padding:4px 7px;border-radius:6px;border:1px solid #e2e8f0;color:#334155;">
        ${summaryLine}
      </div>
      <div style="margin-top:4px;font-size:10px;color:#059669;font-weight:700;">Klik titik untuk detail lengkap &rarr;</div>
    </div>
  `;
}

export default function BaliHealthMap({
  points,
  selectedId,
  onSelectPoint,
  userLocation = null,
  onUpdateUserLocation,
  nearestPoint = null,
  isLocating = false,
  onRequestLocation,
}: BaliHealthMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const lastFlyKeyRef = useRef<string>('');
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

  // Render marker titik data berwarna & tooltip anti-terpotong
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

      // Tentukan arah tooltip secara dinamis saat mouseover agar TIDAK pernah terpotong di tepi atas/kanan/kiri peta
      marker.on('mouseover', () => {
        const ptPx = map.latLngToContainerPoint([point.latitude, point.longitude]);
        const mapSize = map.getSize();

        let direction: L.Direction = 'top';
        let offset: L.PointExpression = [0, -14];

        if (ptPx.y < 190) {
          direction = 'bottom';
          offset = [0, 14];
        } else if (ptPx.x < 160) {
          direction = 'right';
          offset = [14, 0];
        } else if (ptPx.x > mapSize.x - 160) {
          direction = 'left';
          offset = [-14, 0];
        }

        marker.unbindTooltip();
        marker
          .bindTooltip(buildCompactHoverTooltipHtml(point), {
            direction,
            offset,
            opacity: 1,
            className: 'disubak-map-tooltip',
          })
          .openTooltip();
      });

      marker.on('mouseout', () => {
        marker.closeTooltip();
      });

      marker.on('click', () => {
        marker.closeTooltip();
        onSelectPoint(point);
        map.flyTo([point.latitude, point.longitude], Math.max(map.getZoom(), 12), {
          duration: 0.65,
        });
      });

      marker.addTo(markerGroup);
    });
  }, [points, selectedId, onSelectPoint]);

  // Render marker GPS pengguna (bisa digeser/drag untuk presisi sawah yang tepat!)
  useEffect(() => {
    const userLayer = userLayerRef.current;
    const map = mapRef.current;
    if (!userLayer || !map) return;

    userLayer.clearLayers();
    if (!userLocation) return;

    const { latitude, longitude, accuracy, isManualPin } = userLocation;

    if (accuracy && accuracy > 0 && !isManualPin) {
      L.circle([latitude, longitude], {
        radius: Math.min(accuracy, 1200),
        color: '#2563eb',
        weight: 1.5,
        fillColor: '#3b82f6',
        fillOpacity: 0.12,
      }).addTo(userLayer);
    }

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
        <div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;cursor:grab;">
          <span style="position:absolute;inset:-8px;border-radius:999px;background:rgba(37,99,235,0.28);"></span>
          <span style="position:relative;width:18px;height:18px;border-radius:999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 2px 10px rgba(37,99,235,0.65);"></span>
        </div>
      `,
      className: 'disubak-user-gps-marker',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    const userMarker = L.marker([latitude, longitude], {
      icon: userIcon,
      draggable: true,
      zIndexOffset: 1000,
    });

    userMarker.bindTooltip(
      `<div style="font-size:11.5px;">
        <div style="font-weight:800;color:#1d4ed8;">${isManualPin ? 'Pin Lokasi Lahan Anda' : 'Posisi GPS Anda'}</div>
        <div style="font-family:monospace;font-size:10.5px;color:#334155;margin-top:2px;">${latitude.toFixed(5)}, ${longitude.toFixed(5)}</div>
        <div style="font-size:10px;color:#059669;margin-top:3px;font-weight:600;">Geser pin biru ini ke petak sawah Anda agar lebih akurat</div>
      </div>`,
      {
        direction: 'bottom',
        offset: [0, 14],
        opacity: 1,
        className: 'disubak-map-tooltip',
      }
    );

    userMarker.on('dragend', () => {
      const pos = userMarker.getLatLng();
      if (onUpdateUserLocation) {
        onUpdateUserLocation({
          latitude: Number(pos.lat.toFixed(6)),
          longitude: Number(pos.lng.toFixed(6)),
          accuracy: 5,
          isManualPin: true,
        });
      }
    });

    userMarker.addTo(userLayer);

    // Hanya flyTo saat lokasi GPS pertama kali terdeteksi (bukan setiap drag kecil)
    const flyKey = `${isManualPin ? 'manual' : 'gps'}-${latitude.toFixed(3)}-${longitude.toFixed(3)}`;
    if (!isManualPin && lastFlyKeyRef.current !== flyKey) {
      lastFlyKeyRef.current = flyKey;
      map.flyTo([latitude, longitude], 12, { duration: 0.75 });
    }
  }, [userLocation, nearestPoint, onUpdateUserLocation]);

  const handleResetView = () => {
    mapRef.current?.flyTo(BALI_CENTER, BALI_DEFAULT_ZOOM, { duration: 0.7 });
  };

  return (
    <div className="relative w-full h-[380px] sm:h-[480px] lg:h-[620px] rounded-2xl overflow-hidden border border-emerald-200 shadow-md shadow-emerald-950/5 bg-emerald-50">
      <div ref={containerRef} className="w-full h-full" />

      {/* Kontrol Gaya Peta, Tombol GPS Saya & Reset Zoom (Responsif Mobile & Desktop) */}
      <div className="absolute top-2.5 right-2.5 z-[400] flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 max-w-[calc(100%-56px)]">
        {onRequestLocation && (
          <button
            type="button"
            onClick={onRequestLocation}
            disabled={isLocating}
            title="Deteksi lokasi GPS saya dan rangkum kondisi lahan terdekat"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-bold shadow-md cursor-pointer transition-colors disabled:opacity-60"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span>{isLocating ? 'GPS...' : 'Lokasi Saya'}</span>
          </button>
        )}

        <div className="inline-flex rounded-xl bg-white/95 backdrop-blur-md border border-emerald-200 p-0.5 sm:p-1 shadow-md">
          <button
            type="button"
            onClick={() => setMapStyle('hybrid')}
            className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              mapStyle === 'hybrid'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Satelit</span>
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('street')}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              mapStyle === 'street'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            Jalan
          </button>
        </div>

        <button
          type="button"
          onClick={handleResetView}
          title="Reset tampilan ke seluruh Pulau Bali"
          className="p-1.5 sm:p-2 rounded-xl bg-white/95 hover:bg-emerald-50 text-slate-700 border border-emerald-200 shadow-md cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>

      {/* Legenda Ringkas di Bawah Kiri Peta */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto z-[400] bg-white/95 backdrop-blur-md border border-emerald-200 rounded-xl px-3 py-1.5 shadow-md text-[10px] sm:text-[11px] font-semibold text-slate-700 flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="inline-flex items-center gap-1">
          <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white text-[8px] font-extrabold inline-flex items-center justify-center">
            P
          </span>
          PUTS
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-3.5 h-3.5 rounded bg-emerald-600 text-white text-[8px] font-extrabold inline-flex items-center justify-center">
            M
          </span>
          Multispektral
        </span>
        <span className="text-slate-300 hidden sm:inline">|</span>
        <span className="inline-flex items-center gap-1 text-emerald-700">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          Sehat
        </span>
        <span className="inline-flex items-center gap-1 text-amber-700">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Perlu Pupuk
        </span>
        <span className="inline-flex items-center gap-1 text-rose-700">
          <span className="w-2 h-2 rounded-full bg-rose-600" />
          Waspada Hama
        </span>
        {userLocation && (
          <span className="inline-flex items-center gap-1 text-blue-700">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            Pin Anda
          </span>
        )}
      </div>
    </div>
  );
}
