"use client";
import { useActionState } from "react";
import { deleteAccount } from "@/app/app/config/actions";

export function DeleteAccount() {
  const [s, action, pending] = useActionState(deleteAccount, { error: "" });
  return (
    <form action={action} className="panel mt-6 max-w-md space-y-3 text-sm">
      <h2 className="text-lg">Excluir conta</h2>
      <p className="text-slate">Apaga seus estudos e o acesso, inclusive um Plus ainda válido. Não dá para desfazer.</p>
      <label className="block">Digite EXCLUIR para confirmar<input name="confirm" required className="input mt-1" /></label>
      {s.error && <p role="alert" className="text-red-700">{s.error}</p>}
      <button className="btn btn-ghost !text-red-700" disabled={pending}>{pending ? "Excluindo…" : "Excluir minha conta"}</button>
    </form>
  );
}
