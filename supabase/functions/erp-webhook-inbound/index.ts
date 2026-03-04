import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const apiKey = url.searchParams.get("api_key") || req.headers.get("x-api-key");

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing API key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Validate API key
    const { data: connection, error: connError } = await supabase
      .from("erp_connections")
      .select("*")
      .eq("api_key_ref", apiKey)
      .eq("is_active", true)
      .single();

    if (connError || !connection) {
      return new Response(JSON.stringify({ error: "Invalid API key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const eventType = body.event_type || "unknown";
    const isTest = connection.is_test_mode || false;
    const fieldMapping = (connection.field_mapping as Record<string, string>) || {};
    const automationRules = (connection.automation_rules as any[]) || [];

    const mapField = (data: any, key: string, fallback: string) => {
      const mappedKey = fieldMapping[key] || key;
      return data[mappedKey] ?? data[key] ?? fallback;
    };

    let result: any = { event_type: eventType };

    if (eventType === "inventory_updated") {
      const inventoryData = body.data || body;
      const record = {
        user_id: connection.user_id,
        erp_connection_id: connection.id,
        external_id: mapField(inventoryData, "external_id", null),
        sku: mapField(inventoryData, "sku", ""),
        product_name: mapField(inventoryData, "product_name", ""),
        quantity_on_hand: Number(mapField(inventoryData, "quantity_on_hand", 0)),
        reorder_level: Number(mapField(inventoryData, "reorder_level", 0)),
        warehouse_location: mapField(inventoryData, "warehouse_location", null),
        unit_cost: Number(mapField(inventoryData, "unit_cost", 0)),
        metadata: inventoryData.metadata || {},
        is_test: isTest,
        synced_at: new Date().toISOString(),
      };

      // Upsert by external_id if present
      if (record.external_id) {
        const { data: existing } = await supabase
          .from("erp_inventory")
          .select("id")
          .eq("erp_connection_id", connection.id)
          .eq("external_id", record.external_id)
          .single();

        if (existing) {
          await supabase.from("erp_inventory").update(record).eq("id", existing.id);
        } else {
          await supabase.from("erp_inventory").insert(record);
        }
      } else {
        await supabase.from("erp_inventory").insert(record);
      }

      // Automation: check low stock
      if (record.quantity_on_hand < record.reorder_level && record.reorder_level > 0) {
        result.low_stock_alert = true;
        result.sku = record.sku;

        // Apply automation rules for low stock
        for (const rule of automationRules) {
          if (rule?.condition?.field === "quantity_on_hand" && rule?.action?.type === "set_priority") {
            await supabase
              .from("erp_orders")
              .update({ priority: rule.action.value || "urgent" })
              .eq("erp_connection_id", connection.id)
              .eq("status", "pending");
          }
        }
      }

      result.status = "inventory_synced";
    } else if (["order_created", "order_updated", "invoice_created"].includes(eventType)) {
      const orderData = body.data || body;
      const record = {
        user_id: connection.user_id,
        erp_connection_id: connection.id,
        external_id: mapField(orderData, "external_id", null),
        order_number: mapField(orderData, "order_number", null),
        order_type: mapField(orderData, "order_type", "sales"),
        status: eventType === "invoice_created" ? "invoiced" : mapField(orderData, "status", "pending"),
        line_items: orderData.line_items || [],
        total_value: Number(mapField(orderData, "total_value", 0)),
        shipping_address: mapField(orderData, "shipping_address", null),
        priority: mapField(orderData, "priority", "normal"),
        invoice_number: mapField(orderData, "invoice_number", null),
        notes: mapField(orderData, "notes", null),
        auto_create_shipment: orderData.auto_create_shipment ?? false,
        is_test: isTest,
        synced_at: new Date().toISOString(),
      };

      // Upsert by external_id
      if (record.external_id && eventType === "order_updated") {
        const { data: existing } = await supabase
          .from("erp_orders")
          .select("id")
          .eq("erp_connection_id", connection.id)
          .eq("external_id", record.external_id)
          .single();

        if (existing) {
          await supabase.from("erp_orders").update(record).eq("id", existing.id);
        } else {
          await supabase.from("erp_orders").insert(record);
        }
      } else {
        await supabase.from("erp_orders").insert(record);
      }

      // Auto-create shipment
      if (record.auto_create_shipment && !isTest && record.shipping_address) {
        await supabase.from("shipments").insert({
          origin_address: "Warehouse",
          destination_address: record.shipping_address,
          cargo_type: "erp_order",
          priority: record.priority,
          notes: `ERP Order: ${record.order_number || record.external_id}`,
          created_by: connection.user_id,
        });
        result.shipment_created = true;
      }

      result.status = "order_synced";
    } else {
      result.status = "unknown_event_type";
    }

    // Log sync
    await supabase.from("erp_sync_logs").insert({
      user_id: connection.user_id,
      erp_connection_id: connection.id,
      direction: "inbound",
      event_type: eventType,
      payload: body,
      status: "success",
    });

    // Update last_sync_at
    await supabase
      .from("erp_connections")
      .update({ last_sync_at: new Date().toISOString() })
      .eq("id", connection.id);

    return new Response(JSON.stringify({ success: true, ...result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error instanceof Error ? error.message : "Unknown error") }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
