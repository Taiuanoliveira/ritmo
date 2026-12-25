import { requireUser } from "@/lib/supabase";
import { paymentsReady, syncPayment } from "@/lib/mercadopago";
import { money, prices } from "@/lib/prices";
import { isPlus } from "@/lib/plan";
import { checkout } from "./actions";
export const dynamic = "force-dynamic";

const status: Record<string, string> = { approved: "Aprovado", pending: "Não concluído", in_process: "Em análise", rejected: "Recusado", refunded: "Reembolsado", cancelled: "Cancelado", charged_back: "Contestado" };
const date = (d: string) => new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Bahia" });

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string; payment_id?: string }> }) {
  const { db, user } = await requireUser();
  const q = await searchParams;
  // ao voltar do checkout, o servidor confere o pagamento direto no Mercado Pago
  if (q.payment_id && paymentsReady()) await syncPayment(q.payment_id).catch(console.error);
  const [me, s, c, list] = await Promise.all([
    db.from("profiles").select("plan, plus_until").eq("id", user.id).single(),
    db.from("settings").select("*").single(),
    db.from("campaigns").select("*"),
    db.from("payments").select("id, months, amount_cents, status, created_at").eq("user_id", user.id).neq("status", "pending").order("created_at", { ascending: false }),
  ]);
  const plus = isPlus(me.data);
  return (
    <>
      <h1 className="text-2xl">Meu plano</h1>
      {q.erro && <p role="alert" className="mt-2 text-sm text-red-700">Não foi possível iniciar o pagamento. Tente novamente.</p>}
      <div className="panel mt-6">
        <h2 className="text-lg">Você está no {plus ? "Plus" : "Free"}</h2>
        {plus && me.data?.plan !== "plus" && <p className="text-slate">Acesso até {date(me.data!.plus_until!)}.</p>}
        {!plus && s.data && <p className="text-slate">Inclui {s.data.free_schedules} cronograma(s) ativo(s) e evolução dos últimos {s.data.free_history_days} dias.</p>}
      </div>
      <div className="panel mt-4">
        <h2 className="text-lg">{plus ? "Renovar o Plus" : "Assinar o Plus"}</h2>
        <p className="text-sm text-slate">Pagamento único por período, no Pix ou cartão. Sem renovação automática.</p>
        {s.data && prices(s.data, c.data ?? []).map((p) => (
          <form key={p.months} action={checkout} className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
            <input type="hidden" name="months" value={p.months} />
            <span>{p.label}: <b>{money(p.final)}</b>{p.saving > 0 && <small className="block text-slate">de {money(p.full)}{p.campaign && `, ${p.campaign}`}</small>}</span>
            <button className="btn" disabled={!paymentsReady()}>Pagar</button>
          </form>
        ))}
        {!paymentsReady() && <p className="mt-3 text-sm text-slate">Pagamentos ainda não configurados.</p>}
      </div>
      {!!list.data?.length && (
        <div className="panel mt-4"><h2 className="text-lg">Histórico</h2>
          <ul>{list.data.map((p) => <li key={p.id} className="flex justify-between text-sm py-1"><span>{date(p.created_at)}, {p.months} mês(es)</span><span>{money(p.amount_cents)}, {status[p.status] ?? p.status}</span></li>)}</ul>
        </div>
      )}
    </>
  );
}
