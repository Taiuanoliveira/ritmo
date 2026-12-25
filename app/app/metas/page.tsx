import { requireUser } from "@/lib/supabase";
import { saveGoals } from "../study";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db } = await requireUser();
  const { erro } = await searchParams;
  const { data, error } = await db.from("goals").select("daily_min, weekly_min").maybeSingle();
  return (
    <>
      <h1 className="text-2xl">Metas</h1>
      {(erro || error) && <p role="alert" className="mt-2 text-sm text-red-700">{erro ?? "Não foi possível carregar."}</p>}
      <form key={`${data?.daily_min}-${data?.weekly_min}`} action={saveGoals} className="panel mt-6 max-w-sm space-y-4 text-sm">
        <label className="block">Horas por dia<input type="number" name="daily" step="0.25" min={0} max={24} required defaultValue={data ? data.daily_min / 60 : ""} className="input" /></label>
        <label className="block">Horas por semana<input type="number" name="weekly" step="0.25" min={0} max={168} required defaultValue={data ? data.weekly_min / 60 : ""} className="input" /></label>
        <button className="btn">Salvar metas</button>
        {data && <p role="status" className="text-slate">Metas salvas. O progresso aparece na tela inicial.</p>}
      </form>
    </>
  );
}
