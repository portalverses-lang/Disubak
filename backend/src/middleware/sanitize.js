/**
 * Middleware Sanitasi Input rekursif untuk mencegah serangan Stored/Reflected XSS
 * dan karakter berbahaya sebelum diproses oleh validator Zod / Database.
 */
function sanitizeString(value) {
  if (typeof value !== 'string') return value;
  return value
    .replace(/\0/g, '') // Hapus null bytes
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}

function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  const cleaned = {};
  for (const [key, val] of Object.entries(obj)) {
    // Jangan ubah karakter password agar simbol khusus pada password tetap utuh
    if (key.toLowerCase().includes('password')) {
      cleaned[key] = typeof val === 'string' ? val.replace(/\0/g, '') : val;
    } else if (typeof val === 'string') {
      cleaned[key] = sanitizeString(val);
    } else if (typeof val === 'object' && val !== null) {
      cleaned[key] = sanitizeObject(val);
    } else {
      cleaned[key] = val;
    }
  }
  return cleaned;
}

function xssSanitizerMiddleware(req, _res, next) {
  if (req.body) req.body = sanitizeObject(req.body);
  if (req.query) req.query = sanitizeObject(req.query);
  if (req.params) req.params = sanitizeObject(req.params);
  next();
}

/**
 * Normalisasi nomor WhatsApp Indonesia ke format standar API wa.me (628xxx)
 */
function normalizeWhatsAppNumber(rawNumber) {
  const digitsOnly = String(rawNumber || '').replace(/\D/g, '');
  if (digitsOnly.startsWith('0')) {
    return '62' + digitsOnly.slice(1);
  }
  if (digitsOnly.startsWith('8')) {
    return '62' + digitsOnly;
  }
  return digitsOnly;
}

module.exports = {
  xssSanitizerMiddleware,
  sanitizeString,
  normalizeWhatsAppNumber,
};

