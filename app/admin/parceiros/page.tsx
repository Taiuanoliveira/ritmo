import { headers } from "next/headers";
import { requireUser } from "@/lib/supabase";
import { money } from "@/lib/prices";
import { savePartner } from "../actions";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") return null;
  const { erro } = await searchParams;
  const host = (await headers()).get("host");
  const [p, c] = await Promise.all([db.from("partners").select("*").order("created_at"), db.from("commissions").select("partner_id, amount_cents, status, adjustment")]);
  return (
    <>
      <h1 className="text-2xl">Parceiros e comissões</h1>
      {erro && <p role="alert" className="text-sm text-red-700">Não foi possível salvar. Para pagar, informe data e referência do Pix.</p>}
      <form action={savePartner} className="panel mt-4 grid sm:grid-cols-2 gap-3 text-sm">
        <label>Nome<input name="name" required className="input" /></label>
        <label>E-mail<input name="email" type="email" required className="input" /></label>
        <label>Código<input name="code" required pattern="[A-Za-z0-9]{3,20}" className="input" /></label>
        <label>Comissão (%)<input name="percent" type="number" min={0} max={100} step="0.01" required className="input" /></label>
        <button className="btn sm:col-span-2">Cadastrar parceiro</button>
      </form>
      {p.data?.map((x) => {
        const mine = c.data?.filter((m) => m.partner_id === x.id) ?? [];
        const sum = (s: string) => mine.filter((m) => m.status === s).reduce((t, m) => t + m.amount_cents, 0);
        return (
          <form key={x.id} action={savePartner} className="panel !p-4 mt-3 text-sm space-y-2">
            <input type="hidden" name="id" value={x.id} /><input type="hidden" name="active" value={String(x.active)} />
            <p><b>{x.name}</b> ({Number(x.percent)}%, {x.active ? "ativo" : "inativo"}), {mine.filter((m) => !m.adjustment && m.status !== "estornada").length} venda(s)</p>
            <p className="break-all text-slate">https://{host}/?ref={x.code}</p>
            <p>Pendente {money(sum("pendente"))}. A pagar {money(sum("aprovada"))}. Pago {money(sum("paga"))}.</p>
            <div className="flex flex-wrap gap-2">
              <button name="op" value="approve" className="btn btn-ghost">Aprovar pendentes</button>
              <input type="date" name="date" aria-label="Data do Pix" className="input !w-auto" />
              <input name="reference" aria-label="Referência" placeholder="Referência do Pix" className="input !w-auto" />
              <button name="op" value="pay" className="btn">Marcar como pago</button>
              <button name="op" value="toggle" className="btn btn-ghost">{x.active ? "Desativar" : "Ativar"}</button>
            </div>
          </form>
        );
      })}
    </>
  );
}
