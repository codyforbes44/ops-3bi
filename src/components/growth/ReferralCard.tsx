import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Gift, Copy, Check, Share2 } from "lucide-react";
import { toast } from "sonner";
import SocialShareButtons from "./SocialShareButtons";

const ReferralCard = () => {
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState("");
  const [referrals, setReferrals] = useState<any[]>([]);
  const [credits, setCredits] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      // Load or create referral code
      const { data: existing } = await supabase
        .from("referrals")
        .select("referral_code")
        .eq("referrer_id", user.id)
        .limit(1);

      if (existing?.length) {
        setReferralCode(existing[0].referral_code);
      } else {
        // Generate a new code
        const { data: codeData } = await supabase.rpc("generate_referral_code");
        const code = (codeData as string) || Math.random().toString(36).substring(2, 10).toUpperCase();
        await supabase.from("referrals").insert({
          referrer_id: user.id,
          referral_code: code,
        });
        setReferralCode(code);
      }

      // Load referrals
      const { data: refs } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user.id)
        .order("created_at", { ascending: false });
      if (refs) setReferrals(refs);

      // Load credits
      const { data: cred } = await supabase
        .from("referral_credits")
        .select("credits")
        .eq("user_id", user.id)
        .single();
      if (cred) setCredits(cred.credits);

      setLoading(false);
    };
    load();
  }, [user]);

  const referralLink = `${window.location.origin}/auth?ref=${referralCode}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success("Referral link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const completedCount = referrals.filter((r) => r.status === "completed" || r.status === "rewarded").length;
  const pendingCount = referrals.filter((r) => r.status === "pending").length;

  if (loading) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" /> Referral Program
        </CardTitle>
        <CardDescription>
          Earn 5 free optimizations for every friend who joins RouteFlow
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="text-2xl font-display font-bold text-primary">{credits}</p>
            <p className="text-xs text-muted-foreground">Credits Earned</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="text-2xl font-display font-bold">{completedCount}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="text-2xl font-display font-bold">{pendingCount}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* Referral link */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your Referral Link</label>
          <div className="flex gap-2">
            <Input value={referralLink} readOnly className="text-xs font-mono" />
            <Button size="icon" variant="outline" onClick={copyLink}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Share */}
        <SocialShareButtons
          text={`I'm saving 10-20% on logistics costs with RouteFlow AI routing! Join using my link and get 5 free optimizations:`}
          url={referralLink}
        />

        {/* Recent referrals */}
        {referrals.length > 1 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Recent Referrals</p>
            {referrals.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between text-sm py-1">
                <span className="text-muted-foreground">{r.referred_email || `Code: ${r.referral_code}`}</span>
                <Badge variant={r.status === "completed" ? "default" : "secondary"} className="text-xs">
                  {r.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ReferralCard;
