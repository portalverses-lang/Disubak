const { z } = require('zod');
const db = require('../config/db');
const { normalizeWhatsAppNumber } = require('../middleware/sanitize');

const VALID_UNITS = ['Meter Persegi', 'Are', 'Hektar', 'Ru', 'Tumbak'];
const VALID_STATUSES = ['Menunggu', 'Diproses', 'Selesai'];

const createOrderSchema = z.object({
  fullName: z.string().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  address: z.string().min(5, 'Alamat lengkap terlalu pendek').max(500),
  whatsappNumber: z
    .string()
    .regex(/^[0-9+\-\s]{9,20}$/, 'Nomor WhatsApp harus berupa angka yang valid (9-20 digit)'),
  landArea: z.coerce.number().positive('Luas lahan harus lebih dari 0').max(1000000),
  landUnit: z.enum(VALID_UNITS, {
    errorMap: () => ({ message: 'Satuan luas lahan tidak valid' }),
  }),
  latitude: z.coerce.number().min(-90, 'Latitude tidak valid').max(90, 'Latitude tidak valid'),
  longitude: z.coerce.number().min(-180, 'Longitude tidak valid').max(180, 'Longitude tidak valid'),
  gpsAccuracy: z.coerce.number().optional().nullable(),
});

const updateStatusSchema = z.object({
  status: z.enum(VALID_STATUSES, {
    errorMap: () => ({ message: 'Status pesanan harus Menunggu, Diproses, atau Selesai' }),
  }),
  notes: z.string().max(300).optional(),
});

/**
 * POST /api/orders - Pelanggan mengirim pesanan dari Landing Page
 */
exports.createOrder = async (req, res) => {
  const client = await db.pool.connect();
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const { fullName, address, whatsappNumber, landArea, landUnit, latitude, longitude, gpsAccuracy } =
      parsed.data;
    const normalizedWa = normalizeWhatsAppNumber(whatsappNumber);

    await client.query('BEGIN');

    // 1. Ambil ID dan faktor konversi satuan lahan
    const unitRes = await client.query(
      'SELECT id, to_sqm_factor FROM land_units WHERE name = $1 LIMIT 1',
      [landUnit]
    );
    if (unitRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Satuan lahan tidak ditemukan.' });
    }
    const { id: landUnitId, to_sqm_factor: toSqmFactor } = unitRes.rows[0];
    const landAreaSqm = Number((landArea * Number(toSqmFactor)).toFixed(2));

    // 2. Upsert data pelanggan (tabel customers)
    const customerRes = await client.query(
      `INSERT INTO customers (full_name, whatsapp_number, address)
       VALUES ($1, $2, $3)
       ON CONFLICT (whatsapp_number)
       DO UPDATE SET full_name = EXCLUDED.full_name, address = EXCLUDED.address, updated_at = NOW()
       RETURNING id`,
      [fullName, normalizedWa, address]
    );
    const customerId = customerRes.rows[0].id;

    // 3. Buat kode pesanan unik (DRN-YYYYMMDD-XXXX)
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const orderCode = `DRN-${datePart}-${randomPart}`;

    // 4. Simpan ke tabel orders
    const orderRes = await client.query(
      `INSERT INTO orders (
        order_code, customer_id, customer_name, customer_address, whatsapp_number,
        land_area, land_unit_id, land_area_sqm, latitude, longitude, gps_accuracy_meters,
        status, client_ip, user_agent
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'Menunggu',$12,$13)
      RETURNING *`,
      [
        orderCode,
        customerId,
        fullName,
        address,
        normalizedWa,
        landArea,
        landUnitId,
        landAreaSqm,
        latitude,
        longitude,
        gpsAccuracy || null,
        req.ip || null,
        req.get('user-agent') || null,
      ]
    );

    const createdOrder = orderRes.rows[0];

    // 5. Catat log status awal
    await client.query(
      `INSERT INTO order_status_logs (order_id, previous_status, new_status, notes)
       VALUES ($1, NULL, 'Menunggu', 'Pesanan dibuat dari Landing Page')`,
      [createdOrder.id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: 'Pesanan penyemprotan drone berhasil dikirim!',
      data: {
        id: createdOrder.id,
        orderCode: createdOrder.order_code,
        status: createdOrder.status,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('[Create Order Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal menyimpan pesanan. Silakan coba beberapa saat lagi.',
    });
  } finally {
    client.release();
  }
};

/**
 * GET /api/orders - Daftar pesanan & ringkasan statistik untuk Admin Panel
 */
exports.getOrders = async (_req, res) => {
  try {
    const ordersQuery = await db.query(
      `SELECT
        o.id,
        o.order_code AS "orderCode",
        o.customer_name AS "fullName",
        o.customer_address AS "address",
        o.whatsapp_number AS "whatsappNumber",
        o.land_area AS "landArea",
        u.name AS "landUnit",
        o.land_area_sqm AS "landAreaSqm",
        o.latitude,
        o.longitude,
        o.gps_accuracy_meters AS "gpsAccuracy",
        o.status,
        o.created_at AS "createdAt",
        o.updated_at AS "updatedAt"
      FROM orders o
      JOIN land_units u ON u.id = o.land_unit_id
      ORDER BY o.created_at DESC`
    );

    const statsQuery = await db.query(
      `SELECT
        COUNT(*)::INT AS "totalOrders",
        COUNT(*) FILTER (WHERE status = 'Menunggu')::INT AS "pendingOrders",
        COUNT(*) FILTER (WHERE status = 'Diproses')::INT AS "processingOrders",
        COUNT(*) FILTER (WHERE status = 'Selesai')::INT AS "completedOrders",
        COALESCE(SUM(land_area_sqm), 0)::NUMERIC AS "totalAreaSqm"
      FROM orders`
    );

    return res.json({
      success: true,
      stats: statsQuery.rows[0],
      orders: ordersQuery.rows,
    });
  } catch (error) {
    console.error('[Get Orders Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar pesanan.',
    });
  }
};

/**
 * PATCH /api/orders/:id/status - Admin mengubah status pesanan (Menunggu, Diproses, Selesai)
 */
exports.updateOrderStatus = async (req, res) => {
  const client = await db.pool.connect();
  try {
    const { id } = req.params;
    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const { status, notes } = parsed.data;

    await client.query('BEGIN');

    const existing = await client.query('SELECT id, status FROM orders WHERE id = $1 FOR UPDATE', [id]);
    if (existing.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
    }

    const previousStatus = existing.rows[0].status;

    await client.query(
      `UPDATE orders
       SET status = $1, updated_by_admin_id = $2, admin_notes = COALESCE($3, admin_notes)
       WHERE id = $4`,
      [status, req.admin.id, notes || null, id]
    );

    await client.query(
      `INSERT INTO order_status_logs (order_id, previous_status, new_status, changed_by_admin_id, notes)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, previousStatus, status, req.admin.id, notes || `Status diubah menjadi ${status}`]
    );

    await client.query('COMMIT');

    return res.json({
      success: true,
      message: `Status pesanan berhasil diperbarui menjadi "${status}".`,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('[Update Order Status Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui status pesanan.',
    });
  } finally {
    client.release();
  }
};

