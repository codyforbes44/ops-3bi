import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Check, Copy, Loader2 } from "lucide-react";

const ERP_PROVIDERS = [
  { id: "sap", name: "SAP", desc: "SAP S/4HANA, Business One" },
  { id: "oracle", name: "Oracle", desc: "Oracle ERP Cloud, NetSuite" },
  { id: "dynamics", name: "Microsoft Dynamics", desc: "Dynamics 365, Business Central" },
  { id: "netsuite", name: "NetSuite", desc: "Oracle NetSuite ERP" },
  { id: "other", name: "Other", desc: "Custom ERP via webhooks" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const ERPSetupWizard = ({ open, onClose, onCreated }: Props) => {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [provider, setProvider] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [createdConnection, setCreatedConnection] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);

  const reset = () => {
    setStep(0);
    setProvider("");
    setDisplayName("");
    setWebhookUrl("");
    setCreatedConnection(null);
    setTestResult(null);
  };

  const handleCreate = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("erp_connections")
        .insert({
          user_id: user.id,
          provider,
          display_name: displayName || `${provider.toUpperCase()} Connection`,
          webhook_url_outbound: webhookUrl || null,
        })
        .select()
        .single();
      if (error) throw error;
      setCreatedConnection(data);
      setStep(2);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    if (!createdConnection) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/erp-webhook-inbound?api_key=${createdConnection.api_key_ref}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: "inventory_updated",
            data: {
              external_id: "TEST-001",
              sku: "TEST-SKU",
              product_name: "Test Product",
              quantity_on_hand: 100,
              reorder_level: 20,
              warehouse_location: "Warehouse A",
              unit_cost: 9.99,
            },
          }),
        }
      );
      if (res.ok) {
        setTestResult("success");
        toast.success("Test webhook received successfully!");
      } else {
        setTestResult("error");
        toast.error("Test failed");
      }
    } catch {
      setTestResult("error");
      toast.error("Test failed");
    } finally {
      setTesting(false);
    }
  };

  const inboundUrl = createdConnection
    ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/erp-webhook-inbound?api_key=${createdConnection.api_key_ref}`
    : "";

  return (
    <Dialog open={open} onOpenChange={() => { reset(); onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Connect ERP System — Step {step + 1}/4</DialogTitle>
        </DialogHeader>

        {step === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Select your ERP provider</p>
            {ERP_PROVIDERS.map((p) => (
              <button
                key={p.id}
                onClick={() => { setProvider(p.id); setStep(1); }}
                className={`w-full text-left p-3 rounded-lg border transition-colors hover:bg-accent ${provider === p.id ? "border-primary bg-accent" : "border-border"}`}
              >
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <Label>Connection Name</Label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={`My ${provider.toUpperCase()} Integration`} />
            </div>
            <div>
              <Label>Outbound Webhook URL (optional)</Label>
              <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://hooks.zapier.com/..." />
              <p className="text-xs text-muted-foreground mt-1">RouteFlow will POST delivery updates here</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
              <Button onClick={handleCreate} disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-1" />} Create Connection
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Copy this webhook URL into your Zapier/Make trigger or ERP webhook config:</p>
            <div className="flex gap-2">
              <Input readOnly value={inboundUrl} className="font-mono text-xs" />
              <Button size="icon" variant="outline" onClick={() => { navigator.clipboard.writeText(inboundUrl); toast.success("Copied!"); }}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">API Key: <code className="bg-muted px-1 rounded">{createdConnection?.api_key_ref}</code></p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)}>Next: Test Connection</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Send a test inventory payload to verify your connection:</p>
            <Button onClick={handleTest} disabled={testing}>
              {testing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Send Test Payload
            </Button>
            {testResult === "success" && (
              <div className="flex items-center gap-2 text-green-600"><Check className="h-4 w-4" /> Connection verified!</div>
            )}
            {testResult === "error" && (
              <p className="text-sm text-destructive">Test failed. Check your configuration.</p>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
              <Button onClick={() => { reset(); onCreated(); onClose(); }}>Finish</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ERPSetupWizard;
