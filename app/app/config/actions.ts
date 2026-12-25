"use server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase";
import { service } from "@/lib/mercadopago";

export async function deleteAccount(_: { error: string }, f: FormData) {
  const { db, user, profile } = await requireUser();
  if (String(f.get("confirm")).trim() !== "EXCLUIR") return { error: "Digite EXCLUIR em letras maiúsculas." };
  if (profile?.role === "admin") return { error: "A conta de administrador não pode ser excluída por aqui." };
  if (!process.env.SUPABASE_SECRET_KEY) return { error: "Exclusão indisponível. Fale com o suporte." };
  // o id vem da sessão, nunca do formulário
  const { error } = await service().auth.admin.deleteUser(user.id);
  if (error) return { error: "Não foi possível excluir. Fale com o suporte." };
  await db.auth.signOut({ scope: "local" });
  redirect("/");
}
