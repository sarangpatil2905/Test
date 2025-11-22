// Enums matching database
export type DocState = 'draft' | 'waiting' | 'assigned' | 'done' | 'cancelled';
export type PickingType = 'receipt' | 'delivery' | 'internal';
export type LedgerRef = 'stock_picking' | 'adjustment' | 'manual';

// Database Models
export interface Partner {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  created_at: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address?: string;
  created_at: string;
}

export interface Location {
  id: string;
  warehouse_id: string;
  name: string;
  parent_location_id?: string;
  usage?: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  sku?: string;
  category_id?: string;
  uom?: string;
  cost_price?: number;
  sales_price?: number;
  created_at: string;
}

export interface StockLot {
  id: string;
  name?: string;
  vendor_id?: string;
  ref?: string;
  expiry_date?: string;
  manufacture_date?: string;
  created_at: string;
}

export interface StockPicking {
  id: string;
  reference_no?: string;
  picking_type: PickingType;
  partner_id?: string;
  location_id?: string;
  location_dest_id?: string;
  state: DocState;
  created_by?: string;
  created_at: string;
}

export interface StockMove {
  id: string;
  picking_id?: string;
  product_id: string;
  qty_demand: number;
  qty_done: number;
  price_unit?: number;
  location_id?: string;
  location_dest_id?: string;
  state: DocState;
  created_at: string;
}

export interface StockItem {
  id: string;
  product_id: string;
  warehouse_id: string;
  location_id?: string;
  lot_id?: string;
  quantity: number;
  reserved: number;
  created_at: string;
}

export interface StockLedger {
  id: string;
  product_id?: string;
  warehouse_id?: string;
  location_id?: string;
  lot_id?: string;
  qty_delta: number;
  reference_type: LedgerRef;
  reference_id?: string;
  created_by?: string;
  reason?: string; 
  created_at: string;
}

// API Request/Response Types
export interface OperationHeader {
  picking_type: PickingType;
  reference_no?: string;
  warehouse_id: string;
  partner_id?: string;
  locations: {
    source_id?: string;
    destination_id?: string;
  };
}

export interface OperationItem {
  product_id?: string;
  qty: number;
  uom?: string;
  lot_id?: string;
  lot_name?: string;
  expiry_date?: string;
  unit_price?: number;
  product_name_fallback?: string;
  sku_fallback?: string;
  category_fallback?: string;
}

export interface OperationMeta {
  user_id?: string;
  notes?: string;
}

export interface ValidateOperationRequest {
  operation_header: OperationHeader;
  items: OperationItem[];
  meta?: OperationMeta;
}

export interface DashboardResponse {
  kpis: {
    total_items: number;
    total_value: number;
    low_stock_count: number;
    pending_receipts: number;
    pending_deliveries: number;
  };
  charts: {
    categories: Array<{ label: string; value: number }>;
    activity: Array<{ date: string; in: number; out: number }>;
  };
  alerts: Array<{
    product_name: string;
    sku?: string;
    current: number;
    min: number;
  }>;
}

export interface OperationListItem {
  id: string;
  reference: string;
  partner?: string;
  scheduled_date?: string;
  status: DocState;
  item_count: number;
}

export interface AvailableStockItem {
  product_id: string;
  product_name: string;
  lot_id?: string;
  lot_name?: string;
  quantity: number;
  location_id: string;
}

