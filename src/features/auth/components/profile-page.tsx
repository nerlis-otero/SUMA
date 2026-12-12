// Perfil propio de cualquier rol: datos editables con updateProfileAction y
// datos de la cuenta que no se editan aqui (rol, modalidad, organizacion).
// RPC: my_phone (el telefono es privado, 0012).

import { CardWaveBottom } from "@/components/brand/BottleIcons";
import { CompanyPageHeader } from "@/components/layout/CompanyPageHeader";
import { ProfileForm } from "@/features/auth/components/profile-form";
import { getOrganizationName, type Profile } from "@/features/auth/queries";
import { editsCompanyName, ROLE_LABELS } from "@/features/auth/roles";
import { myPhone } from "@/lib/rpc";

type Detail = { label: string; value: string };

type RoleView = {
  title: string;
  subtitle: string;
  nameLabel: string;
  companyLabel: string | null;
  details: Detail[];
};

function viewFor(profile: Profile, orgName: string | null): RoleView {
  const account: Detail = { label: "Tipo de cuenta", value: ROLE_LABELS[profile.role] };

  switch (profile.role) {
    case "empresa":
      return {
        title: "Perfil de la empresa",
        subtitle: "Información de tu cuenta visible en ofertas y certificados de trazabilidad.",
        nameLabel: "Nombre de contacto",
        companyLabel: "Empresa",
        details: [account],
      };
    case "organizacion":
      return {
        title: "Perfil de la organización",
        subtitle: "Tus datos como responsable de la organización recicladora.",
        nameLabel: "Nombre del responsable",
        companyLabel: null,
        details: [account, { label: "Organización", value: orgName ?? "Sin organización" }],
      };
    case "reciclador": {
      const isMember = profile.subrole === "miembro";
      return {
        title: "Mi perfil",
        subtitle: "Tus datos como reciclador. Tu nombre aparece en rutas y entregas.",
        nameLabel: "Nombre",
        companyLabel: null,
        details: [
          account,
          { label: "Modalidad", value: isMember ? "Miembro de una organización" : "Individual" },
          ...(isMember ? [{ label: "Organización", value: orgName ?? "Sin organización" }] : []),
        ],
      };
    }
    case "avistador": {
      const isShop = profile.subrole === "comercio";
      return {
        title: "Mi perfil",
        subtitle: isShop
          ? "Datos de tu comercio para reportar focos de residuos."
          : "Tus datos para reportar focos de residuos.",
        nameLabel: isShop ? "Nombre de contacto" : "Nombre",
        companyLabel: editsCompanyName(profile) ? "Nombre del comercio" : null,
        details: [account, { label: "Tipo", value: isShop ? "Comercio" : "Persona" }],
      };
    }
  }
}

export async function ProfilePage({ profile }: { profile: Profile }) {
  const needsOrg =
    profile.role === "organizacion" ||
    (profile.role === "reciclador" && profile.subrole === "miembro");
  const [phone, orgName] = await Promise.all([
    myPhone(),
    needsOrg ? getOrganizationName(profile.org_id) : Promise.resolve(null),
  ]);
  const view = viewFor(profile, orgName);

  return (
    <main className="mx-auto max-w-xl space-y-6">
      <CompanyPageHeader title={view.title} subtitle={view.subtitle} />
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_rgba(27,59,95,0.07)] ring-1 ring-border">
        <dl className="grid gap-3 border-b border-border px-6 py-5 sm:grid-cols-2">
          {view.details.map((detail) => (
            <div key={detail.label} className="space-y-0.5">
              <dt className="text-xs font-medium text-muted-foreground">{detail.label}</dt>
              <dd className="text-sm font-semibold text-foreground">{detail.value}</dd>
            </div>
          ))}
        </dl>
        <div className="p-6">
          <ProfileForm
            nameLabel={view.nameLabel}
            fullName={profile.full_name}
            companyLabel={view.companyLabel}
            companyName={profile.company_name ?? ""}
            phone={phone ?? ""}
          />
        </div>
        <CardWaveBottom variant="ocean" />
      </div>
    </main>
  );
}
