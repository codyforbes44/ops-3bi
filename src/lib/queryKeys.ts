export const queryKeys = {
  // Dashboard
  dashboardStats: ["dashboard", "stats"] as const,
  recentShipments: ["dashboard", "recentShipments"] as const,
  maintenanceAlerts: ["dashboard", "maintenanceAlerts"] as const,
  onboardingProgress: (userId: string) => ["onboarding", userId] as const,

  // Vehicles
  vehicles: ["vehicles"] as const,

  // Shipments
  shipments: ["shipments"] as const,
  pendingShipments: ["shipments", "pending"] as const,

  // Drivers
  drivers: ["drivers"] as const,

  // Routes
  routes: ["routes"] as const,

  // Deliveries
  deliveries: ["deliveries"] as const,

  // CRM
  crmConnections: ["crm", "connections"] as const,
  crmContacts: ["crm", "contacts"] as const,
  crmOrders: ["crm", "orders"] as const,
  crmSyncLogs: ["crm", "syncLogs"] as const,
  crmPendingOrders: ["crm", "orders", "pending"] as const,

  // ERP
  erpConnections: ["erp", "connections"] as const,
  erpInventory: ["erp", "inventory"] as const,
  erpOrders: ["erp", "orders"] as const,
  erpSyncLogs: ["erp", "syncLogs"] as const,
  erpLowStock: ["erp", "lowStock"] as const,
  erpPendingOrderCount: ["erp", "pendingOrderCount"] as const,

  // Settings
  userSettings: (userId: string) => ["settings", userId] as const,
  auditLogs: ["auditLogs"] as const,

  // Geofences
  geofences: ["geofences"] as const,
  geofenceViolations: ["geofence", "violations"] as const,
} as const;
