import "server-only";
import { service } from "./mercadopago";
import { today } from "./date";
import { prices, type Campaign, type Settings } from "./prices";

// Valida no servidor e devolve os preços já com o cupom
export async function quote(s: Settings, campaigns: Campaign[], userId: string, raw: string) {
  const list = prices(s, campaigns);
  const code = raw.trim().toUpperCase();
  if (!code) return { list, coupon: null, error: "" };
  const fail = (error: string) => ({ list, coupon: null, error });
  const db = service(), now = today();
  const { data: c } = await db.from("coupons").select("*").eq("code", code).maybeSingle();
  if (!c || !c.active || c.start_date > now || c.end_date < now) return fail("Cupom inválido ou fora da validade.");
  // conta aprovados e tentativas da última hora
  const recent = new Date(Date.now() - 36e5).toISOString();
  const used = () => db.from("payments").select("id", { count: "exact", head: true }).eq("coupon", code).or(`status.eq.approved,and(status.eq.pending,created_at.gt."${recent}")`);
  if (c.max_uses && ((await used()).count ?? 0) >= c.max_uses) return fail("Este cupom esgotou.");
  if (c.per_user) {
    const { count } = await db.from("payments").select("id", { count: "exact", head: true }).eq("coupon", code).eq("user_id", userId).eq("status", "approved");
    if ((count ?? 0) >= c.per_user) return fail("Você já usou este cupom.");
  }
  const off = (v: number) => Math.max(0, Math.round(c.kind === "percent" ? v * (1 - Number(c.value) / 100) : v - Number(c.value) * 100));
  return {
    coupon: c, error: "",
    list: list.map((p) => {
      if (!c.periods.includes(p.months)) return p;
      const final = c.stack ? off(p.final) : Math.min(p.final, off(p.base));
      return final < p.final ? { ...p, final, saving: p.full - final, campaign: c.stack && p.campaign ? `${p.campaign} + cupom ${code}` : `cupom ${code}` } : p;
    }),
  };
}
