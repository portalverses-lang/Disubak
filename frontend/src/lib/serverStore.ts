import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import { AdminRole, AdminUser, LandUnitName, OrderItem, OrderStatus } from '@/types';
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
    const superPass = hashPassword('AdminDisubak2026!');
    const opsPass = hashPassword('OpsDisubak2026!');

    const initialData: DatabaseSchema = {
      admins: [
        {
          id: 'adm-001',
          fullName: 'Ir. Hendra Wijaya (Admin Utama)',
          email: 'admin@disubak.id',
          role: 'super_admin',
          isActive: true,
          passwordHash: superPass.hash,
          salt: superPass.salt,
          lastLoginAt: new Date().toISOString(),
          createdAt: '2026-01-10T08:00:00.000Z',
        },
        {
          id: 'adm-002',
          fullName: 'Rizky Pratama (Koordinator Pilot Drone)',
          email: 'operasional@disubak.id',
          role: 'operational_admin',
          isActive: true,
          passwordHash: opsPass.hash,
          salt: opsPass.salt,
          lastLoginAt: null,
          createdAt: '2026-02-14T09:30:00.000Z',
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
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
    return initialData;
  }

  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw) as DatabaseSchema;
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

