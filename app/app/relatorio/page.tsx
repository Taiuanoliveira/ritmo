import Link from "next/link";
import { ExportImage } from "@/components/ExportImage";
import { PrintButton } from "@/components/PrintButton";
import { add, br, hours, today } from "@/lib/date";
import { isPlus } from "@/lib/plan";
import { requireUser } from "@/lib/supabase";
export const dynamic = "force-dynamic";

export default async function Page() {
  const { db, user, profile } = await requireUser();
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user.id).single();
  if (!isPlus(me.data)) return <><h1 className="text-2xl">Relatórios</h1><p className="panel mt-6">Relatório em PDF e exportação fazem parte do <Link href="/app/plano" className="text-blue underline">Plus</Link>.</p></>;
  const from = add(today(), -29);
  const { data, error } = await db.from("activities").select("planned_min, done_min, subjects(name)").gte("day", from).lte("day", today()).limit(1000);
  if (error) return <p role="alert">Não foi possível carregar o relatório.</p>;
  const total = new Map<string, [number, number]>();
  for (const a of data) {
    const n = (a.subjects as unknown as { name: string }).name, v = total.get(n) ?? [0, 0];
    total.set(n, [v[0] + a.planned_min, v[1] + a.done_min]);
  }
  return (
    <>
      <h1 className="text-2xl">Relatório de {profile?.name}</h1>
      <p className="text-slate">De {br(from)} a {br(today())}</p>
      <table className="panel w-full mt-6 text-sm text-left">
        <thead><tr><th className="p-2">Disciplina</th><th>Planejado</th><th>Realizado</th></tr></thead>
        <tbody>{[...total].map(([n, [p, d]]) => <tr key={n} className="border-t border-line"><td className="p-2">{n}</td><td>{hours(p)}</td><td>{hours(d)}</td></tr>)}</tbody>
      </table>
      {!total.size && <p className="mt-3">Sem atividades no período.</p>}
      <div className="mt-4 flex gap-3"><PrintButton /><ExportImage title={`RITMO: ${br(from)} a ${br(today())}`} lines={[...total].map(([n, [p, d]]) => `${n}: planejado ${hours(p)}, realizado ${hours(d)}`)} /><a href="/app/exportar" className="btn btn-ghost print:hidden">Exportar dados (CSV)</a></div>
    </>
  );
}
