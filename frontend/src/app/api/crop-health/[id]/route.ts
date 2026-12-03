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
import { CropHealthDataType, CropHealthStatus } from '@/types';

const VALID_TYPES: CropHealthDataType[] = ['puts', 'multispectral'];
const VALID_STATUSES: CropHealthStatus[] = ['Sehat Optimal', 'Perlu Pemupukan', 'Waspada Hama'];

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const body = await request.json();

    const db = readDb();
    const index = db.cropHealthPoints.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Titik data tidak ditemukan.' },
        { status: 404 }
      );
    }

    const existing = db.cropHealthPoints[index];
    const latitude = body.latitude !== undefined ? Number(body.latitude) : existing.latitude;
    const longitude = body.longitude !== undefined ? Number(body.longitude) : existing.longitude;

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

    db.cropHealthPoints[index] = {
      ...existing,
      dataType: VALID_TYPES.includes(body.dataType) ? body.dataType : existing.dataType,
      locationName:
        body.locationName !== undefined
          ? sanitizeServerInput(body.locationName)
          : existing.locationName,
      district:
        body.district !== undefined ? sanitizeServerInput(body.district) : existing.district,
      regency: body.regency !== undefined ? sanitizeServerInput(body.regency) : existing.regency,
      commodity:
        body.commodity !== undefined ? sanitizeServerInput(body.commodity) : existing.commodity,
      latitude,
      longitude,
      healthStatus: VALID_STATUSES.includes(body.healthStatus)
        ? body.healthStatus
        : existing.healthStatus,
      vulnerablePests:
        body.vulnerablePests !== undefined
          ? sanitizeServerInput(body.vulnerablePests)
          : existing.vulnerablePests,
      recommendedCrops:
        body.recommendedCrops !== undefined
          ? sanitizeServerInput(body.recommendedCrops)
          : existing.recommendedCrops,
      sources:
        body.sources !== undefined ? sanitizeSources(body.sources) : existing.sources,
      soilPh: body.soilPh !== undefined ? sanitizeServerInput(body.soilPh) : existing.soilPh,
      nitrogenLevel:
        body.nitrogenLevel !== undefined
          ? sanitizeServerInput(body.nitrogenLevel)
          : existing.nitrogenLevel,
      phosphorusLevel:
        body.phosphorusLevel !== undefined
          ? sanitizeServerInput(body.phosphorusLevel)
          : existing.phosphorusLevel,
      potassiumLevel:
        body.potassiumLevel !== undefined
          ? sanitizeServerInput(body.potassiumLevel)
          : existing.potassiumLevel,
      fertilizerRecommendation:
        body.fertilizerRecommendation !== undefined
          ? sanitizeServerInput(body.fertilizerRecommendation)
          : existing.fertilizerRecommendation,
      areaSize:
        body.areaSize !== undefined ? sanitizeServerInput(body.areaSize) : existing.areaSize,
      plantAgeHst:
        body.plantAgeHst !== undefined
          ? sanitizeServerInput(body.plantAgeHst)
          : existing.plantAgeHst,
      ndviScore:
        body.ndviScore !== undefined ? sanitizeServerInput(body.ndviScore) : existing.ndviScore,
      photoUrl:
        body.photoUrl !== undefined ? sanitizeImageUrl(body.photoUrl) : existing.photoUrl,
      notes: body.notes !== undefined ? sanitizeServerInput(body.notes) : existing.notes,
      updatedAt: new Date().toISOString(),
    };

    writeDb(db);

    return NextResponse.json({
      success: true,
      message: `Titik data "${db.cropHealthPoints[index].locationName}" berhasil diperbarui.`,
      point: db.cropHealthPoints[index],
    });
  } catch (err) {
    console.error('[PUT /api/crop-health/[id]]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui titik data.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const db = readDb();
    const index = db.cropHealthPoints.findIndex((p) => p.id === id);

    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Titik data tidak ditemukan.' },
        { status: 404 }
      );
    }

    const deleted = db.cropHealthPoints.splice(index, 1)[0];
    writeDb(db);

    return NextResponse.json({
      success: true,
      message: `Titik data "${deleted.locationName}" berhasil dihapus dari peta.`,
    });
  } catch (err) {
    console.error('[DELETE /api/crop-health/[id]]', err);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus titik data.' },
      { status: 500 }
    );
  }
}
