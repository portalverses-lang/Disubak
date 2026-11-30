const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const db = require('../config/db');
const { JWT_COOKIE_NAME, JWT_SECRET } = require('../middleware/auth');

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid').max(150),
  password: z.string().min(6, 'Password minimal 6 karakter').max(128),
});

exports.login = async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const { email, password } = parsed.data;
    const result = await db.query(
      `SELECT id, full_name, email, password_hash, role, is_active
       FROM admins
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email]
    );

    const admin = result.rows[0];
    if (!admin || !admin.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah, atau akun telah dinonaktifkan.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    await db.query('UPDATE admins SET last_login_at = NOW() WHERE id = $1', [admin.id]);

    const payload = {
      id: admin.id,
      fullName: admin.full_name,
      email: admin.email,
      role: admin.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    res.cookie(JWT_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60 * 1000, // 8 jam
    });

    return res.json({
      success: true,
      message: 'Login berhasil',
      admin: payload,
    });
  } catch (error) {
    console.error('[Auth Login Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server saat memproses login.',
    });
  }
};

exports.logout = (_req, res) => {
  res.clearCookie(JWT_COOKIE_NAME, { path: '/' });
  return res.json({
    success: true,
    message: 'Berhasil keluar dari sesi admin.',
  });
};

exports.getMe = (req, res) => {
  return res.json({
    success: true,
    admin: req.admin,
  });
};

