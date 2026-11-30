import { NextResponse } from 'next/server';
import {
  createNewOrderRecord,
  getAuthenticatedAdmin,
  readDb,
  sanitizeServerInput,
  validateCsrfRequest,
} from '@/lib/serverStore';
import { LandUnitName } from '@/types';

const VALID_UNITS: LandUnitName[] = ['Meter Persegi', 'Are', 'Hektar', 'Ru', 'Tumbak'];

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { success: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' },
      { status: 401 }
    );
  }

  const db = readDb();
  const orders = db.orders;
  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'Menunggu').length,
    processingOrders: orders.filter((o) => o.status === 'Diproses').length,
    completedOrders: orders.filter((o) => o.status === 'Selesai').length,
    totalAreaSqm: Number(
      orders.reduce((sum, o) => sum + Number(o.landAreaSqm || 0), 0).toFixed(2)
    ),
  };

  return NextResponse.json({
    success: true,
    stats,
    orders,
  });
}

export async function POST(request: Request) {
  const isCsrfValid = await validateCsrfRequest(request);
  if (!isCsrfValid) {
    return NextResponse.json(
      { success: false, message: 'Token keamanan CSRF tidak valid. Muat ulang halaman.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const fullName = sanitizeServerInput(body.fullName);
    const address = sanitizeServerInput(body.address);
    const whatsappNumber = String(body.whatsappNumber || '').replace(/\D/g, '');
    const landArea = Number(body.landArea);
    const landUnit = body.landUnit as LandUnitName;
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const gpsAccuracy = body.gpsAccuracy ? Number(body.gpsAccuracy) : null;

    if (fullName.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Nama lengkap minimal 2 karakter.' },
        { status: 400 }
      );
    }
    if (address.length < 5) {
      return NextResponse.json(
        { success: false, message: 'Alamat lengkap terlalu pendek.' },
        { status: 400 }
      );
    }
    if (whatsappNumber.length < 9 || whatsappNumber.length > 16) {
      return NextResponse.json(
        { success: false, message: 'Nomor WhatsApp harus berupa angka valid (9-16 digit).' },
        { status: 400 }
      );
    }
    if (isNaN(landArea) || landArea <= 0) {
      return NextResponse.json(
        { success: false, message: 'Luas lahan harus berupa angka lebih dari 0.' },
        { status: 400 }
      );
    }
    if (!VALID_UNITS.includes(landUnit)) {
      return NextResponse.json(
        { success: false, message: 'Satuan luas lahan tidak valid.' },
        { status: 400 }
      );
    }
    if (
      isNaN(latitude) ||
      isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { success: false, message: 'Titik koordinat Latitude/Longitude tidak valid.' },
        { status: 400 }
      );
    }

    const created = createNewOrderRecord({
      fullName,
      address,
      whatsappNumber,
      landArea,
      landUnit,
      latitude,
      longitude,
      gpsAccuracy,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Pesanan berhasil dikirim!',
        data: {
          id: created.id,
          orderCode: created.orderCode,
          status: created.status,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Gagal memproses pesanan.' },
      { status: 500 }
    );
  }
}

