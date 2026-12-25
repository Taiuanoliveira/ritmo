import Link from "next/link";
import { logout } from "@/app/actions";
export default function Page() {
  return (
    <main className="wrap py-20 text-center">
      <h1 className="text-2xl">Conta suspensa</h1>
      <p className="mt-2 text-slate">Fale com o <Link href="/contato" className="underline">suporte</Link> para saber o motivo ou pedir revisão.</p>
      <form action={logout} className="mt-6"><button className="btn">Sair</button></form>
    </main>
  );
}
