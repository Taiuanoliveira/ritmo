import { supabase, configured } from "@/lib/supabase";
import { money, prices } from "@/lib/prices";

export async function Prices() {
  if (!configured()) return null;
  const db = await supabase();
  const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*")]);
  if (!s.data) return <p className="text-slate">Preços indisponíveis no momento.</p>;
  return (
    <ul className="mt-3 space-y-2">
      {prices(s.data, c.data ?? []).map((p) => (
        <li key={p.label} className="flex justify-between gap-3">
          <span>{p.label}{p.campaign && <small className="block text-green-dark">{p.campaign}</small>}</span>
          <span className="text-right">{p.saving > 0 && <s className="text-slate text-sm mr-2">{money(p.full)}</s>}<b>{money(p.final)}</b>{p.saving > 0 && <small className="block text-slate">economia de {money(p.saving)}</small>}</span>
        </li>
      ))}
    </ul>
  );
}
