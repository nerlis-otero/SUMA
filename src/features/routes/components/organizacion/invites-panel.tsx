"use client";

import { useActionState } from "react";

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { initialActionResult } from "@/lib/action-result";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  createInviteAction,
  revokeInviteAction,
  type CreateInviteResult,
} from "@/features/routes/invite-actions";

export type OrgInviteItem = {
  code: string;
  created_at: string;
  expires_at: string;
  used_at: string | null;
  revoked_at: string | null;
  used_by: { full_name: string } | null;
  isExpired: boolean;
};

const initialCreate: CreateInviteResult = { ok: false };

const bogotaTime = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "short",
  timeStyle: "short",
});

function formatBogotaTimestamp(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? formatDate(iso) : bogotaTime.format(d);
}

export function InvitesPanel({ invites }: { invites: OrgInviteItem[] }) {
  const [createState, createAction, creating] = useActionState(
    createInviteAction,
    initialCreate,
  );
  const [revokeState, revokeAction, revoking] = useActionState(
    revokeInviteAction,
    initialActionResult,
  );

  return (
    <div className="space-y-6">
      {/* Generador de código de un solo uso */}
      <article className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="space-y-4 p-6 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#1B3B5F]">
                Generar código de invitación
              </h2>
              <p className="text-sm text-[#4C6B8A]">
                Cada código es secreto, sirve para un solo registro y vence en 15 minutos.
              </p>
            </div>
            <form action={createAction}>
              <Button
                type="submit"
                disabled={creating}
                className="rounded-full bg-[#257BC0] px-5 font-semibold text-white shadow-[0_6px_16px_rgba(37,123,192,0.24)] hover:bg-[#1E69A8]"
              >
                {creating ? "Generando…" : "Generar invitación →"}
              </Button>
            </form>
          </div>

          {createState.error ? (
            <Alert variant="destructive">
              <AlertDescription>{createState.error}</AlertDescription>
            </Alert>
          ) : null}

          {createState.ok && createState.code ? (
            <div className="space-y-2 rounded-2xl bg-[#F2FAEC] p-4 ring-1 ring-[#CBE6B0]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="select-all font-mono text-xl font-extrabold tracking-wider text-[#1B3B5F]">
                  {createState.code}
                </code>
                {createState.expiresAt ? (
                  <span className="rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-[#2A5B10] ring-1 ring-[#CBE6B0]">
                    Vence: {formatBogotaTimestamp(createState.expiresAt)}
                  </span>
                ) : null}
              </div>
              <p className="text-xs font-medium text-[#2A5B10]">
                Compártelo con una sola persona. Sirve para un registro y vence en 15 minutos.
              </p>
            </div>
          ) : null}
        </div>
        <CardWaveBottom variant="green" />
      </article>

      {/* Lista de invitaciones */}
      <section aria-labelledby="invitaciones-heading" className="space-y-4">
        <h2 id="invitaciones-heading" className="text-lg font-bold text-[#1B3B5F]">
          Invitaciones
        </h2>

        {revokeState.error ? (
          <Alert variant="destructive" className="rounded-2xl bg-white">
            <AlertDescription>{revokeState.error}</AlertDescription>
          </Alert>
        ) : null}

        {invites.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">
              Aún no has generado invitaciones.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            <ul className="divide-y divide-[#E6F0FA] p-2">
              {invites.map((inv) => {
                const isUsed = inv.used_at != null;
                const isRevoked = inv.revoked_at != null;
                const isActive = !isUsed && !isRevoked && !inv.isExpired;

                const statusText = isUsed
                  ? `Usada por ${inv.used_by?.full_name || "reciclador"}`
                  : isRevoked
                    ? "Anulada"
                    : inv.isExpired
                      ? "Vencida"
                      : "Vigente";

                const statusClass = isUsed
                  ? "bg-[#EAF6DC] text-[#2A5B10]"
                  : isRevoked
                    ? "bg-[#FEECEC] text-[#B42318]"
                    : inv.isExpired
                      ? "bg-[#FFF6DF] text-[#8E5B00]"
                      : "bg-[#E3F1FC] text-[#257BC0]";

                return (
                  <li
                    key={inv.code}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="space-y-0.5">
                      <code className="select-all font-mono font-bold text-[#1B3B5F]">
                        {inv.code}
                      </code>
                      <p className="text-xs text-[#4C6B8A]">
                        Vence: {formatBogotaTimestamp(inv.expires_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
                          statusClass,
                        )}
                      >
                        {statusText}
                      </span>
                      {isActive ? (
                        <form action={revokeAction}>
                          <input type="hidden" name="code" value={inv.code} />
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={revoking}
                            className="rounded-full"
                          >
                            Anular
                          </Button>
                        </form>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
            <CardWaveBottom variant="ocean" />
          </div>
        )}
      </section>
    </div>
  );
}
