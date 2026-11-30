import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  readDb,
  sanitizeImageUrl,
  sanitizeServerInput,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';
import { ProductCategory, ProductStockStatus } from '@/types';
import { formatWhatsAppNumber } from '@/utils/security';

const VALID_CATEGORIES: ProductCategory[] = [
  'Pupuk',
  'Pestisida & Nutrisi',
  'Benih Unggul',
  'Alat Pertanian',
  'Lainnya',
];

const VALID_STOCK_STATUSES: ProductStockStatus[] = ['Tersedia', 'Stok Terbatas', 'Habis'];

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const body = await request.json();

    const db = readDb();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Produk tidak ditemukan.' },
        { status: 404 }
      );
    }

    const existing = db.products[index];
    const name = body.name !== undefined ? sanitizeServerInput(body.name) : existing.name;
    const description =
      body.description !== undefined ? sanitizeServerInput(body.description) : existing.description;
    const unit = body.unit !== undefined ? sanitizeServerInput(body.unit) || 'Unit' : existing.unit;
    const price = body.price !== undefined ? Number(body.price) : existing.price;
    const category: ProductCategory =
      body.category !== undefined && VALID_CATEGORIES.includes(body.category)
        ? body.category
        : existing.category;
    const stockStatus: ProductStockStatus =
      body.stockStatus !== undefined && VALID_STOCK_STATUSES.includes(body.stockStatus)
        ? body.stockStatus
        : existing.stockStatus;
    const imageUrl =
      body.imageUrl !== undefined ? sanitizeImageUrl(body.imageUrl) : existing.imageUrl;
    const whatsappNumber =
      body.whatsappNumber !== undefined
        ? formatWhatsAppNumber(String(body.whatsappNumber)) || '6281288009900'
        : existing.whatsappNumber || '6281288009900';
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive;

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

    db.products[index] = {
      ...existing,
      name,
      category,
      description,
      price: Math.round(price),
      unit,
      imageUrl,
      stockStatus,
      whatsappNumber,
      isActive,
      updatedAt: new Date().toISOString(),
    };

    writeDb(db);

    return NextResponse.json({
      success: true,
      message: `Produk "${db.products[index].name}" berhasil diperbarui.`,
      product: db.products[index],
    });
  } catch (err) {
    console.error('[PUT /api/products/[id]]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui produk.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const db = readDb();
    const index = db.products.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Produk tidak ditemukan.' },
        { status: 404 }
      );
    }

    const deleted = db.products.splice(index, 1)[0];
    writeDb(db);

    return NextResponse.json({
      success: true,
      message: `Produk "${deleted.name}" berhasil dihapus dari katalog.`,
    });
  } catch (err) {
    console.error('[DELETE /api/products/[id]]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus produk.' },
      { status: 500 }
    );
  }
}
