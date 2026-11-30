const bcrypt = require('bcryptjs');
const { z } = require('zod');
const db = require('../config/db');

const createAdminSchema = z.object({
  fullName: z.string().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  email: z.string().email('Format email tidak valid').max(150),
  password: z.string().min(8, 'Password minimal 8 karakter').max(128),
  role: z.enum(['super_admin', 'operational_admin']).default('operational_admin'),
  isActive: z.boolean().default(true),
});

const updateAdminSchema = z.object({
  fullName: z.string().min(2, 'Nama lengkap minimal 2 karakter').max(120).optional(),
  email: z.string().email('Format email tidak valid').max(150).optional(),
  password: z.string().min(8, 'Password minimal 8 karakter').max(128).optional().or(z.literal('')),
  role: z.enum(['super_admin', 'operational_admin']).optional(),
  isActive: z.boolean().optional(),
});

/**
 * GET /api/admins - Menampilkan seluruh akun pengguna Admin
 */
exports.listAdmins = async (_req, res) => {
  try {
    const result = await db.query(
      `SELECT
        id,
        full_name AS "fullName",
        email,
        role,
        is_active AS "isActive",
        last_login_at AS "lastLoginAt",
        created_at AS "createdAt"
      FROM admins
      ORDER BY created_at ASC`
    );

    return res.json({
      success: true,
      admins: result.rows,
    });
  } catch (error) {
    console.error('[List Admins Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar akun admin.',
    });
  }
};

/**
 * POST /api/admins - Menambah akun Admin baru
 */
exports.createAdmin = async (req, res) => {
  try {
    const parsed = createAdminSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const { fullName, email, password, role, isActive } = parsed.data;

    const existing = await db.query('SELECT id FROM admins WHERE LOWER(email) = LOWER($1)', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email tersebut sudah terdaftar sebagai admin.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await db.query(
      `INSERT INTO admins (full_name, email, password_hash, role, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name AS "fullName", email, role, is_active AS "isActive", created_at AS "createdAt"`,
      [fullName, email.toLowerCase(), passwordHash, role, isActive, req.admin.id]
    );

    return res.status(201).json({
      success: true,
      message: 'Akun admin baru berhasil ditambahkan.',
      admin: result.rows[0],
    });
  } catch (error) {
    console.error('[Create Admin Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan akun admin baru.',
    });
  }
};

/**
 * PUT /api/admins/:id - Mengedit data atau hak akses akun Admin
 */
exports.updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateAdminSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const { fullName, email, password, role, isActive } = parsed.data;

    // Cegah Super Admin menonaktifkan akunnya sendiri yang sedang dipakai
    if (id === req.admin.id && isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat menonaktifkan akun Anda sendiri.',
      });
    }

    let passwordHash = null;
    if (password && password.trim().length >= 8) {
      passwordHash = await bcrypt.hash(password, 12);
    }

    const result = await db.query(
      `UPDATE admins
       SET
         full_name = COALESCE($1, full_name),
         email = COALESCE($2, email),
         password_hash = COALESCE($3, password_hash),
         role = COALESCE($4, role),
         is_active = COALESCE($5, is_active)
       WHERE id = $6
       RETURNING id, full_name AS "fullName", email, role, is_active AS "isActive", updated_at AS "updatedAt"`,
      [fullName || null, email ? email.toLowerCase() : null, passwordHash, role || null, isActive, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Akun admin tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Data akun admin berhasil diperbarui.',
      admin: result.rows[0],
    });
  } catch (error) {
    console.error('[Update Admin Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui akun admin.',
    });
  }
};

/**
 * DELETE /api/admins/:id - Menghapus akun Admin
 */
exports.deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.admin.id) {
      return res.status(400).json({
        success: false,
        message: 'Demi keamanan, Anda tidak dapat menghapus akun yang sedang Anda gunakan.',
      });
    }

    const result = await db.query('DELETE FROM admins WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Akun admin tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Akun admin berhasil dihapus.',
    });
  } catch (error) {
    console.error('[Delete Admin Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus akun admin.',
    });
  }
};

