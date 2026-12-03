import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getAuthenticatedAdmin,
  readDb,
  sanitizeImageUrl,
  sanitizeServerInput,
  sanitizeSources,
  validateCsrfRequest,
  writeDb,
} from '@/lib/serverStore';
import { CropHealthDataType, CropHealthPoint, CropHealthStatus } from '@/types';

const VALID_TYPES: CropHealthDataType[] = ['puts', 'multispectral'];
const VALID_STATUSES: CropHealthStatus[] = ['Sehat Optimal', 'Perlu Pemupukan', 'Waspada Hama'];

export async function GET() {
  try {
    const db = readDb();
    return NextResponse.json({
      success: true,
      points: db.cropHealthPoints,
    });
  } catch (err) {
    console.error('[GET /api/crop-health]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat data peta kesehatan tanaman.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid.' },
        { status: 401 }
      );
    }

    const csrfValid = await validateCsrfRequest(request);
    if (!csrfValid) {
      return NextResponse.json(
        { success: false, message: 'Token CSRF tidak valid.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const dataType: CropHealthDataType = VALID_TYPES.includes(body.dataType)
      ? body.dataType
      : 'puts';
    const locationName = sanitizeServerInput(body.locationName);
    const district = sanitizeServerInput(body.district);
    const regency = sanitizeServerInput(body.regency) || 'Bali';
    const commodity = sanitizeServerInput(body.commodity) || 'Padi Sawah';
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);
    const healthStatus: CropHealthStatus = VALID_STATUSES.includes(body.healthStatus)
      ? body.healthStatus
      : 'Sehat Optimal';
    const vulnerablePests = sanitizeServerInput(body.vulnerablePests);

    if (locationName.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Nama lokasi / Subak minimal 2 karakter.' },
        { status: 400 }
      );
    }
    if (
      isNaN(latitude) ||
      isNaN(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        { success: false, message: 'Koordinat Latitude dan Longitude harus valid.' },
        { status: 400 }
      );
    }
    if (vulnerablePests.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Mohon isi jenis hama yang rentan/sering terjangkit.' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const newPoint: CropHealthPoint = {
      id: `chp-${dataType === 'puts' ? 'puts' : 'ms'}-${crypto.randomUUID().slice(0, 6)}`,
      dataType,
      locationName,
      district,
      regency,
      commodity,
      latitude,
      longitude,
      healthStatus,
      vulnerablePests,
      recommendedCrops: sanitizeServerInput(body.recommendedCrops),
      sources: sanitizeSources(body.sources),
      soilPh: sanitizeServerInput(body.soilPh),
      nitrogenLevel: sanitizeServerInput(body.nitrogenLevel),
      phosphorusLevel: sanitizeServerInput(body.phosphorusLevel),
      potassiumLevel: sanitizeServerInput(body.potassiumLevel),
      fertilizerRecommendation: sanitizeServerInput(body.fertilizerRecommendation),
      areaSize: sanitizeServerInput(body.areaSize),
      plantAgeHst: sanitizeServerInput(body.plantAgeHst),
      ndviScore: sanitizeServerInput(body.ndviScore),
      photoUrl: sanitizeImageUrl(body.photoUrl),
      notes: sanitizeServerInput(body.notes),
      createdAt: now,
      updatedAt: now,
    };

    const db = readDb();
    db.cropHealthPoints.unshift(newPoint);
    writeDb(db);

    return NextResponse.json(
      {
        success: true,
        message: `Titik data "${newPoint.locationName}" berhasil ditambahkan ke Peta Kesehatan Bali.`,
        point: newPoint,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/crop-health]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan titik data kesehatan tanaman.' },
      { status: 500 }
    );
  }
}
