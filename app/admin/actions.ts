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
