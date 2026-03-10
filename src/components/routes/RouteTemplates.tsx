import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bookmark, Save, Trash2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface RouteTemplate {
  id: string;
  name: string;
  stops: number;
  lastUsed: string;
  distance: string;
}

const mockTemplates: RouteTemplate[] = [
  { id: "t1", name: "Downtown Loop", stops: 8, lastUsed: "2 days ago", distance: "45 km" },
  { id: "t2", name: "Airport Express", stops: 4, lastUsed: "1 week ago", distance: "62 km" },
  { id: "t3", name: "North Side Circuit", stops: 12, lastUsed: "3 days ago", distance: "78 km" },
  { id: "t4", name: "Weekend Express", stops: 6, lastUsed: "5 days ago", distance: "35 km" },
];

const RouteTemplates = () => {
  const [templates, setTemplates] = useState(mockTemplates);
  const [newName, setNewName] = useState("");
  const [selected, setSelected] = useState("");

  const saveTemplate = () => {
    if (!newName.trim()) { toast.error("Enter a template name"); return; }
    const t: RouteTemplate = { id: `t${Date.now()}`, name: newName, stops: Math.floor(4 + Math.random() * 10), lastUsed: "Just now", distance: `${Math.floor(20 + Math.random() * 80)} km` };
    setTemplates((p) => [t, ...p]);
    setNewName("");
    toast.success(`Template "${newName}" saved`);
  };

  const loadTemplate = () => {
    if (!selected) { toast.info("Select a template first"); return; }
    const t = templates.find((x) => x.id === selected);
    toast.success(`Loaded template "${t?.name}"`);
  };

  const deleteTemplate = (id: string) => {
    setTemplates((p) => p.filter((t) => t.id !== id));
    toast.success("Template deleted");
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-primary" /> Route Templates
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger className="h-8 text-xs flex-1"><SelectValue placeholder="Select template..." /></SelectTrigger>
            <SelectContent>
              {templates.map((t) => (
                <SelectItem key={t.id} value={t.id} className="text-xs">{t.name} ({t.stops} stops)</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={loadTemplate}>
            <RotateCcw className="h-3 w-3 mr-1" /> Load
          </Button>
        </div>
        <div className="flex gap-2">
          <Input placeholder="New template name..." value={newName} onChange={(e) => setNewName(e.target.value)} className="h-8 text-xs" />
          <Button size="sm" className="h-8 text-xs" onClick={saveTemplate}>
            <Save className="h-3 w-3 mr-1" /> Save
          </Button>
        </div>
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {templates.map((t) => (
            <div key={t.id} className="flex items-center gap-2 p-2 rounded-md border border-border/50 bg-muted/30 text-xs group">
              <Bookmark className="h-3 w-3 text-primary shrink-0" />
              <span className="font-medium flex-1 truncate">{t.name}</span>
              <Badge variant="outline" className="text-[10px]">{t.stops} stops</Badge>
              <span className="text-muted-foreground">{t.distance}</span>
              <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100" onClick={() => deleteTemplate(t.id)}>
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RouteTemplates;
