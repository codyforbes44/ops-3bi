import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { referral_code, referred_user_id } = await req.json();
    
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find the referral
    const { data: referral, error: refError } = await supabase
      .from("referrals")
      .select("*")
      .eq("referral_code", referral_code)
      .eq("status", "pending")
      .single();

    if (refError || !referral) {
      return new Response(JSON.stringify({ error: "Invalid or expired referral code" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Don't allow self-referral
    if (referral.referrer_id === referred_user_id) {
      return new Response(JSON.stringify({ error: "Cannot use your own referral code" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const CREDITS_PER_REFERRAL = 5;

    // Update referral status
    await supabase.from("referrals").update({
      status: "completed",
      credits_earned: CREDITS_PER_REFERRAL,
    }).eq("id", referral.id);

    // Credit the referrer
    const { data: existing } = await supabase
      .from("referral_credits")
      .select("*")
      .eq("user_id", referral.referrer_id)
      .single();

    if (existing) {
      await supabase.from("referral_credits").update({
        credits: existing.credits + CREDITS_PER_REFERRAL,
        updated_at: new Date().toISOString(),
      }).eq("user_id", referral.referrer_id);
    } else {
      await supabase.from("referral_credits").insert({
        user_id: referral.referrer_id,
        credits: CREDITS_PER_REFERRAL,
      });
    }

    // Also credit the referred user
    const { data: refExisting } = await supabase
      .from("referral_credits")
      .select("*")
      .eq("user_id", referred_user_id)
      .single();

    if (refExisting) {
      await supabase.from("referral_credits").update({
        credits: refExisting.credits + CREDITS_PER_REFERRAL,
        updated_at: new Date().toISOString(),
      }).eq("user_id", referred_user_id);
    } else {
      await supabase.from("referral_credits").insert({
        user_id: referred_user_id,
        credits: CREDITS_PER_REFERRAL,
      });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      credits_earned: CREDITS_PER_REFERRAL,
      message: `Both you and the referrer earned ${CREDITS_PER_REFERRAL} free optimizations!`
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("referral-signup error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
