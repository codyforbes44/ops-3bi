import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Check, Copy, Loader2 } from "lucide-react";

const PROVIDERS = [
  { value: "salesforce", label: "Salesforce", icon: "🟦" },
  { value: "hubspot", label: "HubSpot", icon: "🟠" },
  { value: "zoho", label: "Zoho", icon: "🟡" },
  { value: "other", label: "Other / Zapier", icon: "⚡" },
];

interface CRMSetupWizardProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const CRMSetupWizard = ({ open, onClose, onCreated }: CRMSetupWizardProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [provider, setProvider] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [createdConnection, setCreatedConnection] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const inboundUrl = createdConnection
    ? `https://${projectId}.supabase.co/functions/v1/crm-webhook-inbound?api_key=${createdConnection.api_key_ref}`
    : "";

  const handleCreate = async () => {
    if (!user) return;
    setSaving(true);
    const { data, error } = await supabase
      .from("crm_connections")
      .insert({
        user_id: user.id,
        provider,
        display_name: displayName || PROVIDERS.find((p) => p.value === provider)?.label || provider,
        webhook_url_outbound: webhookUrl || null,
      })
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      setSaving(false);
      return;
    }
    setCreatedConnection(data);
    setSaving(false);
    setStep(2);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inboundUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Webhook URL copied!");
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const resp = await fetch(inboundUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: "contact_created",
          data: { name: "Test Contact", email: "test@example.com", id: "test-001" },
        }),
      });
      const result = await resp.json();
      if (result.success) {
        setTestResult("success");
        toast.success("Test webhook received successfully!");
      } else {
        setTestResult("error");
        toast.error(result.error || "Test failed");
      }
    } catch (e: any) {
      setTestResult("error");
      toast.error(e.message);
    } finally {
      setTesting(false);
    }
  };

  const handleFinish = () => {
    onCreated();
    onClose();
    setStep(0);
    setProvider("");
    setDisplayName("");
    setWebhookUrl("");
    setCreatedConnection(null);
    setTestResult(null);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">
            {step === 0 && "Select CRM Provider"}
            {step === 1 && "Configure Webhook"}
            {step === 2 && "Your Inbound Webhook"}
            {step === 3 && "Test Connection"}
          </DialogTitle>
        </DialogHeader>

        {step === 0 && (
          <div className="space-y-3">
            {PROVIDERS.map((p) => (
              <button
                key={p.value}
                onClick={() => { setProvider(p.value); setStep(1); }}
                className={`w-full flex items-center gap-3 p-4 rounded-lg border transition-colors hover:border-primary ${provider === p.value ? "border-primary bg-primary/5" : "border-border"}`}
              >
                <span className="text-2xl">{p.icon}</span>
                <span className="font-medium">{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Connection Name</Label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={PROVIDERS.find((p) => p.value === provider)?.label} />
            </div>
            <div className="space-y-2">
              <Label>Outbound Webhook URL (optional)</Label>
              <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://hooks.zapier.com/..." />
              <p className="text-xs text-muted-foreground">RouteFlow will send delivery status updates here</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
              <Button onClick={handleCreate} disabled={saving} className="flex-1">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                Create Connection
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Use this URL in your Zapier Zap or CRM webhook settings to send data to RouteFlow:
            </p>
            <div className="flex gap-2">
              <Input value={inboundUrl} readOnly className="font-mono text-xs" />
              <Button size="icon" variant="outline" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Send POST requests with JSON body: <code>{`{ "event_type": "contact_created", "data": { ... } }`}</code>
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)} className="flex-1">Next: Test Connection</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Send a test contact to verify the connection works:</p>
            <Button onClick={handleTest} disabled={testing} className="w-full">
              {testing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Send Test Webhook
            </Button>
            {testResult === "success" && (
              <div className="p-3 rounded-lg bg-primary/10 text-primary text-sm flex items-center gap-2">
                <Check className="h-4 w-4" /> Test contact received successfully!
              </div>
            )}
            {testResult === "error" && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                Test failed. Check your connection settings.
              </div>
            )}
            <Button onClick={handleFinish} className="w-full">Done</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CRMSetupWizard;
