/**
 * Tipos de la base de datos (placeholder con la forma de `supabase gen types`).
 *
 * Para regenerar este archivo:
 *   pnpm dlx supabase gen types typescript --project-id <project-ref> --schema public > src/types/database.ts
 *
 * AVISO: la regeneracion SOBRESCRIBE el archivo completo. Hoy solo `Enums` y
 * `Functions` estan escritos a mano segun supabase/migrations/0001_schema.sql;
 * `Tables`, `Views` y `CompositeTypes` quedan vacios hasta regenerar.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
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
      review_collection: {
        Args: { p_collection: string; p_approve: boolean };
        Returns: undefined;
      };
      ship_batch: {
        Args: { p_offer: string };
        Returns: string;
      };
      confirm_receipt: {
        Args: { p_shipment: string; p_received_kg?: number };
        Returns: undefined;
      };
      become_collector: {
        Args: { p_org?: string };
        Returns: undefined;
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

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T] extends { Row: infer R } ? R : never;

export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];
