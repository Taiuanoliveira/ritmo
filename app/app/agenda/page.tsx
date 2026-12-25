import Link from "next/link";
import { Timer } from "@/components/Timer";
import { requireUser } from "@/lib/supabase";
import { add, br, monday, today, valid } from "@/lib/date";
import { addActivity, changeActivity, editActivity } from "../study";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string; erro?: string; v?: string }> }) {
  const { db } = await requireUser();
  const q = await searchParams;
  const view = q.v === "dia" || q.v === "mes" ? q.v : "semana";
  const date = q.s && valid(q.s) ? q.s : today();
  const first = `${date.slice(0, 7)}-01`;
  const nextMonth = `${add(first, 32).slice(0, 7)}-01`;
  const start = view === "dia" ? date : view === "mes" ? monday(first) : monday(date);
  const length = view === "dia" ? 1 : view === "mes" ? Math.ceil((Date.parse(nextMonth) - Date.parse(start)) / 864e5 / 7) * 7 : 7;
  const prev = view === "mes" ? add(first, -1) : add(start, -length);
  const next = view === "mes" ? nextMonth : add(start, length);
  const names = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
  const topics = (await db.from("topics").select("name").order("name")).data ?? [];
  const [subjects, list, schedules] = await Promise.all([
    db.from("subjects").select("id, name").order("name"),
    db.from("activities").select("id, topic, day, start_time, planned_min, done_min, status, subject_id, series_id, subjects(name, color)").gte("day", start).lte("day", add(start, length - 1)).order("start_time"),
    db.from("schedules").select("id, name").eq("archived", false).order("name"),
  ]);
  return (
    <>
      <h1 className="text-2xl">Minha agenda</h1>
      {(q.erro || list.error) && <p role="alert" className="mt-2 text-sm text-red-700">{q.erro ?? "Não foi possível carregar."}</p>}
      {!subjects.data?.length ? (
        <p className="panel mt-6">Primeiro <Link href="/app/disciplinas" className="text-blue underline">cadastre uma disciplina</Link>.</p>
      ) : (
        <details className="panel mt-6">
          <summary className="cursor-pointer font-semibold">Adicionar atividade</summary>
          <form action={addActivity} className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
            <label>Disciplina<select name="subject" className="input">{subjects.data.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label>Cronograma<select name="schedule" className="input"><option value="">Nenhum</option>{schedules.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label>Assunto<input name="topic" list="topics" maxLength={120} className="input" /><datalist id="topics">{[...new Set(topics.map((t) => t.name))].map((n) => <option key={n} value={n} />)}</datalist></label>
            <label>Data<input type="date" name="day" defaultValue={today()} required className="input" /></label>
            <label>Horário (opcional)<input type="time" name="time" className="input" /></label>
            <label>Duração planejada (min)<input type="number" name="planned" min={1} max={1440} defaultValue={60} required className="input" /></label>
            <label>Repetir por quantas semanas<input type="number" name="weeks" min={1} max={26} defaultValue={1} required className="input" /></label>
            <button className="btn sm:col-span-2">Adicionar</button>
          </form>
        </details>
      )}
      <div className="mt-6 flex gap-2">
        {[["dia", "Dia"], ["semana", "Semana"], ["mes", "Mês"]].map(([v, t]) => <Link key={v} href={`?v=${v}&s=${date}`} className={`btn ${view === v ? "" : "btn-ghost"}`}>{t}</Link>)}
      </div>
      <nav className="mt-3 flex justify-between text-sm font-semibold text-blue">
        <Link href={`?v=${view}&s=${prev}`}>Anterior</Link>
        <span className="text-ink">{view === "dia" ? br(date) : view === "mes" ? `${date.slice(5, 7)}/${date.slice(0, 4)}` : `${br(start)} a ${br(add(start, 6))}`}</span>
        <Link href={`?v=${view}&s=${next}`}>Próximo</Link>
      </nav>
      {view === "mes" && (
        <div className="mt-4 grid grid-cols-7 gap-1 text-xs">
          {names.map((n) => <b key={n} className="text-center text-slate">{n.slice(0, 3)}</b>)}
          {Array.from({ length }, (_, i) => {
            const day = add(start, i), n = list.data?.filter((a) => a.day === day).length ?? 0;
            return (
              <Link key={day} href={`?v=dia&s=${day}`} className={`min-h-14 rounded-lg border border-line bg-white p-1 ${day.slice(0, 7) !== date.slice(0, 7) ? "opacity-40" : ""}`}>
                {Number(day.slice(8))}{n > 0 && <span className="block mt-1 rounded bg-green-dark text-white text-center">{n}</span>}
              </Link>
            );
          })}
        </div>
      )}
      {view !== "mes" && Array.from({ length }, (_, i) => {
        const day = add(start, i);
        const items = list.data?.filter((a) => a.day === day) ?? [];
        return (
          <section key={day} className="mt-4">
            <h2 className="text-sm text-slate">{names[(new Date(day).getUTCDay() + 6) % 7]}, {br(day)}{!items.length && " — livre"}</h2>
            {items.map((a) => {
              const s = a.subjects as unknown as { name: string; color: string };
              return (
                <div key={`${a.id}${a.status}${a.done_min}${a.day}${a.topic}${a.planned_min}`}>
                <form action={editActivity} className="panel !p-4 mt-2 border-l-4" style={{ borderLeftColor: s.color }}>
                  <input type="hidden" name="id" value={a.id} /><input type="hidden" name="week" value={monday(day)} />
                  <p className="font-semibold">{s.name}{a.topic && `: ${a.topic}`}</p>
                  <p className="text-sm text-slate">{a.start_time?.slice(0, 5)} Planejado: {a.planned_min} min</p>
                  <div className="mt-2 flex flex-wrap items-end gap-2 text-sm">
                    <label>Estudado (min)<input type="number" name="done" min={0} max={1440} defaultValue={a.done_min} required className="input !w-28 block" /></label>
                    <select name="status" aria-label="Status" defaultValue={a.status} className="input !w-auto">
                      <option value="pendente">Não iniciada</option><option value="andamento">Em andamento</option><option value="concluida">Concluída</option><option value="nao_realizada">Não realizada</option>
                    </select>
                    <button className="btn">Salvar</button>
                    <Timer id={a.id} />
                  </div>
                </form>
                <details className="text-sm mt-1">
                  <summary className="cursor-pointer text-blue">Editar atividade</summary>
                  <form action={changeActivity} className="panel !p-4 mt-1 grid sm:grid-cols-2 gap-3">
                    <input type="hidden" name="id" value={a.id} /><input type="hidden" name="week" value={monday(day)} />
                    <label>Disciplina<select name="subject" defaultValue={a.subject_id} className="input">{subjects.data?.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                    <label>Assunto<input name="topic" maxLength={120} defaultValue={a.topic} className="input" /></label>
                    <label>Data (muda só esta)<input type="date" name="day" defaultValue={a.day} required className="input" /></label>
                    <label>Horário<input type="time" name="time" defaultValue={a.start_time?.slice(0, 5)} className="input" /></label>
                    <label>Duração (min)<input type="number" name="planned" min={1} max={1440} defaultValue={a.planned_min} required className="input" /></label>
                    {a.series_id && <label>Aplicar alteração ou exclusão a<select name="scope" className="input"><option value="one">Só esta</option><option value="future">Esta e as próximas</option></select></label>}
                    <button className="btn">Salvar edição</button>
                    <button name="op" value="del" className="btn btn-ghost">Excluir</button>
                  </form>
                </details>
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}
