import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import { lazy, Suspense } from "react";

const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Fleet = lazy(() => import("./pages/Fleet"));
const Drivers = lazy(() => import("./pages/Drivers"));
const Shipments = lazy(() => import("./pages/Shipments"));
const RoutesPage = lazy(() => import("./pages/Routes"));
const Deliveries = lazy(() => import("./pages/Deliveries"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Settings = lazy(() => import("./pages/Settings"));
const CRM = lazy(() => import("./pages/CRM"));
const ERP = lazy(() => import("./pages/ERP"));
const Demo = lazy(() => import("./pages/Demo"));
const GeofenceViolations = lazy(() => import("./pages/GeofenceViolations"));
const Track = lazy(() => import("./pages/Track"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/demo" element={<Demo />} />
                  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/fleet" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><Fleet /></ProtectedRoute>} />
                  <Route path="/drivers" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><Drivers /></ProtectedRoute>} />
                  <Route path="/shipments" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><Shipments /></ProtectedRoute>} />
                  <Route path="/routes" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><RoutesPage /></ProtectedRoute>} />
                  <Route path="/deliveries" element={<ProtectedRoute><Deliveries /></ProtectedRoute>} />
                  <Route path="/analytics" element={<ProtectedRoute allowedRoles={["admin"]}><Analytics /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute allowedRoles={["admin"]}><Settings /></ProtectedRoute>} />
                  <Route path="/crm" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><CRM /></ProtectedRoute>} />
                  <Route path="/erp" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><ERP /></ProtectedRoute>} />
                  <Route path="/violations" element={<ProtectedRoute><GeofenceViolations /></ProtectedRoute>} />
                  <Route path="/track/:trackingId" element={<Track />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
