import { Prices } from "@/components/Prices";
import { requireUser } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function Page() {
  const { db, user } = await requireUser();
  const [me, s] = await Promise.all([db.from("profiles").select("plan").eq("id", user.id).single(), db.from("settings").select("*").single()]);
  return (
    <>
      <h1 className="text-2xl">Meu plano</h1>
      <div className="panel mt-6"><h2 className="text-lg">Você está no {me.data?.plan === "plus" ? "Plus" : "Free"}</h2>
        {me.data?.plan !== "plus" && s.data && <p className="text-slate">Inclui {s.data.free_schedules} cronograma(s) ativo(s) e evolução dos últimos {s.data.free_history_days} dias.</p>}</div>
      <div className="panel mt-4"><h2 className="text-lg">RITMO Plus</h2><p className="text-sm text-slate">O pagamento pelo site ainda não está disponível.</p><Prices /></div>
    </>
  );
}
