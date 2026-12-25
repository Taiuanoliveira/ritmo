import { today } from "./date";
export type Settings = { monthly_cents: number; quarter_off: number; year_off: number };
export type Campaign = { percent: number; start_date: string; end_date: string; periods: number[]; active: boolean; name: string };
export const money = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Desconto do período e depois só a MAIOR campanha vigente (campanhas não acumulam)
export function prices(s: Settings, campaigns: Campaign[]) {
  const now = today();
  return ([[1, "Mensal", 0], [3, "Trimestral", s.quarter_off], [12, "Anual", s.year_off]] as const).map(([months, label, off]) => {
    const full = s.monthly_cents * months;
    const base = Math.round(full * (1 - Number(off) / 100));
    const best = campaigns.filter((c) => c.active && c.start_date <= now && c.end_date >= now && c.periods.includes(months)).sort((a, b) => b.percent - a.percent)[0];
    const final = best ? Math.round(base * (1 - Number(best.percent) / 100)) : base;
    return { months, label, base, full, final, saving: full - final, campaign: best?.name };
  });
}
