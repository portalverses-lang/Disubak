import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  hashPassword,
  readDb,
  sanitizeServerInput,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 401 });
  }
  if (admin.role !== 'super_admin') {
    return NextResponse.json(
      {
        success: false,
        message: 'Hanya Admin Utama (Super Admin) yang dapat mengubah akun admin.',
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
    const { id } = await context.params;
    const body = await request.json();

    const db = readDb();
    const target = db.admins.find((a) => a.id === id);
    if (!target) {
      return NextResponse.json(
        { success: false, message: 'Akun admin tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (id === admin.id && body.isActive === false) {
      return NextResponse.json(
        { success: false, message: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' },
        { status: 400 }
      );
    }

    if (body.fullName) {
      target.fullName = sanitizeServerInput(body.fullName);
    }
    if (body.email) {
      const cleanEmail = sanitizeServerInput(body.email).toLowerCase();
      const duplicate = db.admins.find(
        (a) => a.id !== id && a.email.toLowerCase() === cleanEmail
      );
      if (duplicate) {
        return NextResponse.json(
          { success: false, message: 'Email sudah digunakan oleh akun admin lain.' },
          { status: 409 }
        );
      }
      target.email = cleanEmail;
    }
    if (body.role === 'super_admin' || body.role === 'operational_admin') {
      target.role = body.role;
    }
    if (typeof body.isActive === 'boolean') {
      target.isActive = body.isActive;
    }
    if (typeof body.password === 'string' && body.password.trim().length >= 8) {
      const { hash, salt } = hashPassword(body.password.trim());
      target.passwordHash = hash;
      target.salt = salt;
    }

    writeDb(db);

    return NextResponse.json({
      success: true,
      message: 'Data akun admin berhasil diperbarui.',
      admin: {
        id: target.id,
        fullName: target.fullName,
        email: target.email,
        role: target.role,
        isActive: target.isActive,
        createdAt: target.createdAt,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui akun admin.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Akses ditolak.' }, { status: 401 });
  }
  if (admin.role !== 'super_admin') {
    return NextResponse.json(
      {
        success: false,
        message: 'Hanya Admin Utama (Super Admin) yang dapat menghapus akun admin.',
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
    const { id } = await context.params;
    if (id === admin.id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Demi keamanan, Anda tidak dapat menghapus akun Anda sendiri.',
        },
        { status: 400 }
      );
    }

    const db = readDb();
    const index = db.admins.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Akun admin tidak ditemukan.' },
        { status: 404 }
      );
    }

    db.admins.splice(index, 1);
    writeDb(db);

    return NextResponse.json({
      success: true,
      message: 'Akun admin berhasil dihapus.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus akun admin.' },
      { status: 500 }
    );
  }
}

