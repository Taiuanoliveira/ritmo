import Link from "next/link";
import { requireUser } from "@/lib/supabase";
import { add, br, today, valid } from "@/lib/date";
import { money } from "@/lib/prices";
import { saveExpense } from "../actions";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string; de?: string; ate?: string; erro?: string }> }) {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") return null;
  const q = await searchParams, now = today(), month = `${now.slice(0, 7)}-01`, lastEnd = add(month, -1);
  const ranges: Record<string, [string, string, string]> = {
    hoje: ["Hoje", now, now], "7": ["7 dias", add(now, -6), now], mes: ["Mês atual", month, now],
    anterior: ["Mês anterior", `${lastEnd.slice(0, 7)}-01`, lastEnd], ano: ["12 meses", add(now, -364), now],
  };
  let [, from, to] = ranges[q.p ?? "mes"] ?? ranges.mes;
  if (q.de && q.ate && valid(q.de) && valid(q.ate)) [from, to] = [q.de, q.ate];
  const start = `${from}T00:00:00-03:00`, end = `${add(to, 1)}T00:00:00-03:00`;
  const [pay, com, exp, users, logs] = await Promise.all([
    db.from("payments").select("user_id, full_cents, amount_cents, fee_cents, status").gte("approved_at", start).lt("approved_at", end).limit(1000),
    db.from("commissions").select("amount_cents, status").gte("created_at", start).lt("created_at", end).limit(1000),
    db.from("expenses").select("*").eq("voided", false).gte("day", from).lte("day", to).order("day"),
    db.from("profiles").select("plan, plus_until").limit(1000),
    db.from("admin_logs").select("id, action, created_at").order("id", { ascending: false }).limit(10),
  ]);
  if (pay.error || exp.error || com.error || users.error) return <p role="alert">Não foi possível carregar o financeiro.</p>;
  const sum = <T,>(l: T[], f: (x: T) => number) => l.reduce((t, x) => t + f(x), 0);
  const sold = pay.data.filter((p) => ["approved", "refunded", "charged_back"].includes(p.status));
  const ok = sold.filter((p) => p.status === "approved");
  const back = sum(sold.filter((p) => p.status !== "approved"), (p) => p.amount_cents);
  const received = sum(ok, (p) => p.amount_cents), fees = sum(ok, (p) => p.fee_cents);
  const pend = sum(com.data.filter((c) => c.status === "pendente" || c.status === "aprovada"), (c) => c.amount_cents);
  const paid = sum(com.data.filter((c) => c.status === "paga"), (c) => c.amount_cents);
  const costs = sum(exp.data, (e) => e.amount_cents);
  const plus = users.data.filter((u) => u.plan === "plus" || (u.plus_until && Date.parse(u.plus_until) > Date.now())).length;
  const cards = [
    ["Faturamento bruto", money(sum(sold, (p) => p.full_cents))], ["Descontos", money(sum(sold, (p) => p.full_cents - p.amount_cents))],
    ["Reembolsos", money(back)], ["Recebido", money(received)], ["Taxas do gateway", money(fees)],
    ["Comissões pendentes", money(pend)], ["Comissões pagas", money(paid)], ["Despesas e impostos", money(costs)],
    ["Resultado estimado", money(received - fees - pend - paid - costs)],
    ["Contas com Plus hoje", plus], ["Contas Free hoje", users.data.length - plus], ["Compradores no período", new Set(ok.map((p) => p.user_id)).size],
  ];
  return (
    <>
      <h1 className="text-2xl">Financeiro</h1>
      {q.erro && <p role="alert" className="text-sm text-red-700">Não foi possível salvar a despesa.</p>}
      <nav className="mt-3 flex flex-wrap gap-2">{Object.entries(ranges).map(([k, [label]]) => <Link key={k} href={`?p=${k}`} className="btn btn-ghost !h-9">{label}</Link>)}</nav>
      <form className="mt-2 flex flex-wrap gap-2"><input type="date" name="de" defaultValue={from} aria-label="De" className="input !w-auto" /><input type="date" name="ate" defaultValue={to} aria-label="Até" className="input !w-auto" /><button className="btn">Filtrar</button></form>
      <p className="mt-3 text-sm text-slate">De {br(from)} a {br(to)}. Reembolsos contam na data da venda original.</p>
      <dl className="mt-3 grid grid-cols-2 lg:grid-cols-3 gap-3">{cards.map(([t, v]) => <div key={t} className="panel !p-4"><dt className="text-sm text-slate">{t}</dt><dd className="text-xl font-bold">{v}</dd></div>)}</dl>
      <form action={saveExpense} className="panel mt-4 grid sm:grid-cols-2 gap-3 text-sm">
        <label>Data<input type="date" name="day" defaultValue={now} required className="input" /></label>
        <label>Tipo<select name="category" className="input"><option value="despesa">Despesa</option><option value="imposto">Imposto</option></select></label>
        <label>Descrição<input name="description" required maxLength={120} className="input" /></label>
        <label>Valor (R$)<input type="number" name="amount" min={0.01} step="0.01" required className="input" /></label>
        <button className="btn sm:col-span-2">Registrar</button>
      </form>
      {exp.data.map((e) => (
        <form key={e.id} action={saveExpense} className="flex items-center gap-3 text-sm mt-2"><input type="hidden" name="id" value={e.id} />
          <span className="flex-1">{br(e.day)}: {e.description} ({e.category}), {money(e.amount_cents)}</span><button className="underline cursor-pointer">Anular</button></form>
      ))}
      <div className="panel mt-4 text-sm"><h2 className="text-lg">Últimas ações administrativas</h2>
        {logs.data?.map((l) => <p key={l.id}>{new Date(l.created_at).toLocaleString("pt-BR", { timeZone: "America/Bahia" })}: {l.action}</p>)}
      </div>
    </>
  );
}
