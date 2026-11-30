require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { xssSanitizerMiddleware } = require('./middleware/sanitize');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 4000;

// 1. Trust Proxy jika berada di balik Nginx HTTPS Reverse Proxy
app.set('trust proxy', 1);

// 2. Helmet Security Headers (Proteksi XSS, Clickjacking, Sniffing)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 3. Kebijakan CORS Ketat dengan Credentials (untuk HttpOnly Cookie & CSRF)
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);

// 4. Body Parser (Batas payload 50kb untuk mencegah DoS) & Cookie Parser
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));
app.use(cookieParser());

// 5. Sanitasi Input Global (Anti-XSS & Null Byte Injection)
app.use(xssSanitizerMiddleware);

// 6. Health Check Endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Disubak Agricultural Drone API',
    timestamp: new Date().toISOString(),
  });
});

// 7. Mount REST API Routes
app.use('/api', apiRoutes);

// 8. Global Error Handler (Jangan bocorkan stack trace di production)
app.use((err, _req, res, _next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'Terjadi kesalahan internal pada server.'
        : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Disubak Backend API berjalan di http://localhost:${PORT}`);
});

