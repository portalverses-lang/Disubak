import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/serverStore';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { success: false, message: 'Sesi tidak ditemukan atau telah berakhir.' },
      { status: 401 }
    );
  }
  return NextResponse.json({
    success: true,
    admin,
  });
}

