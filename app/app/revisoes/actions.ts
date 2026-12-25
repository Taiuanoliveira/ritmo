"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase";
import { isPlus } from "@/lib/plan";
import { add, valid } from "@/lib/date";

export async function schedule(f: FormData) {
  const { db, user } = await requireUser();
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user.id).single();
  if (!isPlus(me.data)) redirect("/app/plano");
  const subject = String(f.get("subject") ?? ""), topic = String(f.get("topic") ?? "").trim().slice(0, 100);
  const day = String(f.get("day") ?? ""), minutes = Number(f.get("minutes"));
  const gaps = f.getAll("gaps").map(Number).filter((n) => [1, 7, 15, 30].includes(n));
  if (!topic || !valid(day) || !gaps.length || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) redirect("/app/revisoes?erro=1");
  // revisões são atividades comuns: aparecem na agenda e usam os mesmos cálculos
  const { error } = await db.from("activities").insert(gaps.map((n) => ({ subject_id: subject, topic: `Revisão: ${topic}`, day: add(day, n), planned_min: minutes })));
  revalidatePath("/app", "layout");
  redirect(error ? "/app/revisoes?erro=1" : "/app/revisoes");
}
