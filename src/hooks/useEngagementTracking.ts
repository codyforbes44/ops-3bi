import { useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useLocation } from "react-router-dom";

export const useEngagementTracking = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Track page views
  useEffect(() => {
    if (!user) return;
    supabase.from("engagement_events").insert({
      user_id: user.id,
      event_type: "page_view",
      metadata: { path: location.pathname },
    }).then(() => {}); // fire and forget
  }, [user, location.pathname]);

  // Track custom events
  const trackEvent = useCallback(
    (eventType: string, metadata: Record<string, any> = {}) => {
      if (!user) return;
      supabase.from("engagement_events").insert({
        user_id: user.id,
        event_type: eventType,
        metadata,
      }).then(() => {});
    },
    [user]
  );

  return { trackEvent };
};
