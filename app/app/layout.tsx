export const dynamic = "force-dynamic";
import { PlusNotice } from "@/components/PlusNotice";
import { notice } from "@/lib/plan";
import { money, prices } from "@/lib/prices";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/supabase";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { db, user, profile } = await requireUser();
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user.id).single();
  const state = notice(me.data);
  let offer: string | undefined;
  if (state.kind === "free") {
    const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*")]);
    const m = s.data && prices(s.data, c.data ?? [])[0];
    if (m) offer = `${money(m.final)} por 1 mês${m.campaign ? ` (${m.campaign})` : ""}`;
  }
  const items = [{ label: "Início", href: "/app" }, { label: "Minha agenda", href: "/app/agenda" }, { label: "Disciplinas", href: "/app/disciplinas" }, { label: "Cronogramas", href: "/app/cronogramas" }, { label: "Metas", href: "/app/metas" }, { label: "Minha evolução", href: "/app/evolucao" }, { label: "Importar", href: "/app/importar" }, { label: "Relatórios", href: "/app/relatorio" }, { label: "Revisões", href: "/app/revisoes" }, { label: "Meu plano", href: "/app/plano" }, { label: "Configurações", href: "/app/config" }];
  if (profile?.role === "admin") items.push({ label: "Administração", href: "/admin" });
  return <Shell items={items}><PlusNotice {...state} offer={offer} />{children}</Shell>;
}
