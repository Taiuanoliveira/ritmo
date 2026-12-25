import { Importer } from "@/components/Importer";
import { requireUser } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function Page() {
  const { db } = await requireUser();
  const { data } = await db.from("schedules").select("id, name").eq("archived", false).order("name");
  return (
    <>
      <h1 className="text-2xl">Importar cronograma</h1>
      <p className="text-sm text-slate">Excel (.xlsx) ou CSV. Nada é salvo antes de você confirmar. Importar o mesmo arquivo duas vezes duplica as atividades.</p>
      <Importer schedules={data ?? []} />
    </>
  );
}
