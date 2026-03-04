import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get API key from query param or header
    const url = new URL(req.url);
    const apiKey = url.searchParams.get("api_key") || req.headers.get("x-api-key") || "";

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing API key" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Validate API key against crm_connections
    const { data: connection, error: connErr } = await supabase
      .from("crm_connections")
      .select("*")
      .eq("api_key_ref", apiKey)
      .eq("is_active", true)
      .single();

    if (connErr || !connection) {
      return new Response(JSON.stringify({ error: "Invalid API key" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { event_type, data } = body;

    if (!event_type || !data) {
      return new Response(JSON.stringify({ error: "Missing event_type or data" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const isTest = connection.is_test_mode || false;
    const fieldMapping = (connection.field_mapping as Record<string, string>) || {};
    const automationRules = (connection.automation_rules as any[]) || [];

    // Apply field mapping
    const mapField = (key: string) => fieldMapping[key] || key;

    let result: any = null;

    if (event_type === "contact_created" || event_type === "contact_updated") {
      const contactData = {
        user_id: connection.user_id,
        crm_connection_id: connection.id,
        external_id: data[mapField("external_id")] || data.id || null,
        name: data[mapField("name")] || data.name || "",
        email: data[mapField("email")] || data.email || null,
        phone: data[mapField("phone")] || data.phone || null,
        company: data[mapField("company")] || data.company || null,
        address: data[mapField("address")] || data.address || null,
        priority_level: data[mapField("priority_level")] || "normal",
        metadata: data.metadata || {},
        is_test: isTest,
        synced_at: new Date().toISOString(),
      };

      // Apply automation rules
      for (const rule of automationRules) {
        if (rule.condition && rule.action) {
          const fieldValue = contactData[rule.condition.field as keyof typeof contactData];
          if (rule.condition.op === "eq" && fieldValue === rule.condition.value) {
            if (rule.action.type === "set_priority") {
              contactData.priority_level = rule.action.value;
            }
          }
        }
      }

      // Upsert by external_id
      if (contactData.external_id) {
        const { data: existing } = await supabase
          .from("crm_contacts")
          .select("id")
          .eq("crm_connection_id", connection.id)
          .eq("external_id", contactData.external_id)
          .single();

        if (existing) {
          const { data: updated, error } = await supabase
            .from("crm_contacts")
            .update(contactData)
            .eq("id", existing.id)
            .select()
            .single();
          result = { action: "updated", contact: updated, error: error?.message };
        } else {
          const { data: inserted, error } = await supabase
            .from("crm_contacts")
            .insert(contactData)
            .select()
            .single();
          result = { action: "created", contact: inserted, error: error?.message };
        }
      } else {
        const { data: inserted, error } = await supabase
          .from("crm_contacts")
          .insert(contactData)
          .select()
          .single();
        result = { action: "created", contact: inserted, error: error?.message };
      }
    } else if (event_type === "order_created" || event_type === "order_updated") {
      // Find contact by external_id if provided
      let contactId = null;
      if (data.contact_external_id) {
        const { data: contact } = await supabase
          .from("crm_contacts")
          .select("id")
          .eq("crm_connection_id", connection.id)
          .eq("external_id", data.contact_external_id)
          .single();
        if (contact) contactId = contact.id;
      }

      const orderData = {
        user_id: connection.user_id,
        crm_connection_id: connection.id,
        external_id: data[mapField("external_id")] || data.id || null,
        contact_id: contactId,
        order_number: data[mapField("order_number")] || data.order_number || null,
        status: data[mapField("status")] || "pending",
        items: data.items || [],
        total_value: data[mapField("total_value")] || data.total_value || 0,
        shipping_address: data[mapField("shipping_address")] || data.shipping_address || null,
        priority: data[mapField("priority")] || "normal",
        notes: data.notes || null,
        auto_create_shipment: data.auto_create_shipment ?? false,
        is_test: isTest,
        synced_at: new Date().toISOString(),
      };

      // Apply automation rules
      for (const rule of automationRules) {
        if (rule.condition && rule.action) {
          const fieldValue = orderData[rule.condition.field as keyof typeof orderData];
          if (rule.condition.op === "eq" && fieldValue === rule.condition.value) {
            if (rule.action.type === "set_priority") {
              orderData.priority = rule.action.value;
            }
          }
        }
      }

      // Upsert by external_id
      if (orderData.external_id) {
        const { data: existing } = await supabase
          .from("crm_orders")
          .select("id")
          .eq("crm_connection_id", connection.id)
          .eq("external_id", orderData.external_id)
          .single();

        if (existing) {
          const { data: updated, error } = await supabase
            .from("crm_orders")
            .update(orderData)
            .eq("id", existing.id)
            .select()
            .single();
          result = { action: "updated", order: updated, error: error?.message };
        } else {
          const { data: inserted, error } = await supabase
            .from("crm_orders")
            .insert(orderData)
            .select()
            .single();
          result = { action: "created", order: inserted, error: error?.message };
        }
      } else {
        const { data: inserted, error } = await supabase
          .from("crm_orders")
          .insert(orderData)
          .select()
          .single();
        result = { action: "created", order: inserted, error: error?.message };
      }

      // Auto-create shipment if enabled and not in test mode
      if (orderData.auto_create_shipment && !isTest && orderData.shipping_address) {
        const { error: shipErr } = await supabase.from("shipments").insert({
          origin_address: "Warehouse (auto-created from CRM)",
          destination_address: orderData.shipping_address,
          priority: orderData.priority,
          notes: `Auto-created from CRM order ${orderData.order_number || orderData.external_id}`,
          cargo_type: "general",
          created_by: connection.user_id,
        });
        if (!shipErr) {
          result.shipment_created = true;
        }
      }
    } else {
      return new Response(JSON.stringify({ error: `Unknown event_type: ${event_type}` }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Log sync
    await supabase.from("crm_sync_logs").insert({
      user_id: connection.user_id,
      crm_connection_id: connection.id,
      direction: "inbound",
      event_type,
      payload: body,
      status: result?.error ? "error" : "success",
      error_message: result?.error || null,
    });

    // Update last_sync_at
    await supabase.from("crm_connections").update({ last_sync_at: new Date().toISOString() }).eq("id", connection.id);

    return new Response(JSON.stringify({ success: true, ...result }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e instanceof Error ? e.message : "Unknown error") }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
