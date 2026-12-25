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
  const rows = Array.from({ length: weeks }, (_, i) => ({ subject_id: get(f, "subject"), topic: get(f, "topic"), day: add(day, i * 7), schedule_id: get(f, "schedule") || null, start_time: get(f, "time") || null, planned_min: planned }));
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
  const { error } = !id ? await q.insert(row)
    : op === "del" ? await q.delete().eq("id", id)
    : await q.update(op === "arquivar" ? { archived: get(f, "archived") !== "true" } : row).eq("id", id);
  done("/app/cronogramas", error, "Confira o nome e as datas: o fim não pode ser antes do início.");
}
export async function saveGoals(f: FormData) {
  const { db, user } = await requireUser();
  const { error } = await db.from("goals").upsert({ user_id: user.id, daily_min: Math.round(Number(get(f, "daily")) * 60), weekly_min: Math.round(Number(get(f, "weekly")) * 60) });
  done("/app/metas", error, "Confira os valores: até 24 h por dia e 168 h por semana.");
}
