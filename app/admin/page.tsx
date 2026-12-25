import { requireUser } from "@/lib/supabase";
import { setPlan } from "./actions";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; erro?: string; ok?: string }> }) {
  const { db, profile } = await requireUser();
  if (profile?.role !== "admin") return null;
  const { q = "", erro, ok } = await searchParams;
  const { data, count, error } = await db.from("profiles").select("id, name, plan, created_at", { count: "exact" }).ilike("name", `%${q}%`).order("created_at", { ascending: false }).limit(50);
  return (
    <>
      <h1 className="text-2xl">Usuários</h1>
      <p className="text-slate">{error ? "Não foi possível carregar." : `${count} encontrados (até 50 na tela)`}</p>
      {(erro || ok) && <p role="status" className="text-sm">{erro ? "Não foi possível salvar." : "Salvo."}</p>}
      <form className="mt-4 flex gap-2"><input name="q" defaultValue={q} placeholder="Buscar por nome" className="input" /><button className="btn">Buscar</button></form>
      <ul className="panel mt-4 divide-y divide-line">
        {data?.map((u) => (
          <li key={`${u.id}${u.plan}`} className="py-3">
            <form action={setPlan} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={u.id} />
              <span className="flex-1"><a href={`/admin/usuarios/${u.id}`} className="text-blue underline">{u.name || "Sem nome"}</a><small className="block text-slate">desde {new Date(u.created_at).toLocaleDateString("pt-BR")}</small></span>
              <select name="plan" aria-label="Plano" defaultValue={u.plan} className="input !w-auto"><option value="free">Free</option><option value="plus">Plus</option></select>
              <button className="btn btn-ghost">Salvar</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
