import { LandUnitName } from '@/types';

export interface LandUnitOption {
  name: LandUnitName;
  code: string;
  toSqmFactor: number;
  description: string;
}

export const LAND_UNIT_OPTIONS: LandUnitOption[] = [
  {
    name: 'Meter Persegi',
    code: 'm²',
    toSqmFactor: 1,
    description: '1 m² = 1 Meter Persegi',
  },
  {
    name: 'Are',
    code: 'are',
    toSqmFactor: 100,
    description: '1 Are = 100 m²',
  },
  {
    name: 'Hektar',
    code: 'ha',
    toSqmFactor: 10000,
    description: '1 Hektar = 10.000 m²',
  },
  {
    name: 'Ru',
    code: 'ru',
    toSqmFactor: 14.0625,
    description: '1 Ru (Jawa) ≈ 14,0625 m²',
  },
  {
    name: 'Tumbak',
    code: 'tumbak',
    toSqmFactor: 14.0625,
    description: '1 Tumbak (Sunda) ≈ 14,0625 m²',
  },
];

export function convertToSquareMeters(value: number, unit: LandUnitName): number {
  const found = LAND_UNIT_OPTIONS.find((u) => u.name === unit);
  const factor = found ? found.toSqmFactor : 1;
  return Number((value * factor).toFixed(2));
}

export function formatAreaSummary(value: number, unit: LandUnitName): string {
  if (!value || isNaN(value) || value <= 0) return '0 m²';
  const sqm = convertToSquareMeters(value, unit);
  const hectares = (sqm / 10000).toFixed(3);
  return `${sqm.toLocaleString('id-ID')} m² (≈ ${hectares} Ha)`;
}

