import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Wifi, WifiOff } from "lucide-react";

export function useNetworkStatus() {
  const wasOffline = useRef(false);

  useEffect(() => {
    const handleOffline = () => {
      wasOffline.current = true;
      toast.error("You're offline", {
        id: "network-status",
        description: "Check your internet connection. Changes won't sync until you're back online.",
        duration: Infinity,
        icon: <WifiOff className="h-4 w-4" />,
      });
    };

    const handleOnline = () => {
      if (wasOffline.current) {
        wasOffline.current = false;
        toast.success("Back online", {
          id: "network-status",
          description: "Your connection has been restored.",
          duration: 4000,
          icon: <Wifi className="h-4 w-4" />,
        });
      }
    };

    // Check initial state
    if (!navigator.onLine) handleOffline();

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);
}
