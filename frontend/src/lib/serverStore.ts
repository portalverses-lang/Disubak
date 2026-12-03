import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import {
  AdminRole,
  AdminUser,
  CropHealthPoint,
  LandUnitName,
  OrderItem,
  OrderStatus,
  ProductItem,
} from '@/types';
import { convertToSquareMeters } from '@/utils/landUnits';
import { formatWhatsAppNumber } from '@/utils/security';

const JWT_SECRET =
  process.env.JWT_SECRET || 'disubak_super_secret_jwt_key_change_in_production_2026_secure';
const CSRF_SECRET =
  process.env.CSRF_SECRET || 'disubak_csrf_hmac_secret_key_change_in_production_2026_secure';

export const JWT_COOKIE_NAME = 'disubak_admin_token';
export const CSRF_COOKIE_NAME = 'disubak_csrf_secret';

interface StoredAdmin extends AdminUser {
  passwordHash: string;
  salt: string;
}

interface DatabaseSchema {
  admins: StoredAdmin[];
  orders: OrderItem[];
  products: ProductItem[];
  cropHealthPoints: CropHealthPoint[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'disubak-db.json');

/**
 * Hashing password aman menggunakan PBKDF2-SHA512 (100.000 iterasi)
 */
export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const computed = hashPassword(password, salt).hash;
  const a = Buffer.from(computed);
  const b = Buffer.from(hash);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Sanitasi string sisi server (Anti-XSS)
 */
export function sanitizeServerInput(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\0/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

/**
 * Validasi & sanitasi URL gambar produk (mendukung https://, http://, path lokal /, atau data:image base64)
 */
export function sanitizeImageUrl(input: unknown): string {
  if (typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/') ||
    /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    id: 'prd-1001',
    name: 'Pupuk Organik Cair Subak Pro (1 Liter)',
    category: 'Pupuk',
    description:
      'Nutrisi organik cair konsentrat tinggi yang diformulasikan khusus untuk penyemprotan drone maupun sprayer manual. Mempercepat pertumbuhan anakan padi, meningkatkan bobot bulir, dan memperbaiki kesuburan mikroba tanah.',
    price: 85000,
    unit: 'Botol (1 Liter)',
    imageUrl:
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80',
    stockStatus: 'Tersedia',
    whatsappNumber: '6281288009900',
    isActive: true,
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-11-01T08:00:00.000Z',
  },
  {
    id: 'prd-1002',
    name: 'Pupuk NPK Majemuk Seimbang 16-16-16 (50 Kg)',
    category: 'Pupuk',
    description:
      'Pupuk NPK granular mudah larut untuk fase vegetatif dan generatif tanaman padi, kopi, jeruk, serta hortikultura. Membantu daun lebih hijau segar, akar kuat, dan hasil panen lebih optimal.',
    price: 425000,
    unit: 'Sak (50 Kg)',
    imageUrl:
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=900&q=80',
    stockStatus: 'Tersedia',
    whatsappNumber: '6281288009900',
    isActive: true,
    createdAt: '2026-11-02T08:00:00.000Z',
    updatedAt: '2026-11-02T08:00:00.000Z',
  },
  {
    id: 'prd-1003',
    name: 'Biopestisida Nabati & Pelindung Daun (500 ml)',
    category: 'Pestisida & Nutrisi',
    description:
      'Formula pengendali hama wereng, ulat, dan kutu daun berbasis ekstrak botani ramah lingkungan. Aman bagi ekosistem sawah, tidak meninggalkan residu berbahaya, dan sangat kompatibel dengan nozzle drone presisi.',
    price: 95000,
    unit: 'Botol (500 ml)',
    imageUrl:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
    stockStatus: 'Tersedia',
    whatsappNumber: '6281288009900',
    isActive: true,
    createdAt: '2026-11-03T08:00:00.000Z',
    updatedAt: '2026-11-03T08:00:00.000Z',
  },
];

export const DEFAULT_CROP_HEALTH_POINTS: CropHealthPoint[] = [
  {
    id: 'chp-puts-001',
    dataType: 'puts',
    locationName: 'Subak Jatiluwih (Blok Utara)',
    regency: 'Kab. Tabanan',
    commodity: 'Padi Sawah Terasering',
    latitude: -8.36889,
    longitude: 115.13111,
    healthStatus: 'Sehat Optimal',
    soilPh: '6.5 (Netral)',
    nitrogenLevel: 'Sedang',
    phosphorusLevel: 'Tinggi',
    potassiumLevel: 'Sedang',
    fertilizerRecommendation:
      'Urea 200 kg/Ha, SP-36 50 kg/Ha, KCl 75 kg/Ha + Pupuk Organik Cair Subak Pro 2 L/Ha via drone sprayer.',
    vulnerablePests: 'Wereng Batang Cokelat (WBC), Penggerek Batang Padi, Tikus Sawah',
    recommendedCrops: 'Padi Varietas Inpari 32, Padi Merah Jatiluwih, Kedelai (rotasi pasca panen)',
    notes: 'Kondisi kesuburan tanah sangat baik dengan irigasi Subak terjaga.',
    createdAt: '2026-11-28T07:30:00.000Z',
    updatedAt: '2026-11-28T07:30:00.000Z',
  },
  {
    id: 'chp-puts-002',
    dataType: 'puts',
    locationName: 'Subak Tegallalang (Blok Tengah)',
    regency: 'Kab. Gianyar',
    commodity: 'Padi Sawah',
    latitude: -8.43165,
    longitude: 115.27928,
    healthStatus: 'Perlu Pemupukan',
    soilPh: '5.8 (Agak Masam)',
    nitrogenLevel: 'Rendah',
    phosphorusLevel: 'Sedang',
    potassiumLevel: 'Rendah',
    fertilizerRecommendation:
      'Dolomit 300 kg/Ha untuk menaikkan pH, Urea 250 kg/Ha, KCl 100 kg/Ha, dan semprot nutrisi daun N-K via drone.',
    vulnerablePests: 'Ulat Penggulung Daun, Walang Sangit, Penyakit Blas Daun',
    recommendedCrops: 'Padi Ciherang / Inpari 32, Jagung Manis, Kacang Tanah',
    notes: 'Defisiensi Nitrogen & Kalium ringan; perlu pemupukan susulan segera.',
    createdAt: '2026-11-29T08:15:00.000Z',
    updatedAt: '2026-11-29T08:15:00.000Z',
  },
  {
    id: 'chp-puts-003',
    dataType: 'puts',
    locationName: 'Sentra Kebun Kintamani',
    regency: 'Kab. Bangli',
    commodity: 'Kopi Arabika & Jeruk Siam',
    latitude: -8.24215,
    longitude: 115.32584,
    healthStatus: 'Waspada Hama',
    soilPh: '5.6 (Agak Masam)',
    nitrogenLevel: 'Sedang',
    phosphorusLevel: 'Rendah',
    potassiumLevel: 'Sedang',
    fertilizerRecommendation:
      'NPK 16-16-16 300 kg/Ha + SP-36 100 kg/Ha + penyemprotan biopestisida nabati & nutrisi Boron via drone.',
    vulnerablePests: 'Penggerek Buah Kopi (PBKo), Kutu Daun Jeruk (Aphids), Lalat Buah',
    recommendedCrops: 'Kopi Arabika Kintamani, Jeruk Siam Bali, Bawang Merah Dataran Tinggi, Kubis',
    notes: 'Terdeteksi populasi kutu daun meningkat pada blok jeruk dataran tinggi.',
    createdAt: '2026-11-30T09:00:00.000Z',
    updatedAt: '2026-11-30T09:00:00.000Z',
  },
  {
    id: 'chp-ms-001',
    dataType: 'multispectral',
    locationName: 'Subak Mengwi (Blok Irigasi Barat)',
    regency: 'Kab. Badung',
    commodity: 'Padi Sawah Irigasi Teknis',
    latitude: -8.54192,
    longitude: 115.17265,
    healthStatus: 'Sehat Optimal',
    areaSize: '12.5 Hektar',
    plantAgeHst: '52 HST',
    ndviScore: '0.82',
    photoUrl: '/videos/hero-disubak-poster.jpg',
    fertilizerRecommendation:
      'Kanopi hijau merata (NDVI 0.82). Cukup pemeliharaan Pupuk Organik Cair 1,5 L/Ha pada fase bunting.',
    vulnerablePests: 'Wereng Cokelat, Walang Sangit (waspada menjelang fase masak susu)',
    recommendedCrops: 'Padi Inpari 32, Padi Hibrida, Semangka / Melon (musim kemarau)',
    notes: 'Citra multispektral menunjukkan pertumbuhan vegetatif sangat seragam.',
    createdAt: '2026-11-29T10:20:00.000Z',
    updatedAt: '2026-11-29T10:20:00.000Z',
  },
  {
    id: 'chp-ms-002',
    dataType: 'multispectral',
    locationName: 'Perkebunan Munduk & Busungbiu',
    regency: 'Kab. Buleleng',
    commodity: 'Kopi Robusta & Padi',
    latitude: -8.26834,
    longitude: 115.07642,
    healthStatus: 'Perlu Pemupukan',
    areaSize: '8.2 Hektar',
    plantAgeHst: '38 HST',
    ndviScore: '0.64',
    photoUrl:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
    fertilizerRecommendation:
      'Area lereng timur menunjukkan indeks vegetasi sedang (0.64). Disarankan semprot nutrisi foliar presisi via drone.',
    vulnerablePests: 'Karat Daun Kopi (Hemileia vastatrix), Penggerek Batang, Kutu Putih',
    recommendedCrops: 'Kopi Robusta Pupuan/Munduk, Cengkeh, Vanili, Padi Lahan Kering',
    notes: 'Pengambilan foto multispektral dilakukan pukul 08.00 WITA saat langit cerah.',
    createdAt: '2026-11-30T08:40:00.000Z',
    updatedAt: '2026-11-30T08:40:00.000Z',
  },
  {
    id: 'chp-ms-003',
    dataType: 'multispectral',
    locationName: 'Subak Sidemen (Lembah Timur)',
    regency: 'Kab. Karangasem',
    commodity: 'Padi Sawah Terasering',
    latitude: -8.48124,
    longitude: 115.44462,
    healthStatus: 'Sehat Optimal',
    areaSize: '6.4 Hektar',
    plantAgeHst: '60 HST',
    ndviScore: '0.79',
    photoUrl:
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80',
    fertilizerRecommendation:
      'Pertumbuhan generatif baik. Rekomendasi penyemprotan kalium cair untuk pengisian malai maksimal.',
    vulnerablePests: 'Burung Pipit, Walang Sangit, Hawar Daun Bakteri (Kresek)',
    recommendedCrops: 'Padi Lokal Bali, Salak Gula Pasir, Cabai Merah, Kacang Panjang',
    notes: 'Siap koordinasi jadwal panen dan skema Yarnen B2B dengan pengurus Subak Sidemen.',
    createdAt: '2026-12-01T07:50:00.000Z',
    updatedAt: '2026-12-01T07:50:00.000Z',
  },
];

/**
 * Buat & Verifikasi JWT menggunakan HMAC-SHA256
 */
export function signJwtToken(payload: AdminUser): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 8 * 60 * 60; // 8 jam
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function verifyJwtToken(token: string): AdminUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');
    if (sig !== expectedSig) return null;
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: decoded.id,
      fullName: decoded.fullName,
      email: decoded.email,
      role: decoded.role,
      isActive: decoded.isActive,
      createdAt: decoded.createdAt,
    };
  } catch {
    return null;
  }
}

/**
 * CSRF Token Generation & Verification (Double-Submit Cookie)
 */
export function createCsrfTokenFromSecret(secret: string): string {
  const mac = crypto.createHmac('sha256', CSRF_SECRET).update(secret).digest('hex');
  return `${secret}.${mac}`;
}

export async function validateCsrfRequest(request: Request): Promise<boolean> {
  const cookieStore = await cookies();
  const secretCookie = cookieStore.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = request.headers.get('x-csrf-token');
  if (!secretCookie || !headerToken) return false;
  const expected = createCsrfTokenFromSecret(secretCookie);
  const a = Buffer.from(headerToken);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(JWT_COOKIE_NAME)?.value;
  if (!token) return null;
  const decoded = verifyJwtToken(token);
  if (!decoded) return null;
  const db = readDb();
  const liveAdmin = db.admins.find((a) => a.id === decoded.id && a.isActive);
  if (!liveAdmin) return null;
  return {
    id: liveAdmin.id,
    fullName: liveAdmin.fullName,
    email: liveAdmin.email,
    role: liveAdmin.role,
    isActive: liveAdmin.isActive,
    lastLoginAt: liveAdmin.lastLoginAt,
    createdAt: liveAdmin.createdAt,
  };
}

/**
 * Inisialisasi & Baca Database Persisten
 */
export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const superPass = hashPassword('Dsb#Super2026!K9x');
    const opsPass = hashPassword('Dsb#Ops2026!M4p');

    const initialData: DatabaseSchema = {
      admins: [
        {
          id: 'adm-001',
          fullName: 'Super Admin Disubak',
          email: 'superadmin@disubak.id',
          role: 'super_admin',
          isActive: true,
          passwordHash: superPass.hash,
          salt: superPass.salt,
          lastLoginAt: null,
          createdAt: '2026-11-30T00:00:00.000Z',
        },
        {
          id: 'adm-002',
          fullName: 'Admin Operasional Disubak',
          email: 'admin@disubak.id',
          role: 'operational_admin',
          isActive: true,
          passwordHash: opsPass.hash,
          salt: opsPass.salt,
          lastLoginAt: null,
          createdAt: '2026-11-30T00:00:00.000Z',
        },
      ],
      orders: [
        {
          id: 'ord-1001',
          orderCode: 'DRN-20261108-4821',
          fullName: 'H. Dedi Mulyadi',
          address: 'Blok Sawah Pasirjati RT 02/RW 05, Kec. Sukasari, Kab. Subang, Jawa Barat',
          whatsappNumber: '6281223344556',
          landArea: 3.5,
          landUnit: 'Hektar',
          landAreaSqm: 35000,
          latitude: -6.308612,
          longitude: 107.683219,
          gpsAccuracy: 8,
          status: 'Selesai',
          createdAt: '2026-11-08T07:15:00.000Z',
          updatedAt: '2026-11-08T14:20:00.000Z',
        },
        {
          id: 'ord-1002',
          orderCode: 'DRN-20261108-7914',
          fullName: 'Pak Slamet Riyadi',
          address: 'Desa Tanggulun Barat RT 04/RW 01, Kec. Kalijati, Kab. Subang',
          whatsappNumber: '6281398765432',
          landArea: 140,
          landUnit: 'Tumbak',
          landAreaSqm: 1968.75,
          latitude: -6.519432,
          longitude: 107.674108,
          gpsAccuracy: 11,
          status: 'Diproses',
          createdAt: '2026-11-08T10:40:00.000Z',
          updatedAt: '2026-11-08T13:05:00.000Z',
        },
        {
          id: 'ord-1003',
          orderCode: 'DRN-20261109-1052',
          fullName: 'Hj. Siti Aminah',
          address: 'Kampung Bojongloa, Desa Gekbrong, Kec. Gekbrong, Kab. Cianjur',
          whatsappNumber: '6285711223344',
          landArea: 85,
          landUnit: 'Are',
          landAreaSqm: 8500,
          latitude: -6.835124,
          longitude: 107.062815,
          gpsAccuracy: 6,
          status: 'Menunggu',
          createdAt: '2026-11-09T01:10:00.000Z',
          updatedAt: '2026-11-09T01:10:00.000Z',
        },
        {
          id: 'ord-1004',
          orderCode: 'DRN-20261109-3390',
          fullName: 'Bapak Wahono Saputro',
          address: 'Dusun Krajan Kidul RT 01/RW 03, Kec. Purwodadi, Kab. Grobogan, Jawa Tengah',
          whatsappNumber: '6282144556677',
          landArea: 200,
          landUnit: 'Ru',
          landAreaSqm: 2812.5,
          latitude: -7.086712,
          longitude: 110.915834,
          gpsAccuracy: 9,
          status: 'Menunggu',
          createdAt: '2026-11-09T02:05:00.000Z',
          updatedAt: '2026-11-09T02:05:00.000Z',
        },
      ],
      products: DEFAULT_PRODUCTS,
      cropHealthPoints: DEFAULT_CROP_HEALTH_POINTS,
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
    return initialData;
  }

  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
  let needsWrite = false;
  if (!Array.isArray(parsed.products)) {
    parsed.products = DEFAULT_PRODUCTS;
    needsWrite = true;
  }
  if (!Array.isArray(parsed.cropHealthPoints)) {
    parsed.cropHealthPoints = DEFAULT_CROP_HEALTH_POINTS;
    needsWrite = true;
  } else {
    const defaultCropMap = new Map(
      DEFAULT_CROP_HEALTH_POINTS.map((d) => [d.id, d.recommendedCrops || ''])
    );
    parsed.cropHealthPoints = parsed.cropHealthPoints.map((pt) => {
      if (!pt.recommendedCrops && defaultCropMap.has(pt.id)) {
        needsWrite = true;
        return { ...pt, recommendedCrops: defaultCropMap.get(pt.id) };
      }
      return pt;
    });
  }
  const normalized: DatabaseSchema = {
    admins: parsed.admins || [],
    orders: parsed.orders || [],
    products: parsed.products,
    cropHealthPoints: parsed.cropHealthPoints,
  };
  if (needsWrite) {
    fs.writeFileSync(DB_FILE, JSON.stringify(normalized, null, 2), 'utf8');
  }
  return normalized;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

export function createNewOrderRecord(payload: {
  fullName: string;
  address: string;
  whatsappNumber: string;
  landArea: number;
  landUnit: LandUnitName;
  latitude: number;
  longitude: number;
  gpsAccuracy?: number | null;
}): OrderItem {
  const db = readDb();
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const orderCode = `DRN-${datePart}-${rand}`;
  const now = new Date().toISOString();

  const newOrder: OrderItem = {
    id: `ord-${crypto.randomUUID().slice(0, 8)}`,
    orderCode,
    fullName: sanitizeServerInput(payload.fullName),
    address: sanitizeServerInput(payload.address),
    whatsappNumber: formatWhatsAppNumber(payload.whatsappNumber),
    landArea: Number(payload.landArea),
    landUnit: payload.landUnit,
    landAreaSqm: convertToSquareMeters(Number(payload.landArea), payload.landUnit),
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    gpsAccuracy: payload.gpsAccuracy ? Number(payload.gpsAccuracy) : null,
    status: 'Menunggu' as OrderStatus,
    createdAt: now,
    updatedAt: now,
  };

  db.orders.unshift(newOrder);
  writeDb(db);
  return newOrder;
}

export type { StoredAdmin, AdminRole };

