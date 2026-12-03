export type LandUnitName = 'Meter Persegi' | 'Are' | 'Hektar' | 'Ru' | 'Tumbak';

export type OrderStatus = 'Menunggu' | 'Diproses' | 'Selesai';

export type AdminRole = 'super_admin' | 'operational_admin';

export interface BookingFormPayload {
  fullName: string;
  address: string;
  whatsappNumber: string;
  landArea: number | string;
  landUnit: LandUnitName;
  latitude: number | string;
  longitude: number | string;
  gpsAccuracy?: number | null;
}

export interface OrderItem {
  id: string;
  orderCode: string;
  fullName: string;
  address: string;
  whatsappNumber: string;
  landArea: number;
  landUnit: LandUnitName;
  landAreaSqm: number;
  latitude: number;
  longitude: number;
  gpsAccuracy?: number | null;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  totalAreaSqm: number;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export type ProductCategory =
  | 'Pupuk'
  | 'Pestisida & Nutrisi'
  | 'Benih Unggul'
  | 'Alat Pertanian'
  | 'Lainnya';

export type ProductStockStatus = 'Tersedia' | 'Stok Terbatas' | 'Habis';

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  unit: string;
  imageUrl: string;
  stockStatus: ProductStockStatus;
  whatsappNumber?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CropHealthDataType = 'puts' | 'multispectral';

export type CropHealthStatus = 'Sehat Optimal' | 'Perlu Pemupukan' | 'Waspada Hama';

export type NutrientLevel = 'Rendah' | 'Sedang' | 'Tinggi';

export interface DataSourceRef {
  label: string;
  url: string;
}

export interface CropHealthPoint {
  id: string;
  dataType: CropHealthDataType;
  locationName: string;
  district?: string;
  regency: string;
  commodity: string;
  latitude: number;
  longitude: number;
  healthStatus: CropHealthStatus;
  vulnerablePests: string;
  recommendedCrops?: string;
  sources?: DataSourceRef[];
  // Khusus Data PUTS (Perangkat Uji Tanah Sawah)
  soilPh?: string;
  nitrogenLevel?: NutrientLevel | string;
  phosphorusLevel?: NutrientLevel | string;
  potassiumLevel?: NutrientLevel | string;
  fertilizerRecommendation?: string;
  // Khusus Data Multispektral / Indeks Vegetasi
  areaSize?: string;
  plantAgeHst?: string;
  ndviScore?: string;
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}



