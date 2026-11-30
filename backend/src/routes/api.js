const express = require('express');
const rateLimit = require('express-rate-limit');
const { issueCsrfToken, csrfProtection } = require('../middleware/csrf');
const { authenticateAdmin, requireSuperAdmin } = require('../middleware/auth');
const authController = require('../controllers/authController');
const orderController = require('../controllers/orderController');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Rate Limiter khusus Login Admin (Proteksi Brute-Force)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login. Silakan coba lagi setelah 15 menit.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate Limiter khusus Form Pemesanan Publik (Proteksi Spam)
const bookingLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 menit
  max: 15,
  message: {
    success: false,
    message: 'Terlalu banyak pengiriman pesanan dari perangkat ini. Silakan tunggu beberapa saat.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 1. CSRF Token Endpoint
router.get('/csrf-token', issueCsrfToken);

// 2. Endpoint Publik - Pemesanan Penyemprotan Drone (Protected by CSRF & Rate Limit)
router.post('/orders', bookingLimiter, csrfProtection, orderController.createOrder);

// 3. Endpoint Autentikasi Admin
router.post('/auth/login', loginLimiter, csrfProtection, authController.login);
router.post('/auth/logout', authenticateAdmin, csrfProtection, authController.logout);
router.get('/auth/me', authenticateAdmin, authController.getMe);

// 4. Endpoint Manajemen Pesanan (Admin Panel)
router.get('/orders', authenticateAdmin, orderController.getOrders);
router.patch('/orders/:id/status', authenticateAdmin, csrfProtection, orderController.updateOrderStatus);

// 5. Endpoint Pengaturan Akun / CRUD Admin (Khusus Super Admin)
router.get('/admins', authenticateAdmin, adminController.listAdmins);
router.post('/admins', authenticateAdmin, requireSuperAdmin, csrfProtection, adminController.createAdmin);
router.put('/admins/:id', authenticateAdmin, requireSuperAdmin, csrfProtection, adminController.updateAdmin);
router.delete('/admins/:id', authenticateAdmin, requireSuperAdmin, csrfProtection, adminController.deleteAdmin);

module.exports = router;

