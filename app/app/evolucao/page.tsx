import { Chart } from "@/components/Charts";
import { isPlus } from "@/lib/plan";
import { requireUser } from "@/lib/supabase";
import { add, br, hours, monday, today } from "@/lib/date";
export const dynamic = "force-dynamic";

export default async function Page() {
  const { db } = await requireUser();
  const first = add(monday(today()), -49);
  const [{ data: { user } }, s] = await Promise.all([db.auth.getUser(), db.from("settings").select("free_history_days").single()]);
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user!.id).single();
  const free = !isPlus(me.data);
  const days = s.data?.free_history_days ?? 30;
  const from = free && add(today(), -days) > first ? add(today(), -days) : first;
  const { data, error } = await db.from("activities").select("day, planned_min, done_min, status, subjects(name)").gte("day", from).lte("day", add(monday(today()), 6)).limit(1000);
  const rows = data ?? [];
  const sum = (l: typeof rows, k: "planned_min" | "done_min") => l.reduce((t, a) => t + a[k], 0);
  const h = (m: number) => Math.round(m / 6) / 10;
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const s = add(first, i * 7), l = rows.filter((a) => a.day >= s && a.day <= add(s, 6));
    return { name: br(s), Planejado: h(sum(l, "planned_min")), Realizado: h(sum(l, "done_min")) };
  });
  const name = (a: (typeof rows)[number]) => (a.subjects as unknown as { name: string }).name;
  const subjects = [...new Set(rows.filter((a) => a.done_min).map(name))].map((n) => ({ name: n, Realizado: h(sum(rows.filter((a) => name(a) === n), "done_min")) }));
  const half = add(first, 28);
  const stats = [
    ["Últimas 4 semanas", hours(sum(rows.filter((a) => a.day >= half), "done_min"))],
    ["4 semanas anteriores", hours(sum(rows.filter((a) => a.day < half), "done_min"))],
    ["Dias com estudo", new Set(rows.filter((a) => a.done_min).map((a) => a.day)).size],
    ["Atividades concluídas", rows.filter((a) => a.status === "concluida").length],
    ["Não realizadas", rows.filter((a) => a.status === "nao_realizada").length],
  ];
  return (
    <>
      <h1 className="text-2xl">Minha evolução</h1>
      <p className="text-sm text-slate">{free ? `Plano Free: últimos ${days} dias. ` : "Últimas 8 semanas. "}Os números mostram tempo e tarefas registrados, não domínio do conteúdo.{free && <a href="/app/plano" className="ml-1 text-blue underline">Ver histórico completo com o Plus</a>}</p>
      {error ? <p role="alert" className="mt-4 text-red-700">Não foi possível carregar.</p> : !rows.length ? <p className="panel mt-6">Adicione atividades na agenda para ver sua evolução.</p> : (
        <>
          <dl className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3">{stats.filter(([t]) => !free || !String(t).includes("4 semanas")).map(([t, v]) => <div key={t} className="panel !p-4"><dt className="text-sm text-slate">{t}</dt><dd className="text-xl font-bold">{v}</dd></div>)}</dl>
          <section className="panel mt-4"><h2 className="mb-3">Horas por semana</h2><Chart data={free ? weeks.filter((_, i) => add(first, i * 7 + 6) >= from) : weeks} plan /></section>
          {subjects.length > 0 && <section className="panel mt-4"><h2 className="mb-3">Horas por disciplina</h2><Chart data={subjects} /></section>}
        </>
      )}
    </>
  );
}
