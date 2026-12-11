/**
 * RPC de Postgres (supabase/migrations/0001_schema.sql).
 *
 * Solo para codigo de servidor (Server Actions, Route Handlers, Server
 * Components): usa el cliente de `@/lib/supabase/server`. Los tipos se derivan
 * de `Database["public"]["Functions"]`. Ante un error de Postgres lanza
 * `RpcError`, cuyo `message` ya viene en espanol desde la funcion SQL.
 */

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type Fns = Database["public"]["Functions"];

/** Error devuelto por una RPC; `message` es el mensaje de Postgres. */
export class RpcError extends Error {
  readonly code: string | undefined;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "RpcError";
    this.code = code;
  }
}

function makeRpc<N extends "accept_offer" | "assign_route" | "submit_collection" | "review_collection" | "ship_batch" | "confirm_receipt" | "become_collector">(
  name: N,
) {
  return async (args: Fns[N]["Args"]): Promise<Fns[N]["Returns"]> => {
    const supabase = await createClient();
    // El tipado generico de `rpc` no resuelve nombres genericos; se acota aqui.
    const { data, error } = await (
      supabase.rpc as unknown as (
        fn: string,
        args: Fns[N]["Args"],
      ) => Promise<{
        data: Fns[N]["Returns"] | null;
        error: { message: string; code?: string } | null;
      }>
    ).call(supabase, name, args);
    if (error) throw new RpcError(error.message, error.code);
    return data as Fns[N]["Returns"];
  };
}

/** Organizacion: acepta una oferta pendiente y vigente; pasa a en_proceso. */
export const acceptOffer = makeRpc("accept_offer");

/** Organizacion: asigna una ruta de una oferta en proceso a uno de sus recicladores; devuelve el id de la ruta. */
export const assignRoute = makeRpc("assign_route");

/** Reciclador: diligencia el formulario de entrega de su ruta; devuelve el id de la entrega. */
export const submitCollection = makeRpc("submit_collection");

/** Organizacion: aprueba o rechaza una entrega pendiente; al aprobar suma puntos al reciclador. */
export const reviewCollection = makeRpc("review_collection");

/** Organizacion: envia el lote (QR) cuando los kg aprobados cubren la oferta; devuelve el id del envio. */
export const shipBatch = makeRpc("ship_batch");

/** Empresa: confirma la recepcion del lote y marca la oferta como completada. */
export const confirmReceipt = makeRpc("confirm_receipt");

/** Avistador: pasa a reciclador, individual (sin org) o miembro de una organizacion. */
export const becomeCollector = makeRpc("become_collector");
