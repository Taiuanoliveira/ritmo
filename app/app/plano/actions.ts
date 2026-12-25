"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase";
import { mp, paymentsReady, service } from "@/lib/mercadopago";
import { prices } from "@/lib/prices";

export async function checkout(f: FormData) {
  const { db, user } = await requireUser();
  if (!paymentsReady()) redirect("/app/plano?erro=1");
  const months = Number(f.get("months"));
  const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*")]);
  // o preço é calculado no servidor
  const price = s.data && prices(s.data, c.data ?? []).find((p) => p.months === months);
  if (!price || price.final <= 0) redirect("/app/plano?erro=1");
  let url = "";
  try {
    const { data, error } = await service().from("payments").insert({ user_id: user.id, months, full_cents: price.full, amount_cents: price.final, campaign: price.campaign ?? null }).select("id").single();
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
  redirect(url || "/app/plano?erro=1");
}
