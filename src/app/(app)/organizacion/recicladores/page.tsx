// Recicladores de la organización e invitaciones de un solo uso (15 minutos).

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import {
  InvitesPanel,
  type OrgInviteItem,
} from "@/features/routes/components/organizacion/invites-panel";
import { listOrgCollectors } from "@/features/routes/queries";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const db = await createClient();
  const [collectors, invitesResult] = await Promise.all([
    listOrgCollectors(),
    db
      .from("organization_invites")
      .select(
        "code, created_at, expires_at, used_at, revoked_at, used_by:profiles!organization_invites_used_by_fkey(full_name)",
      )
      .order("created_at", { ascending: false })
      .throwOnError(),
  ]);

  const nowMs = new Date().getTime();
  const invites: OrgInviteItem[] = invitesResult.data.map((row) => ({
    code: row.code,
    created_at: row.created_at,
    expires_at: row.expires_at,
    used_at: row.used_at,
    revoked_at: row.revoked_at,
    used_by: row.used_by,
    isExpired: Date.parse(row.expires_at) <= nowMs,
  }));

  return (
    <main className="space-y-6">
      <CompanyPageHeader
        title="Recicladores"
        subtitle="Genera códigos de un solo uso para vincular recicladores y revisa los miembros actuales."
      />

      <InvitesPanel invites={invites} />

      <section aria-labelledby="miembros" className="space-y-4">
        <h2 id="miembros" className="text-lg font-bold text-foreground">
          Miembros
        </h2>
        {collectors.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-border">
            <p className="text-sm text-muted-foreground">Aún no hay recicladores.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
            <ul className="suma-stagger divide-y divide-[#E6F0FA] p-2">
              {collectors.map((collector) => (
                <li
                  key={collector.id}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold text-primary"
                  >
                    {(collector.full_name.trim()[0] ?? "R").toUpperCase()}
                  </span>
                  <span className="break-words">{collector.full_name}</span>
                </li>
              ))}
            </ul>
            <CardWaveBottom variant="ocean" />
          </div>
        )}
      </section>
    </main>
  );
}
