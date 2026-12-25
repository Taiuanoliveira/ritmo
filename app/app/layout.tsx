export const dynamic = "force-dynamic";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/supabase";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  const items = [{ label: "Início", href: "/app" }, { label: "Minha agenda", href: "/app/agenda" }, { label: "Disciplinas", href: "/app/disciplinas" }, { label: "Cronogramas", href: "/app/cronogramas" }, { label: "Metas", href: "/app/metas" }, { label: "Minha evolução", href: "/app/evolucao" }, { label: "Importar", href: "/app/importar" }, { label: "Relatórios", href: "/app/relatorio" }, { label: "Meu plano", href: "/app/plano" }, { label: "Configurações", href: "/app/config" }];
  if (profile?.role === "admin") items.push({ label: "Administração", href: "/admin" });
  return <Shell items={items}>{children}</Shell>;
}
