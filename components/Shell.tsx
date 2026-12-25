import Link from "next/link";
import { Menu } from "lucide-react";
import { logout } from "@/app/actions";
import { Logo } from "./Logo";

type Item = { label: string; href?: string };
export function Shell({ items, children }: { items: Item[]; children: React.ReactNode }) {
  const nav = (
    <nav className="flex flex-col gap-1 text-sm">
      {items.map((i) => i.href
        ? <Link key={i.label} href={i.href} className="rounded-lg px-3 py-2 hover:bg-white/10">{i.label}</Link>
        : <span key={i.label} className="px-3 py-2 text-white/40 flex justify-between">{i.label}<small>em breve</small></span>)}
      <form action={logout}><button className="px-3 py-2 cursor-pointer">Sair</button></form>
    </nav>
  );
  return (
    <div className="min-h-screen bg-mist md:flex">
      <aside className="print:hidden hidden md:block w-60 shrink-0 bg-ink text-white p-4"><div className="p-3 mb-4"><Logo light /></div>{nav}</aside>
      <details className="print:hidden md:hidden bg-ink text-white p-4">
        <summary className="flex justify-between items-center list-none"><Logo light /><Menu aria-label="Abrir menu" /></summary>
        <div className="mt-3">{nav}</div>
      </details>
      <main className="flex-1 p-5 md:p-10 max-w-4xl">{children}</main>
    </div>
  );
}
