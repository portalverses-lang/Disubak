require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function seedDatabase() {
  const client = await db.pool.connect();
  try {
    console.log('🌱 Memulai proses migrasi skema & seeding database PostgreSQL...');

    // 1. Jalankan schema.sql
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await client.query(schemaSql);
    console.log('✅ Skema tabel PostgreSQL berhasil dibuat/diverifikasi.');

    // 2. Seed Akun Admin Utama (Super Admin) & Admin Operasional
    const superAdminHash = await bcrypt.hash('AdminDisubak2026!', 12);
    const opsAdminHash = await bcrypt.hash('OpsDisubak2026!', 12);

    await client.query(
      `INSERT INTO admins (full_name, email, password_hash, role, is_active)
       VALUES
         ('Ir. Hendra Wijaya (Admin Utama)', 'admin@disubak.id', $1, 'super_admin', TRUE),
         ('Rizky Pratama (Koordinator Pilot Drone)', 'operasional@disubak.id', $2, 'operational_admin', TRUE)
       ON CONFLICT (email) DO NOTHING`,
      [superAdminHash, opsAdminHash]
    );
    console.log('✅ Akun default Super Admin & Admin Operasional berhasil disiapkan.');

    console.log('🎉 Proses seeding selesai!');
  } catch (error) {
    console.error('❌ Gagal melakukan seeding database:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await db.pool.end();
  }
}

seedDatabase();

