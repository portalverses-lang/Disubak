/**
 * Sanitasi input teks di sisi klien untuk mencegah injeksi tag HTML/Script
 */
export function sanitizeClientText(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .trim();
}

/**
 * Mengonversi nomor HP format lokal (08xx / +628xx) ke format API WhatsApp (628xx)
 */
export function formatWhatsAppNumber(rawPhone: string): string {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Membuat tautan langsung ke WhatsApp API (wa.me/nomor) dengan pesan pembuka otomatis
 */
export function buildWhatsAppUrl(phone: string, customerName?: string, orderCode?: string): string {
  const formattedPhone = formatWhatsAppNumber(phone);
  const message = customerName
    ? `Halo Bapak/Ibu ${customerName}, kami dari Tim Operasional Disubak ingin mengonfirmasi pesanan penyemprotan lahan Anda${orderCode ? ` (${orderCode})` : ''}.`
    : 'Halo, kami dari Tim Operasional Disubak.';
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Format angka menjadi mata uang Rupiah (contoh: Rp 85.000)
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

/**
 * Membuat tautan WhatsApp untuk pemesanan produk pertanian dari halaman Produk
 */
export function buildProductWhatsAppUrl(
  productName: string,
  price: number,
  unit: string,
  phone = '6281288009900'
): string {
  const formattedPhone = formatWhatsAppNumber(phone);
  const message = `Halo Admin Disubak, saya tertarik memesan produk *${productName}* (${formatRupiah(price)} / ${unit}). Mohon informasi ketersediaan dan cara pemesanannya.`;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Membuat tautan tab baru ke Google Maps dengan pin tepat pada titik koordinat lahan
 */
export function buildGoogleMapsPinUrl(latitude: number | string, longitude: number | string): string {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (isNaN(lat) || isNaN(lng)) return 'https://www.google.com/maps';
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/**
 * Helper Fetch API yang otomatis menyertakan CSRF Token (Double-Submit Cookie) & Credentials
 */
let cachedCsrfToken: string | null = null;

export async function getCsrfToken(forceRefresh = false): Promise<string> {
  if (cachedCsrfToken && !forceRefresh) {
    return cachedCsrfToken;
  }
  const res = await fetch('/api/csrf-token', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await res.json();
  cachedCsrfToken = data.csrfToken || '';
  return cachedCsrfToken || '';
}

export async function secureFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrfToken = await getCsrfToken();
    headers.set('X-CSRF-Token', csrfToken);
  }

  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  // Jika token CSRF kedaluwarsa (403), ambil token baru dan ulangi sekali
  if (response.status === 403 && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const freshToken = await getCsrfToken(true);
    headers.set('X-CSRF-Token', freshToken);
    return fetch(url, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  }

  return response;
}

