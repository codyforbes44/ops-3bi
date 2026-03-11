export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      analytics_logs: {
        Row: {
          created_at: string
          event_data: Json | null
          event_type: string
          id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_type: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_type?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          table_name: string
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_connections: {
        Row: {
          api_key_ref: string
          automation_rules: Json
          created_at: string
          display_name: string
          field_mapping: Json
          id: string
          is_active: boolean
          is_test_mode: boolean
          last_sync_at: string | null
          provider: string
          user_id: string
          webhook_url_outbound: string | null
        }
        Insert: {
          api_key_ref?: string
          automation_rules?: Json
          created_at?: string
          display_name?: string
          field_mapping?: Json
          id?: string
          is_active?: boolean
          is_test_mode?: boolean
          last_sync_at?: string | null
          provider?: string
          user_id: string
          webhook_url_outbound?: string | null
        }
        Update: {
          api_key_ref?: string
          automation_rules?: Json
          created_at?: string
          display_name?: string
          field_mapping?: Json
          id?: string
          is_active?: boolean
          is_test_mode?: boolean
          last_sync_at?: string | null
          provider?: string
          user_id?: string
          webhook_url_outbound?: string | null
        }
        Relationships: []
      }
      crm_contacts: {
        Row: {
          address: string | null
          company: string | null
          created_at: string
          crm_connection_id: string
          email: string | null
          external_id: string | null
          id: string
          is_test: boolean
          metadata: Json
          name: string
          phone: string | null
          priority_level: string
          synced_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          company?: string | null
          created_at?: string
          crm_connection_id: string
          email?: string | null
          external_id?: string | null
          id?: string
          is_test?: boolean
          metadata?: Json
          name?: string
          phone?: string | null
          priority_level?: string
          synced_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          company?: string | null
          created_at?: string
          crm_connection_id?: string
          email?: string | null
          external_id?: string | null
          id?: string
          is_test?: boolean
          metadata?: Json
          name?: string
          phone?: string | null
          priority_level?: string
          synced_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_contacts_crm_connection_id_fkey"
            columns: ["crm_connection_id"]
            isOneToOne: false
            referencedRelation: "crm_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_orders: {
        Row: {
          auto_create_shipment: boolean
          contact_id: string | null
          created_at: string
          crm_connection_id: string
          external_id: string | null
          id: string
          is_test: boolean
          items: Json
          notes: string | null
          order_number: string | null
          priority: string
          shipping_address: string | null
          status: string
          synced_at: string
          total_value: number | null
          user_id: string
        }
        Insert: {
          auto_create_shipment?: boolean
          contact_id?: string | null
          created_at?: string
          crm_connection_id: string
          external_id?: string | null
          id?: string
          is_test?: boolean
          items?: Json
          notes?: string | null
          order_number?: string | null
          priority?: string
          shipping_address?: string | null
          status?: string
          synced_at?: string
          total_value?: number | null
          user_id: string
        }
        Update: {
          auto_create_shipment?: boolean
          contact_id?: string | null
          created_at?: string
          crm_connection_id?: string
          external_id?: string | null
          id?: string
          is_test?: boolean
          items?: Json
          notes?: string | null
          order_number?: string | null
          priority?: string
          shipping_address?: string | null
          status?: string
          synced_at?: string
          total_value?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_orders_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_orders_crm_connection_id_fkey"
            columns: ["crm_connection_id"]
            isOneToOne: false
            referencedRelation: "crm_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_sync_logs: {
        Row: {
          created_at: string
          crm_connection_id: string
          direction: string
          error_message: string | null
          event_type: string
          id: string
          payload: Json
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          crm_connection_id: string
          direction?: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          crm_connection_id?: string
          direction?: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_sync_logs_crm_connection_id_fkey"
            columns: ["crm_connection_id"]
            isOneToOne: false
            referencedRelation: "crm_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      deliveries: {
        Row: {
          created_at: string
          delivered_at: string | null
          driver_id: string | null
          id: string
          notes: string | null
          picked_up_at: string | null
          proof_of_delivery_url: string | null
          recipient_name: string | null
          route_id: string | null
          shipment_id: string
          signature_url: string | null
          status: Database["public"]["Enums"]["delivery_status"]
          tracking_token: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          picked_up_at?: string | null
          proof_of_delivery_url?: string | null
          recipient_name?: string | null
          route_id?: string | null
          shipment_id: string
          signature_url?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          tracking_token?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          picked_up_at?: string | null
          proof_of_delivery_url?: string | null
          recipient_name?: string | null
          route_id?: string | null
          shipment_id?: string
          signature_url?: string | null
          status?: Database["public"]["Enums"]["delivery_status"]
          tracking_token?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          license_number: string | null
          phone: string | null
          status: Database["public"]["Enums"]["driver_status"]
          updated_at: string
          user_id: string | null
          vehicle_id: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          license_number?: string | null
          phone?: string | null
          status?: Database["public"]["Enums"]["driver_status"]
          updated_at?: string
          user_id?: string | null
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          license_number?: string | null
          phone?: string | null
          status?: Database["public"]["Enums"]["driver_status"]
          updated_at?: string
          user_id?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drivers_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      engagement_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      erp_connections: {
        Row: {
          api_key_ref: string
          automation_rules: Json
          created_at: string
          display_name: string
          field_mapping: Json
          id: string
          is_active: boolean
          is_test_mode: boolean
          last_sync_at: string | null
          provider: string
          user_id: string
          webhook_url_outbound: string | null
        }
        Insert: {
          api_key_ref?: string
          automation_rules?: Json
          created_at?: string
          display_name?: string
          field_mapping?: Json
          id?: string
          is_active?: boolean
          is_test_mode?: boolean
          last_sync_at?: string | null
          provider?: string
          user_id: string
          webhook_url_outbound?: string | null
        }
        Update: {
          api_key_ref?: string
          automation_rules?: Json
          created_at?: string
          display_name?: string
          field_mapping?: Json
          id?: string
          is_active?: boolean
          is_test_mode?: boolean
          last_sync_at?: string | null
          provider?: string
          user_id?: string
          webhook_url_outbound?: string | null
        }
        Relationships: []
      }
      erp_inventory: {
        Row: {
          created_at: string
          erp_connection_id: string
          external_id: string | null
          id: string
          is_test: boolean
          metadata: Json
          product_name: string
          quantity_on_hand: number
          reorder_level: number
          sku: string
          synced_at: string
          unit_cost: number
          user_id: string
          warehouse_location: string | null
        }
        Insert: {
          created_at?: string
          erp_connection_id: string
          external_id?: string | null
          id?: string
          is_test?: boolean
          metadata?: Json
          product_name?: string
          quantity_on_hand?: number
          reorder_level?: number
          sku?: string
          synced_at?: string
          unit_cost?: number
          user_id: string
          warehouse_location?: string | null
        }
        Update: {
          created_at?: string
          erp_connection_id?: string
          external_id?: string | null
          id?: string
          is_test?: boolean
          metadata?: Json
          product_name?: string
          quantity_on_hand?: number
          reorder_level?: number
          sku?: string
          synced_at?: string
          unit_cost?: number
          user_id?: string
          warehouse_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "erp_inventory_erp_connection_id_fkey"
            columns: ["erp_connection_id"]
            isOneToOne: false
            referencedRelation: "erp_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_orders: {
        Row: {
          auto_create_shipment: boolean
          created_at: string
          erp_connection_id: string
          external_id: string | null
          id: string
          invoice_number: string | null
          is_test: boolean
          line_items: Json
          notes: string | null
          order_number: string | null
          order_type: string
          priority: string
          shipping_address: string | null
          status: string
          synced_at: string
          total_value: number | null
          user_id: string
        }
        Insert: {
          auto_create_shipment?: boolean
          created_at?: string
          erp_connection_id: string
          external_id?: string | null
          id?: string
          invoice_number?: string | null
          is_test?: boolean
          line_items?: Json
          notes?: string | null
          order_number?: string | null
          order_type?: string
          priority?: string
          shipping_address?: string | null
          status?: string
          synced_at?: string
          total_value?: number | null
          user_id: string
        }
        Update: {
          auto_create_shipment?: boolean
          created_at?: string
          erp_connection_id?: string
          external_id?: string | null
          id?: string
          invoice_number?: string | null
          is_test?: boolean
          line_items?: Json
          notes?: string | null
          order_number?: string | null
          order_type?: string
          priority?: string
          shipping_address?: string | null
          status?: string
          synced_at?: string
          total_value?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_orders_erp_connection_id_fkey"
            columns: ["erp_connection_id"]
            isOneToOne: false
            referencedRelation: "erp_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_sync_logs: {
        Row: {
          created_at: string
          direction: string
          erp_connection_id: string
          error_message: string | null
          event_type: string
          id: string
          payload: Json
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          direction?: string
          erp_connection_id: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          direction?: string
          erp_connection_id?: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_sync_logs_erp_connection_id_fkey"
            columns: ["erp_connection_id"]
            isOneToOne: false
            referencedRelation: "erp_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      geofence_violations: {
        Row: {
          acknowledged: boolean
          created_at: string
          geofence_id: string
          id: string
          user_id: string
          vehicle_id: string
          vehicle_lat: number
          vehicle_lng: number
          violation_type: string
        }
        Insert: {
          acknowledged?: boolean
          created_at?: string
          geofence_id: string
          id?: string
          user_id: string
          vehicle_id: string
          vehicle_lat: number
          vehicle_lng: number
          violation_type?: string
        }
        Update: {
          acknowledged?: boolean
          created_at?: string
          geofence_id?: string
          id?: string
          user_id?: string
          vehicle_id?: string
          vehicle_lat?: number
          vehicle_lng?: number
          violation_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "geofence_violations_geofence_id_fkey"
            columns: ["geofence_id"]
            isOneToOne: false
            referencedRelation: "geofences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "geofence_violations_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      geofences: {
        Row: {
          center_lat: number | null
          center_lng: number | null
          color: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          polygon_coords: Json | null
          radius_km: number | null
          updated_at: string
          user_id: string
          zone_type: string
        }
        Insert: {
          center_lat?: number | null
          center_lng?: number | null
          color?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          polygon_coords?: Json | null
          radius_km?: number | null
          updated_at?: string
          user_id: string
          zone_type?: string
        }
        Update: {
          center_lat?: number | null
          center_lng?: number | null
          color?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          polygon_coords?: Json | null
          radius_km?: number | null
          updated_at?: string
          user_id?: string
          zone_type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company: string | null
          created_at: string
          full_name: string | null
          id: string
          onboarding_progress: Json | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          onboarding_progress?: Json | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          onboarding_progress?: Json | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      referral_credits: {
        Row: {
          credits: number
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          credits?: number
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          credits?: number
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          credits_earned: number
          id: string
          referral_code: string
          referred_email: string | null
          referrer_id: string
          status: string
        }
        Insert: {
          created_at?: string
          credits_earned?: number
          id?: string
          referral_code: string
          referred_email?: string | null
          referrer_id: string
          status?: string
        }
        Update: {
          created_at?: string
          credits_earned?: number
          id?: string
          referral_code?: string
          referred_email?: string | null
          referrer_id?: string
          status?: string
        }
        Relationships: []
      }
      routes: {
        Row: {
          co2_saved_kg: number | null
          created_at: string
          driver_id: string | null
          emissions_kg: number | null
          estimated_cost: number | null
          estimated_duration_minutes: number | null
          id: string
          name: string | null
          optimized_at: string | null
          shipment_ids: string[] | null
          status: Database["public"]["Enums"]["route_status"]
          total_distance_km: number | null
          updated_at: string
          vehicle_id: string | null
          waypoints: Json | null
        }
        Insert: {
          co2_saved_kg?: number | null
          created_at?: string
          driver_id?: string | null
          emissions_kg?: number | null
          estimated_cost?: number | null
          estimated_duration_minutes?: number | null
          id?: string
          name?: string | null
          optimized_at?: string | null
          shipment_ids?: string[] | null
          status?: Database["public"]["Enums"]["route_status"]
          total_distance_km?: number | null
          updated_at?: string
          vehicle_id?: string | null
          waypoints?: Json | null
        }
        Update: {
          co2_saved_kg?: number | null
          created_at?: string
          driver_id?: string | null
          emissions_kg?: number | null
          estimated_cost?: number | null
          estimated_duration_minutes?: number | null
          id?: string
          name?: string | null
          optimized_at?: string | null
          shipment_ids?: string[] | null
          status?: Database["public"]["Enums"]["route_status"]
          total_distance_km?: number | null
          updated_at?: string
          vehicle_id?: string | null
          waypoints?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "routes_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          cargo_type: string
          created_at: string
          created_by: string | null
          delivery_window_end: string | null
          delivery_window_start: string | null
          destination_address: string
          destination_lat: number | null
          destination_lng: number | null
          dimensions: string | null
          id: string
          notes: string | null
          origin_address: string
          origin_lat: number | null
          origin_lng: number | null
          pickup_window_end: string | null
          pickup_window_start: string | null
          priority: string
          reference_number: string
          status: Database["public"]["Enums"]["shipment_status"]
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          cargo_type?: string
          created_at?: string
          created_by?: string | null
          delivery_window_end?: string | null
          delivery_window_start?: string | null
          destination_address: string
          destination_lat?: number | null
          destination_lng?: number | null
          dimensions?: string | null
          id?: string
          notes?: string | null
          origin_address: string
          origin_lat?: number | null
          origin_lng?: number | null
          pickup_window_end?: string | null
          pickup_window_start?: string | null
          priority?: string
          reference_number?: string
          status?: Database["public"]["Enums"]["shipment_status"]
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          cargo_type?: string
          created_at?: string
          created_by?: string | null
          delivery_window_end?: string | null
          delivery_window_start?: string | null
          destination_address?: string
          destination_lat?: number | null
          destination_lng?: number | null
          dimensions?: string | null
          id?: string
          notes?: string | null
          origin_address?: string
          origin_lat?: number | null
          origin_lng?: number | null
          pickup_window_end?: string | null
          pickup_window_start?: string | null
          priority?: string
          reference_number?: string
          status?: Database["public"]["Enums"]["shipment_status"]
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: []
      }
      usage_tracking: {
        Row: {
          created_at: string
          id: string
          month: string
          optimization_count: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          month: string
          optimization_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          month?: string
          optimization_count?: number
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string
          id: string
          setting_key: string
          setting_value: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          setting_key: string
          setting_value?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          setting_key?: string
          setting_value?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          capacity_kg: number
          created_at: string
          current_lat: number | null
          current_lng: number | null
          fuel_level: number | null
          fuel_type: string | null
          heading: number | null
          id: string
          last_maintenance_date: string | null
          license_plate: string
          maintenance_notes: string | null
          make: string | null
          mileage_km: number | null
          model: string | null
          name: string
          next_maintenance_date: string | null
          position_updated_at: string | null
          speed_kmh: number | null
          status: Database["public"]["Enums"]["vehicle_status"]
          tracking_status: string | null
          type: string
          updated_at: string
          year: number | null
        }
        Insert: {
          capacity_kg?: number
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          fuel_level?: number | null
          fuel_type?: string | null
          heading?: number | null
          id?: string
          last_maintenance_date?: string | null
          license_plate: string
          maintenance_notes?: string | null
          make?: string | null
          mileage_km?: number | null
          model?: string | null
          name: string
          next_maintenance_date?: string | null
          position_updated_at?: string | null
          speed_kmh?: number | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          tracking_status?: string | null
          type?: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          capacity_kg?: number
          created_at?: string
          current_lat?: number | null
          current_lng?: number | null
          fuel_level?: number | null
          fuel_type?: string | null
          heading?: number | null
          id?: string
          last_maintenance_date?: string | null
          license_plate?: string
          maintenance_notes?: string | null
          make?: string | null
          mileage_km?: number | null
          model?: string | null
          name?: string
          next_maintenance_date?: string | null
          position_updated_at?: string | null
          speed_kmh?: number | null
          status?: Database["public"]["Enums"]["vehicle_status"]
          tracking_status?: string | null
          type?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_referral_code: { Args: never; Returns: string }
      get_driver_id_for_user: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "dispatcher" | "driver"
      delivery_status:
        | "assigned"
        | "picked_up"
        | "in_transit"
        | "delivered"
        | "failed"
      driver_status: "available" | "en_route" | "on_break" | "offline"
      route_status: "draft" | "optimized" | "active" | "completed" | "cancelled"
      shipment_status:
        | "pending"
        | "confirmed"
        | "in_transit"
        | "delivered"
        | "cancelled"
      vehicle_status: "available" | "en_route" | "maintenance" | "offline"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "dispatcher", "driver"],
      delivery_status: [
        "assigned",
        "picked_up",
        "in_transit",
        "delivered",
        "failed",
      ],
      driver_status: ["available", "en_route", "on_break", "offline"],
      route_status: ["draft", "optimized", "active", "completed", "cancelled"],
      shipment_status: [
        "pending",
        "confirmed",
        "in_transit",
        "delivered",
        "cancelled",
      ],
      vehicle_status: ["available", "en_route", "maintenance", "offline"],
    },
  },
} as const
