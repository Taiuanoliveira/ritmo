export type Row = { day: string; subject: string; topic: string; time: string; minutes: number };
const pad = (n: number | string) => String(n).padStart(2, "0");

export function csv(text: string) {
  const t = text.replace(/^\uFEFF/, ""), head = t.split("\n")[0];
  const sep = head.split(";").length > head.split(",").length ? ";" : ",";
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i], row = rows[rows.length - 1];
    if (c === '"') { if (quoted && t[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else quoted = !quoted; }
    else if (!quoted && c === sep) row.push("");
    else if (!quoted && c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows;
}
function day(v: unknown) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v ?? "").trim(), br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = br ? `${br[3]}-${pad(br[2])}-${pad(br[1])}` : s;
  const d = new Date(`${iso}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !isNaN(+d) && d.toISOString().startsWith(iso) ? iso : "";
}
function time(v: unknown) {
  if (v instanceof Date) return v.toISOString().slice(11, 16);
  if (typeof v === "number" && v < 1) { const m = Math.round(v * 1440); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; }
  const m = String(v ?? "").trim().match(/^([01]?\d|2[0-3])[:h]([0-5]\d)/);
  return m ? `${pad(m[1])}:${m[2]}` : "";
}
function minutes(v: unknown) {
  if (typeof v === "number") return v < 1 ? Math.round(v * 1440) : Math.round(v);
  if (v instanceof Date) return v.getUTCHours() * 60 + v.getUTCMinutes();
  const s = String(v ?? "").trim().toLowerCase(), h = s.match(/^(\d+)\s*(?:h|:)\s*(\d*)/);
  return h ? Number(h[1]) * 60 + Number(h[2] || 0) : parseInt(s) || 0;
}
export function parse(table: unknown[][]): Row[] | null {
  const head = (table[0] ?? []).map((c) => String(c ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase());
  const col = (...names: string[]) => head.findIndex((h) => names.some((n) => h.startsWith(n)));
  const [d, s, a, t, m] = [col("data"), col("disciplina", "materia"), col("assunto", "conteudo"), col("horario", "hora"), col("duracao", "minutos")];
  if (d < 0 || s < 0) return null;
  return table.slice(1).filter((r) => r.some((c) => String(c ?? "").trim())).map((r) => ({
    day: day(r[d]), subject: String(r[s] ?? "").trim().slice(0, 60), topic: String(r[a] ?? "").trim().slice(0, 120), time: time(r[t]), minutes: minutes(r[m]),
  }));
}
export const rowOk = (r: Row) => !!day(r.day) && !!r.subject.trim() && Number.isInteger(r.minutes) && r.minutes >= 1 && r.minutes <= 1440 && (!r.time || !!time(r.time));
