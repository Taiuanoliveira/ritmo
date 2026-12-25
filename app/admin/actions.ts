"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase";

async function admin() {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") redirect("/app");
  return db;
}
const get = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => Number(get(f, k).replace(",", "."));
function done(path: string, error: unknown) {
  revalidatePath("/", "layout");
  redirect(error ? `${path}?erro=1` : `${path}?ok=1`);
}
export async function setPlan(f: FormData) {
  const db = await admin();
  done("/admin", (await db.rpc("set_plan", { target: get(f, "id"), new_plan: get(f, "plan") })).error);
}
export async function saveSettings(f: FormData) {
  const db = await admin();
  const { error } = await db.from("settings").update({ monthly_cents: Math.round(num(f, "monthly") * 100), quarter_off: num(f, "quarter"), year_off: num(f, "year"), free_schedules: num(f, "schedules"), free_history_days: num(f, "days") }).eq("id", 1);
  done("/admin/precos", error);
}
export async function saveCampaign(f: FormData) {
  const db = await admin();
  const id = get(f, "id");
  const q = db.from("campaigns");
  const { error } = !id
    ? await q.insert({ name: get(f, "name"), percent: num(f, "percent"), start_date: get(f, "start"), end_date: get(f, "end"), periods: f.getAll("periods").map(Number) })
    : get(f, "op") === "del" ? await q.delete().eq("id", id) : await q.update({ active: get(f, "op") === "on" }).eq("id", id);
  done("/admin/precos", error);
}

export async function saveCoupon(f: FormData) {
  const db = await admin();
  const toggle = get(f, "toggle");
  const { error } = toggle
    ? await db.from("coupons").update({ active: get(f, "active") !== "true" }).eq("code", toggle)
    : await db.from("coupons").insert({ code: get(f, "code").toUpperCase(), kind: get(f, "kind"), value: num(f, "value"), start_date: get(f, "start"), end_date: get(f, "end"), max_uses: num(f, "max") || null, per_user: num(f, "per") || null, periods: f.getAll("periods").map(Number), stack: get(f, "stack") === "on", partner_id: get(f, "partner") || null });
  done("/admin/cupons", error);
}
export async function savePartner(f: FormData) {
  const db = await admin();
  const id = get(f, "id"), op = get(f, "op");
  let error;
  if (!id) ({ error } = await db.from("partners").insert({ name: get(f, "name"), email: get(f, "email").toLowerCase(), code: get(f, "code").toUpperCase(), percent: num(f, "percent") }));
  else if (op === "toggle") ({ error } = await db.from("partners").update({ active: get(f, "active") !== "true" }).eq("id", id));
  else if (op === "approve") ({ error } = await db.from("commissions").update({ status: "aprovada" }).eq("partner_id", id).eq("status", "pendente"));
  else if (!get(f, "date") || !get(f, "reference")) error = true;
  else ({ error } = await db.from("commissions").update({ status: "paga", paid_at: get(f, "date"), reference: get(f, "reference") }).eq("partner_id", id).eq("status", "aprovada"));
  done("/admin/parceiros", error);
}

export async function suspendUser(f: FormData) {
  const db = await admin();
  const id = get(f, "id"), reason = get(f, "reason");
  if (get(f, "op") === "suspend" && !reason) redirect(`/admin/usuarios/${encodeURIComponent(id)}?erro=1`);
  const { error } = await db.rpc("suspend", { target_user: id, reason: get(f, "op") === "suspend" ? reason : "" });
  done(`/admin/usuarios/${encodeURIComponent(id)}`, error);
}
export async function saveExpense(f: FormData) {
  const db = await admin();
  const id = get(f, "id");
  const { error } = id
    ? await db.from("expenses").update({ voided: true }).eq("id", id)
    : await db.from("expenses").insert({ day: get(f, "day"), category: get(f, "category"), description: get(f, "description"), amount_cents: Math.round(num(f, "amount") * 100) });
  done("/admin/financeiro", error);
}
