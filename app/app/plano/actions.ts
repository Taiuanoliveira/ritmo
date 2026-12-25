"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase";
import { mp, paymentsReady, service } from "@/lib/mercadopago";
import { quote } from "@/lib/coupon";

export async function preview(code: string) {
  const { db, user } = await requireUser();
  const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*")]);
  if (!s.data || !paymentsReady()) return { list: [], error: "Pagamento indisponível no momento." };
  const q = await quote(s.data, c.data ?? [], user.id, String(code).slice(0, 20));
  return { list: q.list, error: q.error };
}

export async function checkout(f: FormData) {
  const { db, user } = await requireUser();
  // o cupom digitado é mantido se algo falhar
  const typed = String(f.get("coupon") ?? "").trim().slice(0, 20);
  const fail = `/app/plano?erro=1${typed ? `&cupom=${encodeURIComponent(typed)}` : ""}`;
  if (!paymentsReady()) redirect(fail);
  const months = Number(f.get("months"));
  const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*")]);
  // o preço é calculado no servidor
  const q = s.data ? await quote(s.data, c.data ?? [], user.id, String(f.get("coupon") ?? "")) : null;
  if (q && q.error) redirect(fail);
  const price = q ? q.list.find((p) => p.months === months) : undefined;
  if (!price || price.final <= 0) redirect(fail);
  let url = "";
  try {
    // parceiro: atribuição já existente vale; senão link, senão cupom. Sem autoindicação
    const admin = service();
    const me = await admin.from("profiles").select("partner_id").eq("id", user.id).single();
    let partner: string | null = me.data?.partner_id ?? null;
    if (!partner) {
      const ref = (await cookies()).get("ref")?.value;
      const pick = async (col: string, v: string) => (await admin.from("partners").select("id, email").eq(col, v).eq("active", true).maybeSingle()).data;
      const found = (ref ? await pick("code", ref) : null) ?? (q && q.coupon?.partner_id ? await pick("id", q.coupon.partner_id) : null);
      if (found && found.email !== user.email?.toLowerCase()) {
        partner = found.id;
        await admin.from("profiles").update({ partner_id: partner }).eq("id", user.id);
      }
    }
    const { data, error } = await service().from("payments").insert({ user_id: user.id, months, full_cents: price.full, amount_cents: price.final, campaign: price.campaign ?? null, coupon: q && q.coupon && price.campaign?.includes(q.coupon.code) ? q.coupon.code : null, partner_id: partner }).select("id").single();
    if (error) throw error;
    const back = `${(await headers()).get("origin")}/app/plano`;
    const pref = await mp("/checkout/preferences", {
      items: [{ title: `RITMO Plus ${price.label}`, quantity: 1, currency_id: "BRL", unit_price: price.final / 100 }],
      external_reference: data.id,
      back_urls: { success: back, pending: back, failure: back },
      auto_return: "approved",
      payment_methods: { excluded_payment_types: [{ id: "ticket" }] },
    });
    url = pref.init_point;
  } catch (e) {
    console.error(e);
  }
  redirect(url || fail);
}
