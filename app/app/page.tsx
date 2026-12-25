import Link from "next/link";
import { requireUser } from "@/lib/supabase";
import { add, hours, monday, today } from "@/lib/date";
export const dynamic = "force-dynamic";

export default async function Page() {
  const { db, profile } = await requireUser();
  const now = today(), start = monday(now);
  const { data, error } = await db.from("activities").select("day, planned_min, done_min, status").gte("day", start).lte("day", add(start, 6));
  const rows = data ?? [];
  const { data: goal } = await db.from("goals").select("daily_min, weekly_min").maybeSingle();
  const sum = (k: "planned_min" | "done_min", list = rows) => list.reduce((t, a) => t + a[k], 0);
  const planned = sum("planned_min"), studied = sum("done_min");
  const cards = [
    ["Estudado hoje", hours(sum("done_min", rows.filter((a) => a.day === now)))],
    ["Estudado na semana", hours(studied)],
    ["Planejado na semana", hours(planned)],
    ["Tempo realizado / planejado", planned ? `${Math.round((studied / planned) * 100)}%` : "—"],
    ["Concluídas", rows.filter((a) => a.status === "concluida").length],
    ["Pendentes ou em andamento", rows.filter((a) => a.status === "pendente" || a.status === "andamento").length],
    ["Não realizadas", rows.filter((a) => a.status === "nao_realizada").length],
  ];
  return (
    <>
      <h1 className="text-2xl">Olá, {profile?.name || "estudante"}</h1>
      {goal && [["Meta de hoje", sum("done_min", rows.filter((a) => a.day === now)), goal.daily_min], ["Meta da semana", studied, goal.weekly_min]].map(([t, v, m]) => Number(m) > 0 && (
        <div key={t} className="mt-4 text-sm"><p className="flex justify-between"><span>{t}</span><span>{hours(Number(v))} de {hours(Number(m))}</span></p><progress value={Number(v)} max={Number(m)} className="w-full accent-green" /></div>
      ))}
      {error ? <p role="alert" className="mt-4 text-red-700">Não foi possível carregar seus dados.</p> : !rows.length ? (
        <div className="panel mt-6"><p>Nenhuma atividade nesta semana.</p><Link href="/app/agenda" className="btn mt-4">Montar minha agenda</Link></div>
      ) : (
        <dl className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3">
          {cards.map(([t, v]) => <div key={t} className="panel !p-4"><dt className="text-sm text-slate">{t}</dt><dd className="text-2xl font-bold">{v}</dd></div>)}
        </dl>
      )}
    </>
  );
}
