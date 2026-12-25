import { requireUser } from "@/lib/supabase";
import { addSubject, editSubject, saveTopic } from "../study";
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { db } = await requireUser();
  const { erro } = await searchParams;
  const { data, error } = await db.from("subjects").select("id, name, color").order("name");
  const topics = (await db.from("topics").select("id, subject_id, parent_id, name").order("name")).data ?? [];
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
            <details className="text-sm mt-1">
              <summary className="cursor-pointer text-blue">Assuntos ({topics.filter((t) => t.subject_id === s.id).length})</summary>
              <form action={saveTopic} className="panel !p-4 mt-1">
                <input type="hidden" name="subject" value={s.id} />
                <ul>{topics.filter((t) => t.subject_id === s.id && !t.parent_id).map((t) => (
                  <li key={t.id} className="py-1">{t.name} <button name="del" value={t.id} formNoValidate className="text-slate underline cursor-pointer">excluir</button>
                    <ul className="pl-5">{topics.filter((c) => c.parent_id === t.id).map((c) => <li key={c.id}>{c.name} <button name="del" value={c.id} formNoValidate className="text-slate underline cursor-pointer">excluir</button></li>)}</ul>
                  </li>
                ))}</ul>
                <div className="mt-2 flex flex-wrap gap-2">
                  <input name="name" aria-label="Novo assunto" placeholder="Novo assunto ou subassunto" required maxLength={120} className="input flex-1 min-w-40" />
                  <select name="parent" aria-label="Dentro de" className="input !w-auto"><option value="">Assunto principal</option>{topics.filter((t) => t.subject_id === s.id && !t.parent_id).map((t) => <option key={t.id} value={t.id}>Dentro de: {t.name}</option>)}</select>
                  <button className="btn">Adicionar</button>
                </div>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
