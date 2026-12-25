import "server-only";
import { createClient } from "@supabase/supabase-js";

export const paymentsReady = () => !!(process.env.MP_ACCESS_TOKEN && process.env.SUPABASE_SECRET_KEY);
export const service = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });

export async function mp(path: string, body?: object) {
  const res = await fetch(`https://api.mercadopago.com${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Mercado Pago ${res.status}: ${await res.text()}`);
  return res.json();
}

// Sempre consulta o Mercado Pago: nunca confia nos dados enviados pelo navegador
export async function syncPayment(id: string) {
  if (!/^\d+$/.test(id)) return;
  const p = await mp(`/v1/payments/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(p.external_reference ?? "")) return;
  const { error } = await service().rpc("apply_payment", { pid: p.external_reference, mp: String(p.id), new_status: p.status, paid: Math.round(p.transaction_amount * 100) });
  if (error) throw error;
  // taxa cobrada de quem vende
  const fees: { amount: number; fee_payer?: string }[] = p.fee_details ?? [];
  const fee = Math.round(fees.filter((f) => f.fee_payer !== "payer").reduce((t, f) => t + f.amount, 0) * 100);
  if (p.status === "approved") await service().from("payments").update({ fee_cents: fee }).eq("id", p.external_reference).eq("mp_id", String(p.id));
}
