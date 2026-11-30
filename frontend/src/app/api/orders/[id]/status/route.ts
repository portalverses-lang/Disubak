import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  readDb,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';
import { OrderStatus } from '@/types';

const VALID_STATUSES: OrderStatus[] = ['Menunggu', 'Diproses', 'Selesai'];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
      { status: 401 }
    );
  }

  const isCsrfValid = await validateCsrfRequest(request);
  if (!isCsrfValid) {
    return NextResponse.json(
      { success: false, message: 'Token keamanan CSRF tidak valid.' },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const status = body.status as OrderStatus;

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Status pesanan tidak valid.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    order.status = status;
    order.updatedAt = new Date().toISOString();
    writeDb(db);

    return NextResponse.json({
      success: true,
      message: `Status pesanan berhasil diubah menjadi "${status}".`,
      order,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui status pesanan.' },
      { status: 500 }
    );
  }
}

