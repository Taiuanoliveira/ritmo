import { requireUser } from "@/lib/supabase";
import { saveSchedule } from "../study";
export const dynamic = "force-dynamic";

type S = { id: string; name: string; start_date: string; end_date: string; archived: boolean };
function Form({ s }: { s?: S }) {
  return (
    <form key={s ? `${s.name}${s.start_date}${s.end_date}${s.archived}` : "novo"} action={saveSchedule} className="panel !p-4 mt-3 flex flex-wrap items-end gap-3 text-sm">
      {s && <><input type="hidden" name="id" value={s.id} /><input type="hidden" name="archived" value={String(s.archived)} /></>}
      <label className="flex-1 min-w-48">{s?.archived ? "Nome (arquivado)" : "Nome"}<input name="name" defaultValue={s?.name} required maxLength={80} className="input" /></label>
      <label>Início<input type="date" name="start" defaultValue={s?.start_date} required className="input" /></label>
      <label>Fim<input type="date" name="end" defaultValue={s?.end_date} required className="input" /></label>
      <button className="btn">{s ? "Salvar" : "Criar cronograma"}</button>
      {s && <><button name="op" value="duplicar" className="btn btn-ghost">Duplicar</button><button name="op" value="arquivar" className="btn btn-ghost">{s.archived ? "Reativar" : "Arquivar"}</button><button name="op" value="del" className="btn btn-ghost">Excluir</button></>}
    </form>
  );
}
export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db } = await requireUser();
  const { erro } = await searchParams;
  const { data, error } = await db.from("schedules").select("*").order("archived").order("start_date");
  return (
    <>
      <h1 className="text-2xl">Cronogramas</h1>
      <p className="text-slate text-sm">Crie o cronograma e escolha-o ao adicionar atividades na agenda. Excluir um cronograma mantém as atividades.</p>
      {(erro || error) && <p role="alert" className="mt-2 text-sm text-red-700">{erro ?? "Não foi possível carregar."}{erro?.includes("Free") && <a href="/app/plano" className="ml-1 underline">Conhecer o Plus</a>}</p>}
      <Form />
      {data?.map((s) => <Form key={s.id} s={s} />)}
    </>
  );
}
