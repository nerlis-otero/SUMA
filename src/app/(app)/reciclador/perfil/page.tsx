import { ProfilePage } from "@/features/auth/components/profile-page";
import { requireRole } from "@/features/auth/queries";

export default async function Page() {
  const profile = await requireRole("reciclador");

  return <ProfilePage profile={profile} />;
}
