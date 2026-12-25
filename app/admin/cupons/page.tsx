import { requireUser } from "@/lib/supabase";
import { br } from "@/lib/date";
import { saveCoupon } from "../actions";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") return null;
  const { erro } = await searchParams;
  const [c, p] = await Promise.all([db.from("coupons").select("*").order("end_date", { ascending: false }), db.from("partners").select("id, name").order("name")]);
  const field = (name: string, label: string, type = "text", required = true) => <label>{label}<input name={name} type={type} step="0.01" min={0} required={required} className="input" /></label>;
  return (
    <>
      <h1 className="text-2xl">Cupons</h1>
      {erro && <p role="alert" className="text-sm text-red-700">Não foi possível salvar. Confira código (3 a 20 letras e números), valor e datas.</p>}
      <form action={saveCoupon} className="panel mt-4 grid sm:grid-cols-2 gap-3 text-sm">
        {field("code", "Código")}
        <label>Tipo<select name="kind" className="input"><option value="percent">Percentual (%)</option><option value="fixed">Valor fixo (R$)</option></select></label>
        {field("value", "Desconto", "number")}
        <label>Parceiro (opcional)<select name="partner" className="input"><option value="">Promocional</option>{p.data?.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        {field("start", "Início", "date")}{field("end", "Fim", "date")}
        {field("max", "Limite total (vazio = sem limite)", "number", false)}{field("per", "Limite por cliente (vazio = sem limite)", "number", false)}
        <fieldset className="flex gap-4">{[[1, "Mensal"], [3, "Trimestral"], [12, "Anual"]].map(([v, t]) => <label key={v} className="flex gap-1"><input type="checkbox" name="periods" value={v} defaultChecked />{t}</label>)}</fieldset>
        <label className="flex gap-2"><input type="checkbox" name="stack" />Acumula com campanha</label>
        <button className="btn sm:col-span-2">Criar cupom</button>
      </form>
      {c.data?.map((x) => (
        <form key={x.code} action={saveCoupon} className="panel !p-4 mt-2 flex items-center gap-3 text-sm">
          <input type="hidden" name="active" value={String(x.active)} />
          <span className="flex-1"><b>{x.code}</b>: {x.kind === "percent" ? `${Number(x.value)}%` : `R$ ${x.value}`}, {br(x.start_date)} a {br(x.end_date)} ({x.active ? "ativo" : "desativado"})</span>
          <button name="toggle" value={x.code} className="btn btn-ghost">{x.active ? "Desativar" : "Ativar"}</button>
        </form>
      ))}
    </>
  );
}
