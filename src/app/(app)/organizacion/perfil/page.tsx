import { ProfilePage } from "@/features/auth/components/profile-page";
import { requireRole } from "@/features/auth/queries";

export default async function Page() {
  const profile = await requireRole("organizacion");

  return <ProfilePage profile={profile} />;
}
