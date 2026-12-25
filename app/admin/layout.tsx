import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { requireUser } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  if (profile?.role !== "admin") notFound();
  return <Shell items={[{ label: "Financeiro", href: "/admin/financeiro" }, { label: "Usuários", href: "/admin" }, { label: "Preços e assinaturas", href: "/admin/precos" }, { label: "Cupons", href: "/admin/cupons" }, { label: "Parceiros", href: "/admin/parceiros" }, { label: "Voltar ao app", href: "/app" }]}>{children}</Shell>;
}
