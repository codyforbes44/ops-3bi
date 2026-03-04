import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Fleet from "./pages/Fleet";
import Drivers from "./pages/Drivers";
import Shipments from "./pages/Shipments";
import RoutesPage from "./pages/Routes";
import Deliveries from "./pages/Deliveries";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import CRM from "./pages/CRM";
import ERP from "./pages/ERP";
import Demo from "./pages/Demo";
import NotFound from "./pages/NotFound";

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
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
