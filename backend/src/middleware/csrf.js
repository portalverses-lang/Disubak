const crypto = require('crypto');

const CSRF_COOKIE_NAME = 'disubak_csrf_secret';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_HMAC_SECRET = process.env.CSRF_SECRET || 'disubak_csrf_hmac_secret_key_change_in_production_2026';

function signCsrfSecret(secret) {
  const hmac = crypto.createHmac('sha256', CSRF_HMAC_SECRET).update(secret).digest('hex');
  return `${secret}.${hmac}`;
}

function verifyCsrfToken(token, secretCookie) {
  if (!token || !secretCookie || typeof token !== 'string') return false;
  const expectedToken = signCsrfSecret(secretCookie);
  const tokenBuf = Buffer.from(token);
  const expectedBuf = Buffer.from(expectedToken);
  if (tokenBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(tokenBuf, expectedBuf);
}

/**
 * Endpoint handler untuk menerbitkan CSRF Token baru bagi Frontend
 */
function issueCsrfToken(req, res) {
  let secret = req.cookies?.[CSRF_COOKIE_NAME];
  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, secret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 24 * 60 * 60 * 1000, // 24 jam
    });
  }
  const csrfToken = signCsrfSecret(secret);
  return res.json({ csrfToken });
}

/**
 * Middleware verifikasi CSRF untuk method state-changing (POST, PUT, PATCH, DELETE)
 */
function csrfProtection(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const secretCookie = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers[CSRF_HEADER_NAME];

  if (!verifyCsrfToken(headerToken, secretCookie)) {
    return res.status(403).json({
      success: false,
      message: 'Token keamanan CSRF tidak valid atau kedaluwarsa. Silakan muat ulang halaman.',
    });
  }

  next();
}

module.exports = {
  issueCsrfToken,
  csrfProtection,
};

