import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  hashPassword,
  readDb,
  sanitizeServerInput,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';
import { AdminRole } from '@/types';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { success: false, message: 'Akses ditolak.' },
      { status: 401 }
    );
  }

  const db = readDb();
  const safeAdmins = db.admins.map((a) => ({
    id: a.id,
    fullName: a.fullName,
    email: a.email,
    role: a.role,
    isActive: a.isActive,
    lastLoginAt: a.lastLoginAt,
    createdAt: a.createdAt,
  }));

  return NextResponse.json({
    success: true,
    admins: safeAdmins,
  });
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 401 });
  }
  if (admin.role !== 'super_admin') {
    return NextResponse.json(
      {
        success: false,
        message: 'Hanya Admin Utama (Super Admin) yang dapat menambahkan akun admin.',
      },
      { status: 403 }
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
    const body = await request.json();
    const fullName = sanitizeServerInput(body.fullName);
    const email = sanitizeServerInput(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const role: AdminRole =
      body.role === 'super_admin' ? 'super_admin' : 'operational_admin';
    const isActive = body.isActive !== false;

    if (fullName.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Nama lengkap minimal 2 karakter.' },
        { status: 400 }
      );
    }
    if (!email.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'Format email tidak valid.' },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Password minimal 8 karakter.' },
        { status: 400 }
      );
    }

    const db = readDb();
    if (db.admins.some((a) => a.email.toLowerCase() === email)) {
      return NextResponse.json(
        { success: false, message: 'Email tersebut sudah terdaftar sebagai admin.' },
        { status: 409 }
      );
    }

    const { hash, salt } = hashPassword(password);
    const newAdmin = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      role,
      isActive,
      passwordHash: hash,
      salt,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    };

    db.admins.push(newAdmin);
    writeDb(db);

    return NextResponse.json(
      {
        success: true,
        message: 'Akun admin baru berhasil ditambahkan.',
        admin: {
          id: newAdmin.id,
          fullName: newAdmin.fullName,
          email: newAdmin.email,
          role: newAdmin.role,
          isActive: newAdmin.isActive,
          createdAt: newAdmin.createdAt,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: 'Gagal menambahkan akun admin.' },
      { status: 500 }
    );
  }
}

