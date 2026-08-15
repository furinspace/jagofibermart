export type StockStatus = 'READY' | 'PRE_ORDER';

export type ProductCategory =
  | 'Roster Minimalis'
  | 'Loster Jalusi'
  | 'Panel Dinding 3D'
  | 'Ornamen & Pilar'
  | 'Aksesoris & Siku';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  dimension: string; // e.g. '20x20 cm', '30x30 cm', '20x40 cm'
  price: number;
  image_url: string;
  material_grade: string; // e.g. 'Fiberglass Resin Heavy Duty (1000+ Cetak)'
  weight_kg: number;
  stock_status: StockStatus;
  description: string;
  durability_prints: number;
  popular?: boolean;
}

export type OrderStatus =
  | 'MENUNGGU_DP'
  | 'DP_TERBAYAR'
  | 'PROSES_CETAK'
  | 'QC_FINISHING'
  | 'SIAP_KIRIM'
  | 'SELESAI';

export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_image: string;
  dimension: string;
  quantity: number;
  unit_price: number;
  custom_notes?: string;
}

export interface TrackingStep {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string; // e.g. PO-JF-202608-461
  created_at: string;
  updated_at: string;
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string;
  city: string;
  notes?: string;
  items: OrderItem[];
  total_value: number;
  dp_percent: number; // 30, 50, or 100
  dp_amount: number;
  remaining_balance: number;
  order_status: OrderStatus;
  tracking_history: TrackingStep[];
  expedition_name?: string;
  tracking_number?: string; // Nomor Resi
  estimated_completion?: string;
}

export interface CalculatorInput {
  wallWidthMeters: number;
  wallHeightMeters: number;
  rosterDimension: '20x20' | '30x30' | '20x40';
  targetDays: number;
  castsPerMoldPerDay: number;
}

export interface CalculatorResult {
  wallAreaSqM: number;
  rostersPerSqM: number;
  totalRostersNeeded: number;
  recommendedMoldsCount: number;
  estimatedProductionDays: number;
  estimatedMoldCost: number;
}
