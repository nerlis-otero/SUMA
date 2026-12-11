/**
 * Firmas tipadas de las RPC de Postgres (supabase/migrations/0001_schema.sql).
 *
 * Sin logica todavia (Sprint 2): cada funcion lanza "No implementado". Las
 * llamadas reales se haran desde el servidor de Next (Server Actions / Route
 * Handlers) con el cliente de `@/lib/supabase/server`, via `supabase.rpc(...)`.
 * Los tipos se derivan de `Database["public"]["Functions"]`; no se duplican.
 */

import type { Database } from "@/types/database";

type Fns = Database["public"]["Functions"];

/** Crea una funcion pendiente de implementar con los tipos de la RPC `N`. */
function notImplemented<N extends keyof Fns>(name: N) {
  return (args: Fns[N]["Args"]): Promise<Fns[N]["Returns"]> => {
    void args;
    return Promise.reject(new Error(`No implementado: ${name} (Sprint 2)`));
  };
}

/** Organizacion: acepta una oferta pendiente y vigente; pasa a en_proceso. */
export const acceptOffer = notImplemented("accept_offer");

/** Organizacion: asigna una ruta de una oferta en proceso a uno de sus recicladores; devuelve el id de la ruta. */
export const assignRoute = notImplemented("assign_route");

/** Reciclador: diligencia el formulario de entrega de su ruta; devuelve el id de la entrega. */
export const submitCollection = notImplemented("submit_collection");

/** Organizacion: aprueba o rechaza una entrega pendiente; al aprobar suma puntos al reciclador. */
export const reviewCollection = notImplemented("review_collection");

/** Organizacion: envia el lote (QR) cuando los kg aprobados cubren la oferta; devuelve el id del envio. */
export const shipBatch = notImplemented("ship_batch");

/** Empresa: confirma la recepcion del lote y marca la oferta como completada. */
export const confirmReceipt = notImplemented("confirm_receipt");

/** Avistador: pasa a reciclador, individual (sin org) o miembro de una organizacion. */
export const becomeCollector = notImplemented("become_collector");
