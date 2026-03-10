import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

// Domain model types derived from database schema
export type Vehicle = Tables<"vehicles">;
export type VehicleInsert = TablesInsert<"vehicles">;
export type VehicleUpdate = TablesUpdate<"vehicles">;

export type Shipment = Tables<"shipments">;
export type ShipmentInsert = TablesInsert<"shipments">;

export type Driver = Tables<"drivers">;
export type DriverInsert = TablesInsert<"drivers">;

export type Route = Tables<"routes">;
export type Delivery = Tables<"deliveries">;

export type CRMConnection = Tables<"crm_connections">;
export type CRMContact = Tables<"crm_contacts">;
export type CRMOrder = Tables<"crm_orders">;
export type CRMSyncLog = Tables<"crm_sync_logs">;

export type ERPConnection = Tables<"erp_connections">;
export type ERPInventory = Tables<"erp_inventory">;
export type ERPOrder = Tables<"erp_orders">;
export type ERPSyncLog = Tables<"erp_sync_logs">;

export type Profile = Tables<"profiles">;
export type UserSetting = Tables<"user_settings">;
export type AuditLog = Tables<"audit_logs">;

// UI-specific types
export interface DashboardStats {
  vehicles: number;
  shipments: number;
  deliveries: number;
  routes: number;
}

export interface MaintenanceAlert {
  id: string;
  name: string;
  next_maintenance_date: string;
  mileage_km: number | null;
  status: string;
}

export interface ChurnPrediction {
  name: string;
  reason: string;
  recommended_action: string;
  risk_score: "high" | "medium" | "low";
}

export interface MaintenancePrediction {
  vehicle_name: string;
  urgency: "critical" | "warning" | "normal";
  predicted_issue: string;
  recommended_action: string;
  estimated_days_until_service: number;
}

export interface AnalyticsInsight {
  title: string;
  description: string;
  category: string;
  impact: "high" | "medium" | "low";
}

export interface CostDataPoint {
  month: string;
  savings: number;
}

export interface DeliveryPerformancePoint {
  month: string;
  onTime: number;
  late: number;
}

export interface FleetUtilizationSegment {
  name: string;
  value: number;
}
