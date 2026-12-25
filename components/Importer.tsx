"use client";
import { useState, useTransition } from "react";
import readXlsxFile from "read-excel-file";
import { importRows } from "@/app/app/importar/actions";
import { csv, parse, rowOk, type Row } from "@/lib/importar";

export function Importer({ schedules }: { schedules: { id: string; name: string }[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [schedule, setSchedule] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  async function open(file?: File) {
    if (!file) return;
    setMsg(""); setRows([]);
    try {
      if (file.size > 2e6) throw new Error();
      let table: unknown[][];
      if (/\.xlsx$/i.test(file.name)) table = await readXlsxFile(file);
      else {
        const bytes = await file.arrayBuffer();
        let text: string;
        try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
        catch { text = new TextDecoder("windows-1252").decode(bytes); }
        table = csv(text);
      }
      const found = parse(table);
      if (!found) return setMsg("Não encontrei as colunas Data e Disciplina na primeira linha.");
      setRows(found);
    } catch { setMsg("Não foi possível ler o arquivo. Use .xlsx ou .csv de até 2 MB."); }
  }
  const edit = (i: number, k: keyof Row, v: string) => setRows(rows.map((r, j) => j === i ? { ...r, [k]: k === "minutes" ? Number(v) : v } : r));
  const bad = rows.filter((r) => !rowOk(r)).length;

  return (
    <>
      <div className="panel mt-6 space-y-3 text-sm">
        <input type="file" accept=".xlsx,.csv" aria-label="Arquivo" onChange={(e) => open(e.target.files?.[0])} />
        <p><a href="/modelo.csv" download className="text-blue underline">Baixar modelo</a></p>
      </div>
      {msg && <p role="status" className="mt-3">{msg}</p>}
      {rows.length > 0 && (
        <div className="panel !p-4 mt-4 text-sm">
          <p>{rows.length} linhas. {bad > 0 ? `${bad} precisam de correção (em vermelho).` : "Confira antes de confirmar."}</p>
          <div className="overflow-x-auto max-h-96 mt-2">
            <table className="w-full min-w-[640px]">
              <thead><tr className="text-left">{["Data", "Disciplina", "Assunto", "Horário", "Minutos", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{rows.map((r, i) => (
                <tr key={i} className={rowOk(r) ? "" : "bg-red-100"}>
                  {(["day", "subject", "topic", "time", "minutes"] as const).map((k) => (
                    <td key={k} className="p-0.5"><input aria-label={k} type={k === "day" ? "date" : k === "time" ? "time" : k === "minutes" ? "number" : "text"} value={r[k]} onChange={(e) => edit(i, k, e.target.value)} className="input !h-9" /></td>
                  ))}
                  <td><button type="button" className="underline cursor-pointer" onClick={() => setRows(rows.filter((_, j) => j !== i))}>tirar</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <select aria-label="Cronograma" value={schedule} onChange={(e) => setSchedule(e.target.value)} className="input !w-auto"><option value="">Sem cronograma</option>{schedules.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            <button className="btn" disabled={pending || bad > 0} onClick={() => start(async () => {
              const r = await importRows(rows, schedule);
              setMsg(r.error ?? `${r.count} atividades importadas. Veja na agenda.`);
              if (!r.error) setRows([]);
            })}>{pending ? "Importando…" : "Confirmar importação"}</button>
          </div>
        </div>
      )}
    </>
  );
}
