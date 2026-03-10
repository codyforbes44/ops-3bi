import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LayoutDashboard, Package, Route, Truck, Users, Map, BarChart3, Settings, Link2, Boxes } from "lucide-react";

const routes = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Shipments", path: "/shipments", icon: Package },
  { label: "Routes", path: "/routes", icon: Route },
  { label: "Fleet", path: "/fleet", icon: Truck },
  { label: "Drivers", path: "/drivers", icon: Users },
  { label: "Deliveries", path: "/deliveries", icon: Map },
  { label: "CRM", path: "/crm", icon: Link2 },
  { label: "ERP", path: "/erp", icon: Boxes },
  { label: "Analytics", path: "/analytics", icon: BarChart3 },
  { label: "Settings", path: "/settings", icon: Settings },
];

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelect = useCallback((path: string) => {
    setOpen(false);
    navigate(path);
  }, [navigate]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="overflow-hidden p-0 max-w-lg">
        <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground">
          <CommandInput placeholder="Type a command or search..." />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Navigation">
              {routes.map((r) => (
                <CommandItem key={r.path} onSelect={() => handleSelect(r.path)} className="cursor-pointer">
                  <r.icon className="mr-2 h-4 w-4" />
                  <span>{r.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default CommandPalette;
