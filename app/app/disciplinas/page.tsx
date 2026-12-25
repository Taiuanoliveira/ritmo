import { requireUser } from "@/lib/supabase";
import { addSubject, editSubject } from "../study";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db } = await requireUser();
  const { erro } = await searchParams;
  const { data, error } = await db.from("subjects").select("id, name, color").order("name");
  return (
    <>
      <h1 className="text-2xl">Disciplinas</h1>
      {(erro || error) && <p role="alert" className="mt-2 text-sm text-red-700">{erro ?? "Não foi possível carregar."}</p>}
      <form action={addSubject} className="panel mt-6 flex flex-wrap gap-3">
        <input name="name" aria-label="Nome" placeholder="Ex.: Matemática" required maxLength={60} list="enem" className="input flex-1 min-w-48" />
        <datalist id="enem">{["Matemática", "Português", "Redação", "Biologia", "Física", "Química", "História", "Geografia", "Filosofia", "Sociologia", "Inglês", "Espanhol"].map((n) => <option key={n} value={n} />)}</datalist>
        <input type="color" name="color" aria-label="Cor" defaultValue="#2457D6" className="h-11 w-14" />
        <button className="btn">Adicionar</button>
      </form>
      {data?.length === 0 && <p className="mt-6 text-slate">Adicione sua primeira disciplina para montar a agenda.</p>}
      <ul className="mt-4 space-y-2">
        {data?.map((s) => (
          <li key={s.id}>
            <form action={editSubject} className="panel !p-3 flex flex-wrap gap-2">
              <input type="hidden" name="id" value={s.id} />
              <input type="color" name="color" aria-label="Cor" defaultValue={s.color} className="h-11 w-12" />
              <input name="name" aria-label="Nome" defaultValue={s.name} required maxLength={60} className="input flex-1 min-w-40" />
              <button className="btn btn-ghost">Salvar</button>
              <button name="op" value="del" className="btn btn-ghost">Excluir</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
