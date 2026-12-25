"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { auth, google, type State } from "@/app/actions";
import { Logo } from "./Logo";

const copy = {
  login: ["Entrar na sua conta", "Entrar"],
  cadastro: ["Criar conta", "Criar conta"],
  recuperar: ["Recuperar senha", "Enviar link"],
  redefinir: ["Definir nova senha", "Salvar senha"],
};
export function AuthForm({ mode }: { mode: keyof typeof copy }) {
  const [state, action, pending] = useActionState<State, FormData>(auth.bind(null, mode), {});
  const [show, setShow] = useState(false);
  const [title, button] = copy[mode];
  const input = (name: string, label: string, type: string) => (
    <label className="block text-sm font-medium">{label}<input name={name} type={type === "password" && show ? "text" : type} required className="input mt-1" /></label>
  );
  return (
    <main className="min-h-screen bg-mist grid place-items-center p-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <form action={action} className="panel space-y-4">
          <h1 className="text-xl">{title}</h1>
          {mode === "cadastro" && input("name", "Nome", "text")}
          {mode !== "redefinir" && input("email", "E-mail", "email")}
          {mode !== "recuperar" && input("password", "Senha", "password")}
          {mode !== "recuperar" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />Mostrar senha</label>}
          {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
          {state.ok && <p role="status" className="text-sm text-green-dark">{state.ok}</p>}
          <button className="btn w-full" disabled={pending}>{pending ? "Aguarde…" : button}</button>
          {mode === "cadastro" && <p className="text-xs text-slate">Ao criar a conta, você aceita os <Link href="/termos" className="underline">Termos</Link> e a <Link href="/privacidade" className="underline">Política de privacidade</Link>.</p>}
          <p className="flex justify-between text-sm text-blue">
            {mode === "login" ? <><Link href="/cadastro">Criar conta</Link><Link href="/recuperar">Esqueci a senha</Link></> : <Link href="/login">Voltar ao login</Link>}
          </p>
        </form>
        {(mode === "login" || mode === "cadastro") && (
          <form action={google} className="mt-3">
            <button className="btn btn-ghost w-full !bg-white">Continuar com o Google</button>
            <p className="mt-2 text-xs text-center text-slate">Ao continuar, você aceita os <Link href="/termos" className="underline">Termos</Link> e a <Link href="/privacidade" className="underline">Privacidade</Link>.</p>
          </form>
        )}
      </div>
    </main>
  );
}
