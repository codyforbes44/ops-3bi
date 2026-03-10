import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Truck, Package, BarChart3 } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const Auth = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupRole, setSignupRole] = useState("dispatcher");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Logged in successfully");
      navigate("/dashboard");
    }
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
    if (error) {
      toast.error(error.message);
    } else if (data.user) {
      // Assign role
      await supabase.from("user_roles").insert({ user_id: data.user.id, role: signupRole as any });
      // Update profile name
      await supabase.from("profiles").update({ full_name: signupName }).eq("id", data.user.id);
      toast.success("Account created! Redirecting...");
      navigate("/dashboard");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-sidebar flex-col justify-between p-12">
        <div>
          <h1 className="font-display text-3xl font-bold text-sidebar-primary-foreground flex items-center gap-3">
            <Truck className="h-8 w-8 text-sidebar-primary" />
            Logistics Platform
          </h1>
          <p className="mt-2 text-sidebar-foreground/70">AI-Powered Route Optimization & Fleet Management</p>
        </div>
        <div className="space-y-8">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-sidebar-accent p-3">
              <Package className="h-6 w-6 text-sidebar-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sidebar-primary-foreground">Smart Route Optimization</h3>
              <p className="text-sm text-sidebar-foreground/60">Reduce delivery costs by 10-20% with AI-powered routing</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-sidebar-accent p-3">
              <BarChart3 className="h-6 w-6 text-sidebar-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sidebar-primary-foreground">Real-Time Analytics</h3>
              <p className="text-sm text-sidebar-foreground/60">Track fleet performance, delivery times, and cost savings</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-sidebar-accent p-3">
              <Truck className="h-6 w-6 text-sidebar-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sidebar-primary-foreground">Fleet Management</h3>
              <p className="text-sm text-sidebar-foreground/60">Manage vehicles, drivers, and deliveries from one dashboard</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-sidebar-foreground/40">© 2026 Logistics Platform. All rights reserved.</p>
      </div>

      {/* Right panel - auth form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center space-y-2">
            <div className="flex justify-end">
              <ThemeToggle />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground flex items-center justify-center gap-2">
              <Truck className="h-7 w-7 text-primary" />
              Logistics Platform
            </h1>
            <button onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back to home</button>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card>
                <CardHeader>
                  <CardTitle className="font-display">Welcome back</CardTitle>
                  <CardDescription>Sign in to your account to continue</CardDescription>
                </CardHeader>
                <CardContent>
                   <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input id="login-email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@company.com" required autoComplete="email" className="h-11 sm:h-10" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input id="login-password" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" className="h-11 sm:h-10" />
                    </div>
                    <Button type="submit" className="w-full h-11 sm:h-10" disabled={isLoading}>
                      {isLoading ? "Signing in..." : "Sign In"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="signup">
              <Card>
                <CardHeader>
                  <CardTitle className="font-display">Create an account</CardTitle>
                  <CardDescription>Get started with Logistics Platform today</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-name">Full Name</Label>
                      <Input id="signup-name" value={signupName} onChange={(e) => setSignupName(e.target.value)} placeholder="John Doe" required autoComplete="name" className="h-11 sm:h-10" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input id="signup-email" type="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} placeholder="you@company.com" required autoComplete="email" className="h-11 sm:h-10" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <Input id="signup-password" type="password" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} placeholder="••••••••" required minLength={6} autoComplete="new-password" className="h-11 sm:h-10" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-role">Role</Label>
                      <Select value={signupRole} onValueChange={setSignupRole}>
                        <SelectTrigger className="h-11 sm:h-10"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="dispatcher">Dispatcher</SelectItem>
                          <SelectItem value="driver">Driver</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Admin: full access · Dispatcher: manage shipments & routes · Driver: view assigned deliveries</p>
                    </div>
                    <Button type="submit" className="w-full h-11 sm:h-10" disabled={isLoading}>
                      {isLoading ? "Creating account..." : "Create Account"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Auth;
