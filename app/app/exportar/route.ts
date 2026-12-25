import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase";
import { isPlus } from "@/lib/plan";

export async function GET() {
  const { db, user } = await requireUser();
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user.id).single();
  if (!isPlus(me.data)) redirect("/app/plano");
  const { data, error } = await db.from("activities").select("day, start_time, topic, planned_min, done_min, status, subjects(name)").order("day").limit(1000);
  if (error) return new Response("Não foi possível exportar.", { status: 500 });
  // evita que o Excel execute texto como fórmula
  const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const lines = data.map((a) => [a.day, (a.subjects as unknown as { name: string }).name, a.topic, a.start_time?.slice(0, 5), a.planned_min, a.done_min, a.status].map(cell).join(";"));
  return new Response("\uFEFFData;Disciplina;Assunto;Horário;Planejado (min);Realizado (min);Status\n" + lines.join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="ritmo.csv"' },
  });
}
