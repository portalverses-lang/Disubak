const jwt = require('jsonwebtoken');

const JWT_COOKIE_NAME = 'disubak_admin_token';
const JWT_SECRET = process.env.JWT_SECRET || 'disubak_super_secret_jwt_key_change_in_production_2026';

/**
 * Middleware Autentikasi Admin menggunakan JWT di dalam HttpOnly Cookie
 */
function authenticateAdmin(req, res, next) {
  const cookieToken = req.cookies?.[JWT_COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const token = cookieToken || bearerToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Sesi autentikasi tidak ditemukan.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (_err) {
    return res.status(401).json({
      success: false,
      message: 'Sesi login telah berakhir atau token tidak valid. Silakan login kembali.',
    });
  }
}

/**
 * Middleware Otorisasi khusus Super Admin (untuk CRUD Pengaturan Akun Admin)
 */
function requireSuperAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses dibatasi. Hanya Admin Utama (Super Admin) yang dapat mengelola akun admin.',
    });
  }
  next();
}

module.exports = {
  JWT_COOKIE_NAME,
  JWT_SECRET,
  authenticateAdmin,
  requireSuperAdmin,
};

