import { useState } from "react";
import { cn } from "@/lib/utils";
import { Shield, Plus, Trash2, Circle, Hexagon, MapPin, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGeofences, useAddGeofence, useDeleteGeofence, type Geofence } from "@/hooks/useGeofences";
import { toast } from "@/hooks/use-toast";

const PRESET_ZONES = [
  { name: "Chicago Metro", lat: 41.878, lng: -87.630, radius: 15 },
  { name: "O'Hare Airport", lat: 41.974, lng: -87.907, radius: 3 },
  { name: "Downtown Loop", lat: 41.882, lng: -87.628, radius: 2 },
];

const ZONE_COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6"];

interface GeofencePanelProps {
  onGeofenceCreated?: () => void;
}

export default function GeofencePanel({ onGeofenceCreated }: GeofencePanelProps) {
  const { data: geofences = [], isLoading } = useGeofences();
  const addMutation = useAddGeofence();
  const deleteMutation = useDeleteGeofence();

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<"circle" | "preset">("circle");
  const [name, setName] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [radius, setRadius] = useState("5");
  const [color, setColor] = useState(ZONE_COLORS[0]);
  const [presetIndex, setPresetIndex] = useState<string>("0");

  const handleAdd = async () => {
    let geoData: Parameters<typeof addMutation.mutateAsync>[0];

    if (formType === "preset") {
      const preset = PRESET_ZONES[Number(presetIndex)];
      geoData = {
        name: preset.name,
        zone_type: "circle",
        center_lat: preset.lat,
        center_lng: preset.lng,
        radius_km: preset.radius,
        color,
        user_id: "00000000-0000-0000-0000-000000000000", // demo placeholder
      };
    } else {
      if (!name || !lat || !lng || !radius) {
        toast({ title: "Missing fields", description: "Fill all fields", variant: "destructive" });
        return;
      }
      geoData = {
        name,
        zone_type: "circle",
        center_lat: parseFloat(lat),
        center_lng: parseFloat(lng),
        radius_km: parseFloat(radius),
        color,
        user_id: "00000000-0000-0000-0000-000000000000",
      };
    }

    try {
      await addMutation.mutateAsync(geoData);
      toast({ title: "Geofence created" });
      setShowForm(false);
      setName("");
      setLat("");
      setLng("");
      setRadius("5");
      onGeofenceCreated?.();
    } catch {
      toast({ title: "Failed to create geofence", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Geofence removed" });
    } catch {
      toast({ title: "Failed to delete", variant: "destructive" });
    }
  };

  const iconForType = (t: string) => {
    if (t === "polygon") return <Hexagon className="h-3 w-3" />;
    if (t === "preset") return <MapPin className="h-3 w-3" />;
    return <Circle className="h-3 w-3" />;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2.5 border-b border-border/50 flex items-center gap-2">
        <Shield className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold font-display">Geofences</span>
        <span className="ml-auto text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {geofences.length}
        </span>
      </div>

      {/* Add button */}
      {!showForm && (
        <div className="px-2 py-2 border-b border-border/50">
          <Button size="sm" variant="outline" className="w-full h-7 text-xs gap-1" onClick={() => setShowForm(true)}>
            <Plus className="h-3 w-3" /> Add Zone
          </Button>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="px-2.5 py-2 border-b border-border/50 space-y-2 bg-muted/30">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">New Zone</span>
            <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => setShowForm(false)}>
              <X className="h-3 w-3" />
            </Button>
          </div>

          <Select value={formType} onValueChange={(v) => setFormType(v as "circle" | "preset")}>
            <SelectTrigger className="h-7 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="circle">Radius from point</SelectItem>
              <SelectItem value="preset">Preset zone</SelectItem>
            </SelectContent>
          </Select>

          {formType === "preset" ? (
            <Select value={presetIndex} onValueChange={setPresetIndex}>
              <SelectTrigger className="h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRESET_ZONES.map((z, i) => (
                  <SelectItem key={i} value={String(i)}>{z.name} ({z.radius} km)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <>
              <Input placeholder="Zone name" value={name} onChange={(e) => setName(e.target.value)} className="h-7 text-xs" />
              <div className="grid grid-cols-2 gap-1.5">
                <Input placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} className="h-7 text-xs" />
                <Input placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} className="h-7 text-xs" />
              </div>
              <div className="flex items-center gap-1.5">
                <Label className="text-[10px] text-muted-foreground w-14">Radius</Label>
                <Input placeholder="km" value={radius} onChange={(e) => setRadius(e.target.value)} className="h-7 text-xs flex-1" />
              </div>
            </>
          )}

          <div className="flex gap-1">
            {ZONE_COLORS.map((c) => (
              <button
                key={c}
                className={cn(
                  "h-5 w-5 rounded-full border-2 transition-transform",
                  color === c ? "border-foreground scale-110" : "border-transparent"
                )}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>

          <Button size="sm" className="w-full h-7 text-xs" onClick={handleAdd} disabled={addMutation.isPending}>
            {addMutation.isPending ? "Creating…" : "Create Zone"}
          </Button>
        </div>
      )}

      {/* List */}
      <ScrollArea className="flex-1">
        <div className="p-1.5 space-y-0.5">
          {isLoading && <p className="text-[10px] text-muted-foreground px-2 py-4 text-center">Loading…</p>}
          {!isLoading && geofences.length === 0 && (
            <p className="text-[10px] text-muted-foreground px-2 py-4 text-center">No geofences yet</p>
          )}
          {geofences.map((g) => (
            <div
              key={g.id}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-accent/10 transition-colors group"
            >
              <div
                className="flex-shrink-0 h-6 w-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: g.color + "22", color: g.color }}
              >
                {iconForType(g.zone_type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate">{g.name}</p>
                <p className="text-[10px] text-muted-foreground">
                  {g.zone_type === "circle" && g.radius_km ? `${g.radius_km} km radius` : g.zone_type}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleDelete(g.id)}
              >
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
