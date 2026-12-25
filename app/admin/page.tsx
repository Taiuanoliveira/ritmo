export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/supabase";
export default async function Page() {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") notFound();
  const { data, count, error } = await db.from("profiles").select("id, name, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(50);
  return (
    <Shell items={[{ label: "Usuários", href: "/admin" }, { label: "Voltar ao app", href: "/app" }]}>
      <h1 className="text-2xl">Usuários</h1>
      <p className="text-slate">{error ? "Não foi possível carregar." : `${count} cadastrados (até 50 mais recentes)`}</p>
      <ul className="panel mt-6 divide-y divide-line">
        {data?.map((u) => <li key={u.id} className="flex justify-between gap-4 py-3"><span>{u.name || "Sem nome"}</span><span className="text-slate text-sm">{new Date(u.created_at).toLocaleDateString("pt-BR")}</span></li>)}
      </ul>
    </Shell>
  );
}
