// Recicladores de la organización y su código de invitación.

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireProfile } from "@/features/auth/queries";
import { listOrgCollectors } from "@/features/routes/queries";

export default async function Page() {
  const [profile, collectors] = await Promise.all([requireProfile(), listOrgCollectors()]);

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Recicladores</h1>
      <Card>
        <CardHeader>
          <CardTitle>Código de invitación</CardTitle>
          <CardDescription>
            Comparte este código: los recicladores lo usan al registrarse como miembros
          </CardDescription>
        </CardHeader>
        <CardContent>
          <code className="select-all break-all rounded bg-muted px-1.5 py-0.5">{profile.org_id}</code>
        </CardContent>
      </Card>
      <section aria-labelledby="miembros" className="space-y-3">
        <h2 id="miembros" className="text-lg font-semibold">Miembros</h2>
        {collectors.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no hay recicladores.</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {collectors.map((collector) => (
              <li key={collector.id} className="break-words px-3 py-2 text-sm">{collector.full_name}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
