import { Prices } from "@/components/Prices";
import { br } from "@/lib/date";
import { requireUser } from "@/lib/supabase";
import { saveCampaign, saveSettings } from "../actions";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") return null;
  const { erro, ok } = await searchParams;
  const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*").order("start_date")]);
  const field = (name: string, label: string, value: number, step = "1") => (
    <label>{label}<input type="number" name={name} step={step} min={0} required defaultValue={value} className="input" /></label>
  );
  return (
    <>
      <h1 className="text-2xl">Preços e assinaturas</h1>
      {(erro || ok) && <p role="status" className="text-sm">{erro ? "Não foi possível salvar. Confira os valores." : "Salvo."}</p>}
      {s.data && (
        <form key={JSON.stringify(s.data)} action={saveSettings} className="panel mt-4 grid sm:grid-cols-2 gap-3 text-sm">
          {field("monthly", "Preço mensal (R$)", s.data.monthly_cents / 100, "0.01")}
          {field("quarter", "Desconto trimestral (%)", Number(s.data.quarter_off), "0.0001")}
          {field("year", "Desconto anual (%)", Number(s.data.year_off), "0.0001")}
          {field("schedules", "Free: cronogramas ativos", s.data.free_schedules)}
          {field("days", "Free: dias de histórico", s.data.free_history_days)}
          <button className="btn self-end">Salvar</button>
        </form>
      )}
      <div className="panel mt-4"><h2>Preços atuais</h2><Prices /></div>
      <h2 className="mt-6 text-lg">Campanhas</h2>
      <form action={saveCampaign} className="panel mt-2 grid sm:grid-cols-2 gap-3 text-sm">
        <label>Nome<input name="name" required maxLength={60} className="input" /></label>
        <label>Desconto (%)<input type="number" name="percent" min={0.01} max={100} step="0.01" required className="input" /></label>
        <label>Início<input type="date" name="start" required className="input" /></label>
        <label>Fim<input type="date" name="end" required className="input" /></label>
        <fieldset className="flex gap-4">{[[1, "Mensal"], [3, "Trimestral"], [12, "Anual"]].map(([v, t]) => <label key={v} className="flex items-center gap-1"><input type="checkbox" name="periods" value={v} defaultChecked />{t}</label>)}</fieldset>
        <button className="btn">Criar campanha</button>
      </form>
      {c.data?.map((x) => (
        <form key={x.id} action={saveCampaign} className="panel !p-4 mt-2 flex flex-wrap items-center gap-2 text-sm">
          <input type="hidden" name="id" value={x.id} />
          <span className="flex-1">{x.name}: {Number(x.percent)}%, {br(x.start_date)} a {br(x.end_date)} ({x.active ? "ativa" : "desativada"})</span>
          <button name="op" value={x.active ? "off" : "on"} className="btn btn-ghost">{x.active ? "Desativar" : "Ativar"}</button>
          <button name="op" value="del" className="btn btn-ghost">Excluir</button>
        </form>
      ))}
    </>
  );
}
