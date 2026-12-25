export const dynamic = "force-dynamic";
import { requireUser } from "@/lib/supabase";
export default async function Page() {
  const { profile } = await requireUser();
  return (
    <>
      <h1 className="text-2xl">Olá, {profile?.name || "estudante"}</h1>
      <div className="panel mt-6"><h2 className="text-lg">Sua rotina começa aqui</h2><p className="mt-2 text-slate">Disciplinas, cronogramas e registro de tempo chegam na próxima etapa. Nenhum número aparece antes de existir um registro seu.</p></div>
    </>
  );
}
