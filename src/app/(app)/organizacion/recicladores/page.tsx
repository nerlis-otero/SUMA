// Recicladores de la organización y su código de invitación.

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { requireProfile } from "@/features/auth/queries";
import { listOrgCollectors } from "@/features/routes/queries";

export default async function Page() {
  const [profile, collectors] = await Promise.all([requireProfile(), listOrgCollectors()]);

  return (
    <main className="space-y-8">
      <CompanyPageHeader
        title="Recicladores"
        subtitle="Comparte el código de invitación y consulta los miembros de tu organización."
      />

      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
        <div className="space-y-3 p-6 pb-4">
          <h2 className="text-base font-bold text-[#1B3B5F]">
            Código de invitación
          </h2>
          <p className="text-sm text-[#4C6B8A]">
            Comparte este código: los recicladores lo usan al registrarse como miembros.
          </p>
          <div className="rounded-2xl bg-[#F2F8FD] p-3.5 ring-1 ring-[#D5E6F5]">
            <code className="select-all break-all font-mono text-sm font-semibold text-[#257BC0]">
              {profile.org_id}
            </code>
          </div>
        </div>
        <CardWaveBottom variant="green" />
      </div>

      <section aria-labelledby="miembros" className="space-y-4">
        <h2 id="miembros" className="text-lg font-bold text-[#1B3B5F]">
          Miembros
        </h2>
        {collectors.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-[0_10px_30px_rgba(27,59,95,0.06)] ring-1 ring-[#D5E6F5]">
            <p className="text-sm text-[#4C6B8A]">Aún no hay recicladores.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-[#D5E6F5]">
            <ul className="divide-y divide-[#E6F0FA] p-2">
              {collectors.map((collector) => (
                <li
                  key={collector.id}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#1B3B5F]"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E5F2FB] text-xs font-bold text-[#257BC0]"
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
