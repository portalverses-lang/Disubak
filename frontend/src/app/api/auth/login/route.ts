import { NextResponse } from 'next/server';
import {
  JWT_COOKIE_NAME,
  readDb,
  sanitizeServerInput,
  signJwtToken,
  validateCsrfRequest,
  verifyPassword,
  writeDb,
} from '@/lib/serverStore';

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
    const email = sanitizeServerInput(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email dan password wajib diisi.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const admin = db.admins.find((a) => a.email.toLowerCase() === email);

    if (!admin || !admin.isActive) {
      return NextResponse.json(
        { success: false, message: 'Email atau password salah, atau akun tidak aktif.' },
        { status: 401 }
      );
    }

    const valid = verifyPassword(password, admin.passwordHash, admin.salt);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: 'Email atau password salah.' },
        { status: 401 }
      );
    }

    admin.lastLoginAt = new Date().toISOString();
    writeDb(db);

    const safeAdmin = {
      id: admin.id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
      isActive: admin.isActive,
      lastLoginAt: admin.lastLoginAt,
      createdAt: admin.createdAt,
    };

    const jwtToken = signJwtToken(safeAdmin);
    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil',
      admin: safeAdmin,
    });

    response.cookies.set(JWT_COOKIE_NAME, jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60, // 8 jam
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat memproses login.' },
      { status: 500 }
    );
  }
}

