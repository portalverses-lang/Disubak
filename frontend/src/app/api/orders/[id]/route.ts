import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  readDb,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    if (admin.role !== 'super_admin') {
      return NextResponse.json(
        {
          success: false,
          message: 'Akses dibatasi. Hanya Admin Utama (Super Admin) yang dapat menghapus pesanan.',
        },
        { status: 403 }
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
    const index = db.orders.findIndex((o) => o.id === id);

    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Data pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    const deleted = db.orders.splice(index, 1)[0];
    writeDb(db);

    return NextResponse.json({
      success: true,
      message: `Pesanan ${deleted.orderCode} (${deleted.fullName}) berhasil dihapus.`,
    });
  } catch (err) {
    console.error('[DELETE /api/orders/[id]]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus data pesanan.' },
      { status: 500 }
    );
  }
}
