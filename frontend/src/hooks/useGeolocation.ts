'use client';

import { useState, useCallback } from 'react';

export interface GeolocationResult {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface UseGeolocationReturn {
  isLoading: boolean;
  error: string | null;
  coords: GeolocationResult | null;
  getCurrentLocation: (onSuccess?: (result: GeolocationResult) => void) => void;
  clearError: () => void;
}

/**
 * Custom Hook Geolocation API untuk mengambil Titik Koordinat Lahan Pertanian.
 * Catatan Keamanan Browser: Geolocation API mewajibkan protokol HTTPS (atau localhost).
 */
export function useGeolocation(): UseGeolocationReturn {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<GeolocationResult | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const getCurrentLocation = useCallback((onSuccess?: (result: GeolocationResult) => void) => {
    setError(null);

    if (typeof window === 'undefined') return;

    // 1. Validasi Secure Context (HTTPS atau localhost)
    if (!window.isSecureContext) {
      setError(
        'Fitur GPS diblokir oleh browser karena koneksi belum menggunakan HTTPS (Secure Context). Pastikan mengakses melalui https:// atau localhost.'
      );
      return;
    }

    // 2. Validasi dukungan Geolocation API pada browser
    if (!('geolocation' in navigator)) {
      setError('Perangkat atau browser Anda tidak mendukung fitur GPS Geolocation.');
      return;
    }

    setIsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position: GeolocationPosition) => {
        const result: GeolocationResult = {
          latitude: Number(position.coords.latitude.toFixed(7)),
          longitude: Number(position.coords.longitude.toFixed(7)),
          accuracy: Math.round(position.coords.accuracy),
        };
        setCoords(result);
        setIsLoading(false);
        if (onSuccess) {
          onSuccess(result);
        }
      },
      (geoError: GeolocationPositionError) => {
        setIsLoading(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError(
              'Izin akses lokasi ditolak. Mohon izinkan akses Lokasi/GPS pada pengaturan browser Anda atau ketik koordinat secara manual.'
            );
            break;
          case geoError.POSITION_UNAVAILABLE:
            setError(
              'Sinyal GPS tidak ditemukan. Pastikan GPS perangkat Anda aktif dan berada di area terbuka.'
            );
            break;
          case geoError.TIMEOUT:
            setError('Waktu pencarian sinyal GPS habis. Silakan coba klik ulang tombol lokasi.');
            break;
          default:
            setError('Gagal mengambil titik koordinat lokasi Anda saat ini.');
            break;
        }
      },
      {
        enableHighAccuracy: true, // Gunakan chip GPS presisi tinggi untuk titik lahan pertanian
        timeout: 15000,           // Batas tunggu 15 detik
        maximumAge: 0,            // Jangan gunakan cache lokasi lama
      }
    );
  }, []);

  return {
    isLoading,
    error,
    coords,
    getCurrentLocation,
    clearError,
  };
}

