-- ============================================================================
-- DISUBAK - AGRICULTURAL DRONE SPRAYING SERVICE
-- Skema Database PostgreSQL (Normalized 3NF)
-- ============================================================================

-- Aktifkan ekstensi UUID untuk Primary Key yang aman terhadap serangan ID Enumeration
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ENUM TYPES
-- ============================================================================
DO $$ BEGIN
    CREATE TYPE admin_role AS ENUM ('super_admin', 'operational_admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('Menunggu', 'Diproses', 'Selesai');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 2. TABEL MASTER SATUAN LAHAN (land_units)
-- Menyimpan satuan luas lahan tradisional & standar beserta faktor konversi ke m2
-- ============================================================================
CREATE TABLE IF NOT EXISTS land_units (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,          -- Contoh: 'm2', 'are', 'ha', 'ru', 'tumbak'
    name VARCHAR(50) NOT NULL UNIQUE,          -- 'Meter Persegi', 'Are', 'Hektar', 'Ru', 'Tumbak'
    to_sqm_factor NUMERIC(12, 4) NOT NULL,     -- Faktor konversi ke Meter Persegi (m²)
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed data satuan lahan standar & lokal Indonesia
INSERT INTO land_units (code, name, to_sqm_factor, description) VALUES
    ('m2', 'Meter Persegi', 1.0000, 'Satuan standar internasional (1 m²)'),
    ('are', 'Are', 100.0000, '1 Are setara dengan 100 m²'),
    ('ha', 'Hektar', 10000.0000, '1 Hektar setara dengan 10.000 m²'),
    ('ru', 'Ru', 14.0625, 'Satuan tradisional Jawa (1 Ru ≈ 14,0625 m² atau 1/400 bau)'),
    ('tumbak', 'Tumbak', 14.0625, 'Satuan tradisional Sunda/Jawa Barat (1 Tumbak ≈ 14,0625 m²)')
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 3. TABEL PENGGUNA ADMIN (admins)
-- Digunakan untuk autentikasi Admin Panel & fitur Pengaturan Akun (CRUD Admin)
-- ============================================================================
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,       -- Disimpan menggunakan Bcrypt (cost factor >= 12)
    role admin_role NOT NULL DEFAULT 'operational_admin',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);

-- ============================================================================
-- 4. TABEL PELANGGAN / PETANI (customers)
-- Normalisasi data pelanggan agar nomor WhatsApp yang sama terdata rapi
-- ============================================================================
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    whatsapp_number VARCHAR(25) NOT NULL UNIQUE, -- Dinormalisasi ke format E.164 (contoh: 6281234567890)
    address TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_whatsapp ON customers(whatsapp_number);

-- ============================================================================
-- 5. TABEL PESANAN PENYEMPROTAN DRONE (orders)
-- Menyimpan transaksi pemesanan dari Landing Page
-- ============================================================================
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(25) NOT NULL UNIQUE,    -- Contoh: 'DRN-20261109-0001'
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    
    -- Snapshot data pelanggan saat pemesanan (menjaga integritas historis)
    customer_name VARCHAR(120) NOT NULL,
    customer_address TEXT NOT NULL,
    whatsapp_number VARCHAR(25) NOT NULL,
    
    -- Detail Luas Lahan & Relasi ke land_units
    land_area NUMERIC(12, 2) NOT NULL CHECK (land_area > 0),
    land_unit_id INTEGER NOT NULL REFERENCES land_units(id) ON DELETE RESTRICT,
    land_area_sqm NUMERIC(14, 2) NOT NULL,     -- Hasil kalkulasi otomatis dalam m² untuk analitik
    
    -- Titik Koordinat GPS Lahan (Geolocation API)
    latitude NUMERIC(10, 7) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(10, 7) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    gps_accuracy_meters NUMERIC(8, 2),         -- Akurasi GPS dalam meter dari browser
    
    -- Status Pesanan ('Menunggu', 'Diproses', 'Selesai')
    status order_status NOT NULL DEFAULT 'Menunggu',
    
    -- Pelacakan Admin yang memproses
    updated_by_admin_id UUID REFERENCES admins(id) ON DELETE SET NULL,
    admin_notes TEXT,
    
    -- Metadata Keamanan
    client_ip INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);

-- ============================================================================
-- 6. TABEL RIWAYAT PERUBAHAN STATUS PESANAN (order_status_logs)
-- Audit trail setiap kali Admin mengubah status pesanan
-- ============================================================================
CREATE TABLE IF NOT EXISTS order_status_logs (
    id BIGSERIAL PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    previous_status order_status,
    new_status order_status NOT NULL,
    changed_by_admin_id UUID REFERENCES admins(id) ON DELETE SET NULL,
    notes TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_status_logs_order_id ON order_status_logs(order_id);

-- ============================================================================
-- 7. TRIGGER OTOMATIS UPDATE KOLOM updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_admins_updated_at ON admins;
CREATE TRIGGER set_admins_updated_at
    BEFORE UPDATE ON admins
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS set_customers_updated_at ON customers;
CREATE TRIGGER set_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

DROP TRIGGER IF EXISTS set_orders_updated_at ON orders;
CREATE TRIGGER set_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

