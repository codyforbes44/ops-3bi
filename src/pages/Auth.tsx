import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Truck, Package, MapPin, BarChart3, Shield, Lock, Clock, Loader2, Eye, EyeOff, ChevronRight } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

/* ─── password strength ─── */
function getPasswordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0-5
}
const strengthLabels = ["Very Weak", "Weak", "Fair", "Good", "Strong", "Very Strong"];
const strengthColors = ["bg-destructive", "bg-destructive", "bg-warning", "bg-warning", "bg-success", "bg-success"];

/* ─── floating icons ─── */
const floatingIcons = [
  { Icon: Truck, x: "15%", y: "20%", delay: 0, size: 32 },
  { Icon: Package, x: "75%", y: "15%", delay: 0.5, size: 28 },
  { Icon: MapPin, x: "25%", y: "70%", delay: 1, size: 24 },
  { Icon: BarChart3, x: "70%", y: "65%", delay: 1.5, size: 30 },
  { Icon: Truck, x: "50%", y: "40%", delay: 0.8, size: 26 },
  { Icon: Package, x: "85%", y: "45%", delay: 1.2, size: 22 },
];

const trustBadges = [
  { icon: Shield, label: "SOC 2 Certified" },
  { icon: Lock, label: "256-bit Encryption" },
  { icon: Clock, label: "99.9% Uptime" },
];

const Auth = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupRole, setSignupRole] = useState("dispatcher");

  const pwStrength = useMemo(() => getPasswordStrength(tab === "signup" ? signupPassword : ""), [signupPassword, tab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) toast.error(error.message);
    else { toast.success("Logged in successfully"); navigate("/dashboard"); }
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: signupEmail,
      password: signupPassword,
      options: { data: { full_name: signupName }, emailRedirectTo: window.location.origin },
    });
    if (error) { toast.error(error.message); }
    else if (data.user) {
      await supabase.from("user_roles").insert({ user_id: data.user.id, role: signupRole as any });
      await supabase.from("profiles").update({ full_name: signupName }).eq("id", data.user.id);
      toast.success("Account created! Redirecting...");
      navigate("/dashboard");
    }
    setIsLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!loginEmail) { toast.error("Enter your email first"); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(loginEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Password reset link sent to your email");
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel – animated gradient */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-secondary" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,hsl(var(--primary)/0.4),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,hsl(var(--secondary)/0.3),transparent_60%)]" />

        {/* Floating icons */}
        {floatingIcons.map(({ Icon, x, y, delay, size }, i) => (
          <motion.div
            key={i}
            className="absolute text-primary-foreground/20"
            style={{ left: x, top: y }}
            animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <Icon size={size} />
          </motion.div>
        ))}

        {/* Brand content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-3xl font-bold text-primary-foreground flex items-center gap-3"
            >
              <Truck className="h-8 w-8" />
              Logistics Platform
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-2 text-primary-foreground/70"
            >
              AI-Powered Route Optimization & Fleet Management
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {[
              { icon: Package, title: "Smart Route Optimization", desc: "Reduce delivery costs by 10-20% with AI-powered routing" },
              { icon: BarChart3, title: "Real-Time Analytics", desc: "Track fleet performance, delivery times, and cost savings" },
              { icon: Truck, title: "Fleet Management", desc: "Manage vehicles, drivers, and deliveries from one dashboard" },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.15 }}
                className="flex items-start gap-4"
              >
                <div className="rounded-lg bg-primary-foreground/10 backdrop-blur-sm p-3">
                  <f.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-primary-foreground">{f.title}</h3>
                  <p className="text-sm text-primary-foreground/60">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <p className="text-xs text-primary-foreground/40">© 2026 Logistics Platform. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel – auth form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-6"
        >
          {/* Mobile header */}
          <div className="lg:hidden text-center space-y-2">
            <div className="flex justify-end"><ThemeToggle /></div>
            <h1 className="font-display text-2xl font-bold flex items-center justify-center gap-2">
              <Truck className="h-7 w-7 text-primary" />
              Logistics Platform
            </h1>
            <button onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← Back to home
            </button>
          </div>
          <div className="hidden lg:flex justify-end"><ThemeToggle /></div>

          {/* Tab toggle */}
          <div className="relative bg-muted rounded-xl p-1 flex">
            <motion.div
              className="absolute inset-y-1 rounded-lg bg-background shadow-sm"
              style={{ width: "50%" }}
              animate={{ x: tab === "login" ? 0 : "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
            {(["login", "signup"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "relative z-10 flex-1 py-2.5 text-sm font-medium rounded-lg transition-colors",
                  tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground/70"
                )}
              >
                {t === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Form */}
          <AnimatePresence mode="wait">
            {tab === "login" ? (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleLogin}
                className="space-y-5"
              >
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold">Welcome back</h2>
                  <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
                </div>

                {/* Social buttons */}
                <div className="grid grid-cols-3 gap-2">
                  {["Google", "Microsoft", "Apple"].map((provider) => (
                    <Button
                      key={provider}
                      type="button"
                      variant="outline"
                      className="h-10 text-xs font-medium hover:bg-muted transition-all hover:scale-[1.02]"
                      onClick={() => toast.info(`${provider} sign-in coming soon`)}
                    >
                      {provider}
                    </Button>
                  ))}
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">or continue with email</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email" className="text-xs font-medium">Email</Label>
                    <Input id="login-email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@company.com" required autoComplete="email" className="h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="login-password" className="text-xs font-medium">Password</Label>
                    <div className="relative">
                      <Input id="login-password" type={showPassword ? "text" : "password"} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" className="h-11 pr-10" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch id="remember" checked={rememberMe} onCheckedChange={setRememberMe} />
                    <Label htmlFor="remember" className="text-xs text-muted-foreground cursor-pointer">Remember me</Label>
                  </div>
                  <button type="button" onClick={handleForgotPassword} className="text-xs text-primary hover:underline font-medium">
                    Forgot password?
                  </button>
                </div>

                <Button type="submit" className="w-full h-11 font-medium" disabled={isLoading}>
                  {isLoading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Signing in...</> : <>Sign In <ChevronRight className="ml-1 h-4 w-4" /></>}
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="signup"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleSignup}
                className="space-y-5"
              >
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold">Create an account</h2>
                  <p className="text-sm text-muted-foreground">Get started with Logistics Platform today</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {["Google", "Microsoft", "Apple"].map((provider) => (
                    <Button key={provider} type="button" variant="outline" className="h-10 text-xs font-medium hover:bg-muted transition-all hover:scale-[1.02]" onClick={() => toast.info(`${provider} sign-up coming soon`)}>
                      {provider}
                    </Button>
                  ))}
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">or continue with email</span></div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-name" className="text-xs font-medium">Full Name</Label>
                    <Input id="signup-name" value={signupName} onChange={(e) => setSignupName(e.target.value)} placeholder="John Doe" required autoComplete="name" className="h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email" className="text-xs font-medium">Email</Label>
                    <Input id="signup-email" type="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} placeholder="you@company.com" required autoComplete="email" className="h-11" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password" className="text-xs font-medium">Password</Label>
                    <div className="relative">
                      <Input id="signup-password" type={showPassword ? "text" : "password"} value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} placeholder="••••••••" required minLength={6} autoComplete="new-password" className="h-11 pr-10" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {signupPassword && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-1 pt-1">
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < pwStrength ? strengthColors[pwStrength] : "bg-muted")} />
                          ))}
                        </div>
                        <p className="text-[10px] text-muted-foreground">{strengthLabels[pwStrength]}</p>
                      </motion.div>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-role" className="text-xs font-medium">Role</Label>
                    <Select value={signupRole} onValueChange={setSignupRole}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="dispatcher">Dispatcher</SelectItem>
                        <SelectItem value="driver">Driver</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-[10px] text-muted-foreground">Admin: full access · Dispatcher: manage shipments · Driver: view deliveries</p>
                  </div>
                </div>

                <Button type="submit" className="w-full h-11 font-medium" disabled={isLoading}>
                  {isLoading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Creating account...</> : <>Create Account <ChevronRight className="ml-1 h-4 w-4" /></>}
                </Button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-4 sm:gap-6 pt-4 border-t border-border/50"
          >
            {trustBadges.map((badge) => (
              <div key={badge.label} className="flex items-center gap-1.5 text-muted-foreground">
                <badge.icon className="h-3.5 w-3.5" />
                <span className="text-[10px] font-medium">{badge.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
