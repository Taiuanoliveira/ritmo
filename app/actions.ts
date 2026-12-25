"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { configured, requireUser, supabase } from "@/lib/supabase";

export type State = { error?: string; ok?: string };
const field = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function auth(mode: string, _: State, f: FormData): Promise<State> {
  if (!configured()) return { error: "O Supabase ainda não foi configurado neste ambiente." };
  const db = await supabase();
  const h = await headers();
  const origin = h.get("origin") ?? "http://localhost:3000";
  const email = field(f, "email"), password = String(f.get("password") ?? "");
  if (mode !== "redefinir" && !/^\S+@\S+\.\S+$/.test(email)) return { error: "Informe um e-mail válido." };
  if ((mode === "cadastro" || mode === "redefinir") && password.length < 8) return { error: "A senha precisa de pelo menos 8 caracteres." };

  if (mode === "recuperar") {
    const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/redefinir` });
    return error ? { error: "Não foi possível enviar. Tente novamente em instantes." } : { ok: "Se o e-mail tiver cadastro, você receberá um link." };
  }
  if (mode === "cadastro") {
    const name = field(f, "name");
    if (!name) return { error: "Informe seu nome." };
    const { error } = await db.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: `${origin}/auth/callback` } });
    return error ? { error: "Não foi possível criar a conta. Tente novamente." } : { ok: "Confira seu e-mail para confirmar a conta." };
  }
  const { error } = mode === "login"
    ? await db.auth.signInWithPassword({ email, password })
    : await db.auth.updateUser({ password });
  if (error) return { error: mode === "login" ? "E-mail ou senha incorretos, ou conta ainda não confirmada." : "Não foi possível trocar a senha. Peça um novo link." };
  redirect("/app");
}

export async function logout() {
  await (await supabase()).auth.signOut();
  redirect("/login");
}

export async function saveName(_: State, f: FormData): Promise<State> {
  const { db, user } = await requireUser();
  const name = field(f, "name");
  if (!name || name.length > 80) return { error: "Use um nome de 1 a 80 caracteres." };
  const { error } = await db.from("profiles").update({ name }).eq("id", user.id);
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/app", "layout");
  return { ok: "Nome salvo." };
}

export async function google() {
  if (!configured()) redirect("/login");
  const origin = (await headers()).get("origin") ?? "http://localhost:3000";
  const { data } = await (await supabase()).auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${origin}/auth/callback` } });
  redirect(data.url ?? "/login");
}
