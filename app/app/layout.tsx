export const dynamic = "force-dynamic";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/supabase";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  const items = [{ label: "Início", href: "/app" }, ...["Minha agenda", "Cronogramas", "Disciplinas", "Minha evolução", "Metas", "Meu plano"].map((label) => ({ label })), { label: "Configurações", href: "/app/config" }];
  if (profile?.role === "admin") items.push({ label: "Administração", href: "/admin" });
  return <Shell items={items}>{children}</Shell>;
}
