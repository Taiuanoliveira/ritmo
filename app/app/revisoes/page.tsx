import Link from "next/link";
import { requireUser } from "@/lib/supabase";
import { isPlus } from "@/lib/plan";
import { br, today } from "@/lib/date";
import { schedule } from "./actions";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db, user } = await requireUser();
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user.id).single();
  if (!isPlus(me.data)) return <><h1 className="text-2xl">Revisões</h1><p className="panel mt-6">Revisões programadas fazem parte do <Link href="/app/plano" className="text-blue underline">Plus</Link>.</p></>;
  const { erro } = await searchParams;
  const [subjects, list] = await Promise.all([
    db.from("subjects").select("id, name").order("name"),
    db.from("activities").select("id, day, topic, status, subjects(name)").like("topic", "Revisão:%").gte("day", today()).order("day").limit(100),
  ]);
  return (
    <>
      <h1 className="text-2xl">Revisões</h1>
      {(erro || list.error) && <p role="alert" className="text-sm text-red-700">{erro ? "Confira assunto, data, duração e intervalos." : "Não foi possível carregar."}</p>}
      {!subjects.data?.length ? <p className="panel mt-6">Cadastre uma <Link href="/app/disciplinas" className="text-blue underline">disciplina</Link> primeiro.</p> : (
        <form action={schedule} className="panel mt-6 grid sm:grid-cols-2 gap-3 text-sm">
          <label>Disciplina<select name="subject" className="input">{subjects.data.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Assunto<input name="topic" required maxLength={100} className="input" /></label>
          <label>Estudei em<input type="date" name="day" defaultValue={today()} required className="input" /></label>
          <label>Duração de cada revisão (min)<input type="number" name="minutes" min={1} max={1440} defaultValue={30} required className="input" /></label>
          <fieldset className="flex flex-wrap gap-4 sm:col-span-2">{[1, 7, 15, 30].map((n) => <label key={n} className="flex gap-1"><input type="checkbox" name="gaps" value={n} defaultChecked={n !== 15} />{n} dia(s) depois</label>)}</fieldset>
          <button className="btn sm:col-span-2">Programar revisões</button>
        </form>
      )}
      <ul className="panel mt-4 text-sm">
        {!list.data?.length && <li className="text-slate">Nenhuma revisão marcada.</li>}
        {list.data?.map((a) => <li key={a.id} className="py-1">{br(a.day)}: {(a.subjects as unknown as { name: string }).name}, {a.topic}{a.status === "concluida" && " (feita)"}</li>)}
      </ul>
    </>
  );
}
