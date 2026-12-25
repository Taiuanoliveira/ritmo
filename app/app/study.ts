"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase";
import { add, monday, valid } from "@/lib/date";

const get = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
function done(path: string, error?: unknown, msg = "Não foi possível salvar.") {
  revalidatePath("/app", "layout");
  redirect(error ? `${path}${path.includes("?") ? "&" : "?"}erro=${encodeURIComponent(msg)}` : path);
}

export async function addSubject(f: FormData) {
  const { db } = await requireUser();
  const { error } = await db.from("subjects").insert({ name: get(f, "name"), color: get(f, "color") });
  done("/app/disciplinas", error, "Confira o nome: ele não pode ficar vazio nem repetido.");
}
export async function editSubject(f: FormData) {
  const { db } = await requireUser();
  const q = db.from("subjects");
  const { error } = get(f, "op") === "del"
    ? await q.delete().eq("id", get(f, "id"))
    : await q.update({ name: get(f, "name"), color: get(f, "color") }).eq("id", get(f, "id"));
  done("/app/disciplinas", error, "Não foi possível. Disciplinas com atividades não podem ser excluídas.");
}
export async function addActivity(f: FormData) {
  const { db } = await requireUser();
  const day = get(f, "day"), planned = Number(get(f, "planned")), weeks = Number(get(f, "weeks"));
  if (!valid(day) || !Number.isInteger(planned) || !Number.isInteger(weeks) || weeks < 1 || weeks > 26) done("/app/agenda", true, "Confira data, duração e repetições.");
  const series_id = weeks > 1 ? crypto.randomUUID() : null;
  const rows = Array.from({ length: weeks }, (_, i) => ({ subject_id: get(f, "subject"), topic: get(f, "topic"), day: add(day, i * 7), schedule_id: get(f, "schedule") || null, start_time: get(f, "time") || null, planned_min: planned, series_id }));
  const { error } = await db.from("activities").insert(rows);
  done(`/app/agenda?s=${monday(day)}`, error);
}
export async function editActivity(f: FormData) {
  const { db } = await requireUser();
  const week = get(f, "week"), path = `/app/agenda?s=${valid(week) ? week : ""}`;
  const q = db.from("activities");
  const { error } = get(f, "op") === "del"
    ? await q.delete().eq("id", get(f, "id"))
    : await q.update({ done_min: Number(get(f, "done")), status: get(f, "status") }).eq("id", get(f, "id"));
  done(path, error);
}

export async function saveSchedule(f: FormData) {
  const { db } = await requireUser();
  const id = get(f, "id"), op = get(f, "op");
  const row = { name: get(f, "name"), start_date: get(f, "start"), end_date: get(f, "end") };
  const q = db.from("schedules");
  if (op === "duplicar") {
    const { data: old } = await q.select("name, start_date, end_date").eq("id", id).single();
    if (!old) done("/app/cronogramas", true, "Cronograma não encontrado.");
    const { data: copy, error: e1 } = await db.from("schedules").insert({ ...old!, name: `${old!.name.slice(0, 72)} (cópia)` }).select("id").single();
    if (!copy) done("/app/cronogramas", e1, e1?.message.includes("LIMITE_FREE") ? "O plano Free atingiu o limite de cronogramas ativos." : "Não foi possível duplicar.");
    const { data: acts, error: e2 } = await db.from("activities").select("subject_id, topic, day, start_time, planned_min, series_id").eq("schedule_id", id);
    const map = new Map<string, string>();
    for (const a of acts ?? []) if (a.series_id && !map.has(a.series_id)) map.set(a.series_id, crypto.randomUUID());
    const e3 = acts?.length ? (await db.from("activities").insert(acts.map((a) => ({ ...a, schedule_id: copy!.id, series_id: a.series_id && map.get(a.series_id) })))).error : null;
    done("/app/cronogramas", e2 || e3, "O cronograma foi copiado, mas as atividades não.");
  }
  const { error } = !id ? await q.insert(row)
    : op === "del" ? await q.delete().eq("id", id)
    : await q.update(op === "arquivar" ? { archived: get(f, "archived") !== "true" } : row).eq("id", id);
  done("/app/cronogramas", error, error?.message.includes("LIMITE_FREE") ? "Você atingiu o limite de cronogramas ativos do plano Free. Arquive um para continuar." : "Confira o nome e as datas: o fim não pode ser antes do início.");
}
export async function saveGoals(f: FormData) {
  const { db, user } = await requireUser();
  const { error } = await db.from("goals").upsert({ user_id: user.id, daily_min: Math.round(Number(get(f, "daily")) * 60), weekly_min: Math.round(Number(get(f, "weekly")) * 60) });
  done("/app/metas", error, "Confira os valores: até 24 h por dia e 168 h por semana.");
}

export async function changeActivity(f: FormData) {
  const { db } = await requireUser();
  const id = get(f, "id"), week = get(f, "week"), day = get(f, "day"), del = get(f, "op") === "del";
  const path = `/app/agenda?s=${valid(week) ? week : ""}`;
  const { data: cur } = await db.from("activities").select("day, series_id").eq("id", id).single();
  if (!cur || !valid(day)) done(path, true);
  const future = get(f, "scope") === "future" && cur!.series_id;
  const row = { subject_id: get(f, "subject"), topic: get(f, "topic"), start_time: get(f, "time") || null, planned_min: Number(get(f, "planned")) };
  const one = () => db.from("activities");
  const target = del ? one().delete() : one().update(row);
  let { error } = await (future ? target.eq("series_id", cur!.series_id).gte("day", cur!.day) : target.eq("id", id));
  if (!error && !del && day !== cur!.day) error = (await one().update({ day }).eq("id", id)).error;
  done(path, error);
}

export async function saveTopic(f: FormData) {
  const { db } = await requireUser();
  const del = get(f, "del");
  const { error } = del
    ? await db.from("topics").delete().eq("id", del)
    : await db.from("topics").insert({ subject_id: get(f, "subject"), parent_id: get(f, "parent") || null, name: get(f, "name") });
  done("/app/disciplinas", error, "Não foi possível salvar o assunto.");
}
