import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase";
import { service } from "@/lib/mercadopago";
import { money } from "@/lib/prices";
import { isPlus } from "@/lib/plan";
import { suspendUser } from "../../actions";
export const dynamic = "force-dynamic";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") notFound();
  const { id } = await params, { erro } = await searchParams;
  const { data: u } = await db.from("profiles").select("*, partners(name)").eq("id", id).single();
  if (!u) notFound();
  const [pay, auth] = await Promise.all([
    db.from("payments").select("id, months, amount_cents, coupon, status, created_at").eq("user_id", id).order("created_at", { ascending: false }),
    process.env.SUPABASE_SECRET_KEY ? service().auth.admin.getUserById(id) : null,
  ]);
  const d = (s: string) => new Date(s).toLocaleDateString("pt-BR", { timeZone: "America/Bahia" });
  return (
    <>
      <h1 className="text-2xl">{u.name || "Sem nome"}</h1>
      {erro && <p role="alert" className="text-sm text-red-700">Não foi possível salvar. Informe o motivo. Administradores não podem ser suspensos.</p>}
      <div className="panel mt-4 text-sm space-y-1">
        <p>E-mail: {auth?.data.user?.email ?? "indisponível"}</p>
        <p>Cadastro: {d(u.created_at)}</p>
        <p>Plano: {isPlus(u) ? "Plus" : "Free"}{u.plus_until && ` (pago até ${d(u.plus_until)})`}</p>
        <p>Indicação: {(u.partners as { name: string } | null)?.name ?? "nenhuma"}</p>
      </div>
      <div className="panel mt-4 text-sm"><h2 className="text-lg">Pagamentos</h2>
        {!pay.data?.length && <p className="text-slate">Nenhum.</p>}
        {pay.data?.map((p) => <p key={p.id}>{d(p.created_at)}: {money(p.amount_cents)}, {p.months} mês(es), {p.status}{p.coupon && `, cupom ${p.coupon}`}</p>)}
      </div>
      {u.role !== "admin" && (
        <form action={suspendUser} className="panel mt-4 space-y-3 text-sm">
          <input type="hidden" name="id" value={u.id} />
          {u.suspended_reason ? <><p>Suspensa: {u.suspended_reason}</p><button name="op" value="reactivate" className="btn">Reativar conta</button></>
            : <><label className="block">Motivo<input name="reason" required maxLength={200} className="input" /></label><button name="op" value="suspend" className="btn btn-ghost">Suspender conta</button></>}
        </form>
      )}
    </>
  );
}
