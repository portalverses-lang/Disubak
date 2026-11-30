import { NextResponse } from 'next/server';
import { JWT_COOKIE_NAME } from '@/lib/serverStore';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Berhasil keluar dari sesi admin.',
  });

  response.cookies.delete(JWT_COOKIE_NAME);
  return response;
}

