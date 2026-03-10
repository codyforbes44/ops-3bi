import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  LayoutDashboard, Truck, Users, Package, Map, BarChart3, Settings, LogOut, Route, Link2, Boxes, ShieldAlert,
} from "lucide-react";

const AppSidebar = () => {
  const { user, profile, roles, signOut, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Shipments", icon: Package, path: "/shipments" },
    { label: "Routes", icon: Route, path: "/routes" },
    { label: "Fleet", icon: Truck, path: "/fleet" },
    { label: "Drivers", icon: Users, path: "/drivers" },
    { label: "Deliveries", icon: Map, path: "/deliveries" },
    { label: "CRM", icon: Link2, path: "/crm" },
    { label: "ERP", icon: Boxes, path: "/erp" },
    { label: "Analytics", icon: BarChart3, path: "/analytics" },
    { label: "Violations", icon: ShieldAlert, path: "/violations" },
    { label: "Settings", icon: Settings, path: "/settings" },
  ];

  const initials = (profile?.full_name || user?.email || "Demo")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Sidebar collapsible="icon" className="hidden md:flex">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/dashboard")}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary shrink-0">
            <Truck className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <h2 className="font-display text-lg font-bold text-sidebar-primary-foreground leading-tight">Logistics Platform</h2>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    isActive={location.pathname === item.path}
                    onClick={() => navigate(item.path)}
                    tooltip={item.label}
                    aria-current={location.pathname === item.path ? "page" : undefined}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-3">
        {!collapsed && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-sidebar-foreground/50">Theme</span>
            <ThemeToggle />
          </div>
        )}
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">{initials}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-primary-foreground truncate">{profile?.full_name || "Demo User"}</p>
              <p className="text-xs text-sidebar-foreground/50 capitalize">{isDemoMode ? "demo" : roles[0] || "member"}</p>
            </div>
          )}
          {!isDemoMode && (
            <button onClick={() => { signOut(); navigate("/auth"); }} className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors shrink-0">
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
