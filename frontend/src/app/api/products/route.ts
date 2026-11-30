import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  readDb,
  sanitizeImageUrl,
  sanitizeServerInput,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';
import { ProductCategory, ProductItem, ProductStockStatus } from '@/types';
import { formatWhatsAppNumber } from '@/utils/security';

const VALID_CATEGORIES: ProductCategory[] = [
  'Pupuk',
  'Pestisida & Nutrisi',
  'Benih Unggul',
  'Alat Pertanian',
  'Lainnya',
];

const VALID_STOCK_STATUSES: ProductStockStatus[] = ['Tersedia', 'Stok Terbatas', 'Habis'];

export async function GET(request: Request) {
  try {
    const db = readDb();
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get('all') === 'true';

    if (includeAll) {
      const admin = await getAuthenticatedAdmin();
      if (!admin) {
        return NextResponse.json(
          { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
          { status: 401 }
        );
      }
      return NextResponse.json({
        success: true,
        products: db.products,
      });
    }

    const activeProducts = db.products.filter((p) => p.isActive);
    return NextResponse.json({
      success: true,
      products: activeProducts,
    });
  } catch (err) {
    console.error('[GET /api/products]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat daftar produk.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid.' },
        { status: 401 }
      );
    }

    const csrfValid = await validateCsrfRequest(request);
    if (!csrfValid) {
      return NextResponse.json(
        { success: false, message: 'Token CSRF tidak valid.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = sanitizeServerInput(body.name);
    const description = sanitizeServerInput(body.description);
    const unit = sanitizeServerInput(body.unit) || 'Unit';
    const price = Number(body.price);
    const category: ProductCategory = VALID_CATEGORIES.includes(body.category)
      ? body.category
      : 'Pupuk';
    const stockStatus: ProductStockStatus = VALID_STOCK_STATUSES.includes(body.stockStatus)
      ? body.stockStatus
      : 'Tersedia';
    const imageUrl = sanitizeImageUrl(body.imageUrl);
    const whatsappNumber = body.whatsappNumber
      ? formatWhatsAppNumber(String(body.whatsappNumber))
      : '6281288009900';
    const isActive = body.isActive !== false;

    if (name.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Nama produk minimal 2 karakter.' },
        { status: 400 }
      );
    }
    if (description.length < 10) {
      return NextResponse.json(
        { success: false, message: 'Deskripsi produk minimal 10 karakter.' },
        { status: 400 }
      );
    }
    if (isNaN(price) || price < 0) {
      return NextResponse.json(
        { success: false, message: 'Harga produk harus berupa angka valid (>= 0).' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const newProduct: ProductItem = {
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category,
      description,
      price: Math.round(price),
      unit,
      imageUrl,
      stockStatus,
      whatsappNumber,
      isActive,
      createdAt: now,
      updatedAt: now,
    };

    const db = readDb();
    db.products.unshift(newProduct);
    writeDb(db);

    return NextResponse.json(
      {
        success: true,
        message: `Produk "${newProduct.name}" berhasil ditambahkan ke katalog.`,
        product: newProduct,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/products]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menambahkan produk baru.' },
      { status: 500 }
    );
  }
}
