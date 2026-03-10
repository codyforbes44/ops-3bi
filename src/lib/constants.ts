// Role constants
export const ROLES = {
  ADMIN: "admin",
  DISPATCHER: "dispatcher",
  DRIVER: "driver",
} as const;

// Vehicle types
export const VEHICLE_TYPES = ["van", "truck", "motorcycle", "car"] as const;

// Cargo types
export const CARGO_TYPES = ["general", "fragile", "perishable", "hazardous", "oversized"] as const;

// Priority levels
export const PRIORITIES = ["low", "normal", "high", "urgent"] as const;

// CRM Providers
export const CRM_PROVIDERS = [
  { value: "salesforce", label: "Salesforce", icon: "🟦" },
  { value: "hubspot", label: "HubSpot", icon: "🟠" },
  { value: "zoho", label: "Zoho", icon: "🟡" },
  { value: "other", label: "Other / Zapier", icon: "⚡" },
] as const;

// ERP Providers
export const ERP_PROVIDERS = [
  { id: "sap", name: "SAP", desc: "SAP S/4HANA, Business One" },
  { id: "oracle", name: "Oracle", desc: "Oracle ERP Cloud, NetSuite" },
  { id: "dynamics", name: "Microsoft Dynamics", desc: "Dynamics 365, Business Central" },
  { id: "netsuite", name: "NetSuite", desc: "Oracle NetSuite ERP" },
  { id: "other", name: "Other", desc: "Custom ERP via webhooks" },
] as const;

export const ERP_PROVIDER_LABELS: Record<string, string> = {
  sap: "SAP",
  oracle: "Oracle",
  dynamics: "Microsoft Dynamics",
  netsuite: "NetSuite",
  other: "Custom ERP",
};

export const CRM_PROVIDER_ICONS: Record<string, string> = {
  salesforce: "🟦",
  hubspot: "🟠",
  zoho: "🟡",
  other: "⚡",
};

// Maintenance alert threshold (14 days in ms)
export const MAINTENANCE_ALERT_THRESHOLD_MS = 14 * 24 * 60 * 60 * 1000;

// Chart colors
export const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--muted-foreground))",
  "hsl(var(--warning))",
] as const;

// Static analytics data
export const COST_DATA = [
  { month: "Jan", savings: 2400 },
  { month: "Feb", savings: 3100 },
  { month: "Mar", savings: 2800 },
  { month: "Apr", savings: 4200 },
  { month: "May", savings: 3800 },
  { month: "Jun", savings: 5100 },
] as const;

export const DELIVERY_PERFORMANCE_DATA = [
  { month: "Jan", onTime: 91, late: 9 },
  { month: "Feb", onTime: 93, late: 7 },
  { month: "Mar", onTime: 89, late: 11 },
  { month: "Apr", onTime: 94, late: 6 },
  { month: "May", onTime: 96, late: 4 },
  { month: "Jun", onTime: 94, late: 6 },
] as const;

export const FLEET_UTILIZATION_DATA = [
  { name: "Active", value: 65 },
  { name: "Idle", value: 20 },
  { name: "Maintenance", value: 15 },
] as const;

export const QUICK_STATS: ReadonlyArray<{ label: string; value: string; className?: string }> = [
  { label: "Avg Delivery Time", value: "2.4 hrs" },
  { label: "Deliveries/Day", value: "47" },
  { label: "Cost/Delivery", value: "$18.40" },
  { label: "Green Score", value: "A+", className: "text-secondary" },
];

// Impact / urgency color mapping
export const impactVariant = (impact: string) => {
  switch (impact) {
    case "high":
    case "critical":
      return "destructive" as const;
    case "medium":
    case "warning":
      return "default" as const;
    default:
      return "secondary" as const;
  }
};
