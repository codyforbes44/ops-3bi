import { useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Check, Copy, Loader2 } from "lucide-react";
import { useCreateCRMConnection } from "@/hooks/useCRM";
import { CRM_PROVIDERS } from "@/lib/constants";

interface CRMSetupWizardProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const CRMSetupWizard = ({ open, onClose, onCreated }: CRMSetupWizardProps) => {
  const { user } = useAuth();
  const createConnection = useCreateCRMConnection();
  const [step, setStep] = useState(0);
  const [provider, setProvider] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [createdConnection, setCreatedConnection] = useState<Record<string, string> | null>(null);
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
  const inboundUrl = createdConnection
    ? `https://${projectId}.supabase.co/functions/v1/crm-webhook-inbound?api_key=${createdConnection.api_key_ref}`
    : "";

  const handleCreate = useCallback(async () => {
    if (!user) return;
    try {
      const data = await createConnection.mutateAsync({
        userId: user.id,
        provider,
        displayName: displayName || CRM_PROVIDERS.find((p) => p.value === provider)?.label || provider,
        webhookUrl: webhookUrl || undefined,
      });
      setCreatedConnection(data as unknown as Record<string, string>);
      setStep(2);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create connection");
    }
  }, [user, provider, displayName, webhookUrl, createConnection]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(inboundUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Webhook URL copied!");
  }, [inboundUrl]);

  const handleTest = useCallback(async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const resp = await fetch(inboundUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_type: "contact_created", data: { name: "Test Contact", email: "test@example.com", id: "test-001" } }),
      });
      const result = await resp.json();
      setTestResult(result.success ? "success" : "error");
      if (result.success) toast.success("Test webhook received successfully!");
      else toast.error(result.error || "Test failed");
    } catch (e: unknown) {
      setTestResult("error");
      toast.error(e instanceof Error ? e.message : "Test failed");
    } finally {
      setTesting(false);
    }
  }, [inboundUrl]);

  const handleFinish = useCallback(() => {
    onCreated();
    onClose();
    setStep(0);
    setProvider("");
    setDisplayName("");
    setWebhookUrl("");
    setCreatedConnection(null);
    setTestResult(null);
  }, [onCreated, onClose]);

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
            {CRM_PROVIDERS.map((p) => (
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
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={CRM_PROVIDERS.find((p) => p.value === provider)?.label} />
            </div>
            <div className="space-y-2">
              <Label>Outbound Webhook URL (optional)</Label>
              <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://hooks.zapier.com/..." />
              <p className="text-xs text-muted-foreground">3BI.AI will send delivery status updates here</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
              <Button onClick={handleCreate} disabled={createConnection.isPending} className="flex-1">
                {createConnection.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                Create Connection
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Use this URL in your Zapier Zap or CRM webhook settings to send data to 3BI.AI:</p>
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
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">Test failed. Check your connection settings.</div>
            )}
            <Button onClick={handleFinish} className="w-full">Done</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CRMSetupWizard;
