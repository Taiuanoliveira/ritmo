"use client";
import { useActionState } from "react";
import { saveName, type State } from "@/app/actions";
export function NameForm({ name, email }: { name: string; email: string }) {
  const [s, action, pending] = useActionState<State, FormData>(saveName, {});
  return (
    <form action={action} className="panel mt-6 max-w-md space-y-4">
      <p className="text-sm text-slate">{email}</p>
      <label className="block text-sm font-medium">Nome<input name="name" defaultValue={name} className="input mt-1" /></label>
      <p role="status" className="text-sm">{s.error ?? s.ok}</p>
      <button className="btn" disabled={pending}>{pending ? "Salvando…" : "Salvar nome"}</button>
    </form>
  );
}
