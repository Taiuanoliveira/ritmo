export const dynamic = "force-dynamic";
import { DeleteAccount } from "@/components/DeleteAccount";
import { NameForm } from "@/components/NameForm";
import { requireUser } from "@/lib/supabase";
export default async function Page() {
  const { user, profile } = await requireUser();
  return <><h1 className="text-2xl">Configurações</h1><NameForm name={profile?.name ?? ""} email={user.email ?? ""} /><DeleteAccount /></>;
}
