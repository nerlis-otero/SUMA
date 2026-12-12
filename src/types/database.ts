/**
 * Tipos de la base de datos.
 *
 * Escrito a mano desde supabase/migrations/0001_schema.sql con la forma exacta de
 * `supabase gen types typescript`. Se reemplaza al regenerar con el comando de
 * supabase/README.md (la regeneracion sobrescribe el archivo completo).
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      material_types: {
        Row: {
          category: string;
          id: number;
          points_per_kg: number;
          presentation: string;
          ref_max_cop_kg: number | null;
          ref_min_cop_kg: number | null;
          ref_price_cop_kg: number;
          resin_code: number | null;
        };
        Insert: {
          category: string;
          id?: number;
          points_per_kg?: number;
          presentation: string;
          ref_max_cop_kg?: number | null;
          ref_min_cop_kg?: number | null;
          ref_price_cop_kg: number;
          resin_code?: never;
        };
        Update: {
          category?: string;
          id?: number;
          points_per_kg?: number;
          presentation?: string;
          ref_max_cop_kg?: number | null;
          ref_min_cop_kg?: number | null;
          ref_price_cop_kg?: number;
          resin_code?: never;
        };
        Relationships: [];
      };
      offers: {
        Row: {
          accepted_by_org: string | null;
          company_id: string;
          created_at: string;
          delivery_conditions: string | null;
          expires_at: string | null;
          id: string;
          material_condition: Database["public"]["Enums"]["material_condition"];
          material_type_id: number;
          price_per_kg: number;
          quantity_kg: number;
          status: Database["public"]["Enums"]["offer_status"];
          total_value: number;
        };
        Insert: {
          accepted_by_org?: string | null;
          company_id: string;
          created_at?: string;
          delivery_conditions?: string | null;
          expires_at?: string | null;
          id?: string;
          material_condition: Database["public"]["Enums"]["material_condition"];
          material_type_id: number;
          price_per_kg: number;
          quantity_kg: number;
          status?: Database["public"]["Enums"]["offer_status"];
          total_value?: never;
        };
        Update: {
          accepted_by_org?: string | null;
          company_id?: string;
          created_at?: string;
          delivery_conditions?: string | null;
          expires_at?: string | null;
          id?: string;
          material_condition?: Database["public"]["Enums"]["material_condition"];
          material_type_id?: number;
          price_per_kg?: number;
          quantity_kg?: number;
          status?: Database["public"]["Enums"]["offer_status"];
          total_value?: never;
        };
        Relationships: [
          {
            foreignKeyName: "offers_accepted_by_org_fkey";
            columns: ["accepted_by_org"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "offers_company_id_fkey";
            columns: ["company_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "offers_material_type_id_fkey";
            columns: ["material_type_id"];
            isOneToOne: false;
            referencedRelation: "material_types";
            referencedColumns: ["id"];
          },
        ];
      };
      organizations: {
        Row: {
          created_at: string;
          id: string;
          is_individual: boolean;
          name: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_individual?: boolean;
          name: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_individual?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      organization_invites: {
        Row: {
          code: string;
          created_at: string;
          expires_at: string;
          id: string;
          org_id: string;
          revoked_at: string | null;
          used_at: string | null;
          used_by: string | null;
        };
        Insert: {
          code: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          org_id: string;
          revoked_at?: string | null;
          used_at?: string | null;
          used_by?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          org_id?: string;
          revoked_at?: string | null;
          used_at?: string | null;
          used_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "organization_invites_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "organization_invites_used_by_fkey";
            columns: ["used_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          company_name: string | null;
          created_at: string;
          full_name: string;
          id: string;
          org_id: string | null;
          phone: string | null;
          role: Database["public"]["Enums"]["user_role"];
          subrole: string | null;
        };
        Insert: {
          company_name?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          org_id?: string | null;
          phone?: string | null;
          role: Database["public"]["Enums"]["user_role"];
          subrole?: string | null;
        };
        Update: {
          company_name?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          org_id?: string | null;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          subrole?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      rewards_ledger: {
        Row: {
          collection_id: string | null;
          created_at: string;
          id: string;
          points: number;
          profile_id: string;
          reason: string;
        };
        Insert: {
          collection_id?: string | null;
          created_at?: string;
          id?: string;
          points: number;
          profile_id: string;
          reason: string;
        };
        Update: {
          collection_id?: string | null;
          created_at?: string;
          id?: string;
          points?: number;
          profile_id?: string;
          reason?: string;
        };
        Relationships: [
          {
            foreignKeyName: "rewards_ledger_collection_id_fkey";
            columns: ["collection_id"];
            isOneToOne: false;
            referencedRelation: "collections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "rewards_ledger_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      routes: {
        Row: {
          collector_id: string;
          created_at: string;
          id: string;
          notes: string | null;
          offer_id: string;
          org_id: string;
          spot_id: string | null;
          status: Database["public"]["Enums"]["route_status"];
        };
        Insert: {
          collector_id: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          offer_id: string;
          org_id: string;
          spot_id?: string | null;
          status?: Database["public"]["Enums"]["route_status"];
        };
        Update: {
          collector_id?: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          offer_id?: string;
          org_id?: string;
          spot_id?: string | null;
          status?: Database["public"]["Enums"]["route_status"];
        };
        Relationships: [
          {
            foreignKeyName: "routes_collector_id_fkey";
            columns: ["collector_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "routes_offer_id_fkey";
            columns: ["offer_id"];
            isOneToOne: false;
            referencedRelation: "offers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "routes_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "routes_spot_id_fkey";
            columns: ["spot_id"];
            isOneToOne: false;
            referencedRelation: "spots";
            referencedColumns: ["id"];
          },
        ];
      };
      collections: {
        Row: {
          collector_id: string;
          created_at: string;
          declared_material_condition: Database["public"]["Enums"]["material_condition"];
          declared_material_type_id: number;
          declared_weight_kg: number;
          id: string;
          material_condition: Database["public"]["Enums"]["material_condition"];
          material_type_id: number;
          offer_id: string;
          org_id: string;
          origin: string | null;
          photo_url: string | null;
          review: Database["public"]["Enums"]["review_status"];
          reviewed_at: string | null;
          reviewed_by: string | null;
          route_id: string | null;
          spot_id: string | null;
          weight_kg: number;
        };
        Insert: {
          collector_id: string;
          created_at?: string;
          declared_material_condition?: Database["public"]["Enums"]["material_condition"];
          declared_material_type_id?: number;
          declared_weight_kg?: number;
          id?: string;
          material_condition: Database["public"]["Enums"]["material_condition"];
          material_type_id: number;
          offer_id: string;
          org_id: string;
          origin?: string | null;
          photo_url?: string | null;
          review?: Database["public"]["Enums"]["review_status"];
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          route_id?: string | null;
          spot_id?: string | null;
          weight_kg: number;
        };
        Update: {
          collector_id?: string;
          created_at?: string;
          declared_material_condition?: Database["public"]["Enums"]["material_condition"];
          declared_material_type_id?: number;
          declared_weight_kg?: number;
          id?: string;
          material_condition?: Database["public"]["Enums"]["material_condition"];
          material_type_id?: number;
          offer_id?: string;
          org_id?: string;
          origin?: string | null;
          photo_url?: string | null;
          review?: Database["public"]["Enums"]["review_status"];
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          route_id?: string | null;
          spot_id?: string | null;
          weight_kg?: number;
        };
        Relationships: [
          {
            foreignKeyName: "collections_collector_id_fkey";
            columns: ["collector_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collections_material_type_id_fkey";
            columns: ["material_type_id"];
            isOneToOne: false;
            referencedRelation: "material_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collections_offer_id_fkey";
            columns: ["offer_id"];
            isOneToOne: false;
            referencedRelation: "offers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collections_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collections_route_id_fkey";
            columns: ["route_id"];
            isOneToOne: false;
            referencedRelation: "routes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collections_spot_id_fkey";
            columns: ["spot_id"];
            isOneToOne: false;
            referencedRelation: "spots";
            referencedColumns: ["id"];
          },
        ];
      };
      shipment_items: {
        Row: {
          collection_id: string;
          shipment_id: string;
        };
        Insert: {
          collection_id: string;
          shipment_id: string;
        };
        Update: {
          collection_id?: string;
          shipment_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shipment_items_collection_id_fkey";
            columns: ["collection_id"];
            isOneToOne: true;
            referencedRelation: "collections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shipment_items_shipment_id_fkey";
            columns: ["shipment_id"];
            isOneToOne: false;
            referencedRelation: "shipments";
            referencedColumns: ["id"];
          },
        ];
      };
      shipments: {
        Row: {
          code: string;
          id: string;
          offer_id: string;
          org_id: string;
          received_at: string | null;
          received_kg: number | null;
          shipped_at: string;
          status: Database["public"]["Enums"]["shipment_status"];
          total_kg: number;
        };
        Insert: {
          code: string;
          id?: string;
          offer_id: string;
          org_id: string;
          received_at?: string | null;
          received_kg?: number | null;
          shipped_at?: string;
          status?: Database["public"]["Enums"]["shipment_status"];
          total_kg: number;
        };
        Update: {
          code?: string;
          id?: string;
          offer_id?: string;
          org_id?: string;
          received_at?: string | null;
          received_kg?: number | null;
          shipped_at?: string;
          status?: Database["public"]["Enums"]["shipment_status"];
          total_kg?: number;
        };
        Relationships: [
          {
            foreignKeyName: "shipments_offer_id_fkey";
            columns: ["offer_id"];
            isOneToOne: true;
            referencedRelation: "offers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shipments_org_id_fkey";
            columns: ["org_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      spots: {
        Row: {
          created_at: string;
          description: string | null;
          est_kg: number | null;
          id: string;
          lat: number;
          lng: number;
          material_type_id: number | null;
          photo_url: string | null;
          reporter_id: string;
          status: Database["public"]["Enums"]["spot_status"];
          title: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          est_kg?: number | null;
          id?: string;
          lat: number;
          lng: number;
          material_type_id?: number | null;
          photo_url?: string | null;
          reporter_id: string;
          status?: Database["public"]["Enums"]["spot_status"];
          title?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          est_kg?: number | null;
          id?: string;
          lat?: number;
          lng?: number;
          material_type_id?: number | null;
          photo_url?: string | null;
          reporter_id?: string;
          status?: Database["public"]["Enums"]["spot_status"];
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "spots_material_type_id_fkey";
            columns: ["material_type_id"];
            isOneToOne: false;
            referencedRelation: "material_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "spots_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      leaderboard: {
        Row: {
          full_name: string | null;
          kg: number | null;
          points: number | null;
          profile_id: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "rewards_ledger_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      impact_stats: {
        Row: {
          collectors: number | null;
          cop_paid: number | null;
          kg_recovered: number | null;
          offers_completed: number | null;
          spots_cleaned: number | null;
        };
        Relationships: [];
      };
      offer_progress: {
        Row: {
          approved_kg: number | null;
          offer_id: string | null;
          pending_kg: number | null;
          quantity_kg: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "collections_offer_id_fkey";
            columns: ["offer_id"];
            isOneToOne: false;
            referencedRelation: "offers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      accept_offer: {
        Args: { p_offer: string };
        Returns: undefined;
      };
      assign_route: {
        Args: {
          p_offer: string;
          p_collector: string;
          p_spot?: string;
          p_notes?: string;
        };
        Returns: string;
      };
      become_collector: {
        Args: { p_org?: string };
        Returns: undefined;
      };
      can_manage_org: {
        Args: never;
        Returns: boolean;
      };
      confirm_receipt: {
        Args: { p_shipment: string; p_received_kg?: number };
        Returns: undefined;
      };
      create_invite: {
        Args: never;
        Returns: Json;
      };
      get_batch_trace: {
        Args: { p_code: string };
        Returns: Json;
      };
      invite_code_is_valid: {
        Args: { p_code: string };
        Returns: boolean;
      };
      join_organization: {
        Args: { p_code: string };
        Returns: string;
      };
      my_org: {
        Args: never;
        Returns: string;
      };
      my_phone: {
        Args: never;
        Returns: string;
      };
      my_progress: {
        Args: never;
        Returns: Json;
      };
      my_role: {
        Args: never;
        Returns: Database["public"]["Enums"]["user_role"];
      };
      review_collection: {
        Args: {
          p_collection: string;
          p_approve: boolean;
          p_weight?: number;
          p_material?: number;
          p_condition?: Database["public"]["Enums"]["material_condition"];
        };
        Returns: undefined;
      };
      revoke_invite: {
        Args: { p_code: string };
        Returns: undefined;
      };
      ship_batch: {
        Args: { p_offer: string };
        Returns: string;
      };
      submit_collection: {
        Args: {
          p_route: string;
          p_weight: number;
          p_material: number;
          p_condition: Database["public"]["Enums"]["material_condition"];
          p_origin?: string;
          p_photo?: string;
        };
        Returns: string;
      };
    };
    Enums: {
      user_role: "empresa" | "organizacion" | "reciclador" | "avistador";
      offer_status: "pendiente" | "en_proceso" | "completada" | "cancelada";
      material_condition: "limpio" | "sucio" | "compactado" | "suelto";
      route_status: "asignada" | "completada";
      review_status: "pendiente" | "aprobada" | "rechazada";
      shipment_status: "enviado" | "recibido";
      spot_status: "reportado" | "asignado" | "recogido";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  TableName extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]),
> = (DefaultSchema["Tables"] & DefaultSchema["Views"])[TableName] extends {
  Row: infer R;
}
  ? R
  : never;

export type TablesInsert<TableName extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][TableName] extends { Insert: infer I } ? I : never;

export type TablesUpdate<TableName extends keyof DefaultSchema["Tables"]> =
  DefaultSchema["Tables"][TableName] extends { Update: infer U } ? U : never;

export type Enums<EnumName extends keyof DefaultSchema["Enums"]> =
  DefaultSchema["Enums"][EnumName];

export type CompositeTypes<
  CompositeTypeName extends keyof DefaultSchema["CompositeTypes"],
> = DefaultSchema["CompositeTypes"][CompositeTypeName];

export const Constants = {
  public: {
    Enums: {
      user_role: ["empresa", "organizacion", "reciclador", "avistador"],
      offer_status: ["pendiente", "en_proceso", "completada", "cancelada"],
      material_condition: ["limpio", "sucio", "compactado", "suelto"],
      route_status: ["asignada", "completada"],
      review_status: ["pendiente", "aprobada", "rechazada"],
      shipment_status: ["enviado", "recibido"],
      spot_status: ["reportado", "asignado", "recogido"],
    },
  },
} as const;
