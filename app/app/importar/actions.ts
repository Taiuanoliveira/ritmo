"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase";
import { rowOk, type Row } from "@/lib/importar";

export async function importRows(rows: Row[], schedule: string): Promise<{ error?: string; count?: number }> {
  const { db } = await requireUser();
  if (!Array.isArray(rows) || !rows.length || rows.length > 500 || !rows.every(rowOk)) return { error: "Corrija as linhas marcadas (até 500)." };
  const current = await db.from("subjects").select("id, name");
  if (current.error) return { error: "Não foi possível importar." };
  const ids = new Map(current.data.map((s) => [s.name.toLowerCase(), s.id]));
  const missing = [...new Map(rows.map((r) => [r.subject.trim().toLowerCase(), r.subject.trim()])).entries()].filter(([k]) => !ids.has(k));
  if (missing.length) {
    const { data, error } = await db.from("subjects").insert(missing.map(([, name]) => ({ name }))).select("id, name");
    if (error) return { error: "Não foi possível criar as disciplinas." };
    data.forEach((s) => ids.set(s.name.toLowerCase(), s.id));
  }
  // só acrescenta atividades: nada existente é substituído
  const { error } = await db.from("activities").insert(rows.map((r) => ({ subject_id: ids.get(r.subject.trim().toLowerCase()), topic: r.topic, day: r.day, start_time: r.time || null, planned_min: r.minutes, schedule_id: schedule || null })));
  if (error) return { error: "Não foi possível importar as atividades." };
  revalidatePath("/app", "layout");
  return { count: rows.length };
}
