import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Keyboard } from "lucide-react";

const shortcuts = [
  { keys: ["⌘", "K"], description: "Open command palette" },
  { keys: ["?"], description: "Show keyboard shortcuts" },
  { keys: ["G", "D"], description: "Go to Dashboard" },
  { keys: ["G", "F"], description: "Go to Fleet" },
  { keys: ["G", "R"], description: "Go to Routes" },
  { keys: ["G", "S"], description: "Go to Shipments" },
  { keys: ["G", "A"], description: "Go to Analytics" },
  { keys: ["Esc"], description: "Close modal / panel" },
];

const goMap: Record<string, string> = {
  d: "/dashboard",
  f: "/fleet",
  r: "/routes",
  s: "/shipments",
  a: "/analytics",
};

const KeyboardShortcutsModal = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const pendingG = useRef(false);
  const gTimer = useRef<ReturnType<typeof setTimeout>>();

  const isInput = useCallback((e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    return t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t.isContentEditable;
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isInput(e)) return;

      if (e.key === "?" && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setOpen(true);
        return;
      }

      if (e.key.toLowerCase() === "g" && !e.ctrlKey && !e.metaKey) {
        pendingG.current = true;
        clearTimeout(gTimer.current);
        gTimer.current = setTimeout(() => { pendingG.current = false; }, 800);
        return;
      }

      if (pendingG.current) {
        const dest = goMap[e.key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          navigate(dest);
        }
        pendingG.current = false;
        clearTimeout(gTimer.current);
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      clearTimeout(gTimer.current);
    };
  }, [navigate, isInput]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Keyboard className="h-5 w-5" /> Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-1.5 mt-2">
          {shortcuts.map((s) => (
            <div key={s.description} className="flex items-center justify-between py-2 px-1 border-b border-border/50 last:border-0">
              <span className="text-sm text-muted-foreground">{s.description}</span>
              <div className="flex items-center gap-1">
                {s.keys.map((k) => (
                  <kbd key={k} className="inline-flex h-6 min-w-[24px] items-center justify-center rounded border bg-muted px-1.5 font-mono text-[11px] font-medium text-muted-foreground">
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default KeyboardShortcutsModal;
