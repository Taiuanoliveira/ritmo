export const dynamic = "force-dynamic";
import { PlusNotice } from "@/components/PlusNotice";
import { notice } from "@/lib/plan";
import { prices } from "@/lib/prices";
import { paymentsReady } from "@/lib/mercadopago";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/supabase";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { db, user, profile } = await requireUser();
  const me = await db.from("profiles").select("plan, plus_until").eq("id", user.id).single();
  const state = notice(me.data);
  let offers: ReturnType<typeof prices> = [];
  if (state.kind !== "none") {
    const [s, c] = await Promise.all([db.from("settings").select("*").single(), db.from("campaigns").select("*")]);
    if (s.data) offers = prices(s.data, c.data ?? []);
  }
  const items = [{ label: "Início", href: "/app" }, { label: "Minha agenda", href: "/app/agenda" }, { label: "Disciplinas", href: "/app/disciplinas" }, { label: "Cronogramas", href: "/app/cronogramas" }, { label: "Metas", href: "/app/metas" }, { label: "Minha evolução", href: "/app/evolucao" }, { label: "Importar", href: "/app/importar" }, { label: "Relatórios", href: "/app/relatorio" }, { label: "Revisões", href: "/app/revisoes" }, { label: "Meu plano", href: "/app/plano" }, { label: "Configurações", href: "/app/config" }];
  if (profile?.role === "admin") items.push({ label: "Administração", href: "/admin" });
  return <Shell items={items}><PlusNotice {...state} offers={offers} ready={paymentsReady()} />{children}</Shell>;
}
