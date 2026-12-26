"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BarChart3, BookOpen, CalendarDays, CreditCard, FileText, Home, LogOut, Menu, RotateCcw, Settings, Shield, Tag, Target, Upload, Users, Wallet, X, ListChecks } from "lucide-react";
import { logout } from "@/app/actions";
import { Logo } from "./Logo";
import { ThemeSelect } from "./ThemeSelect";

type Item = { label: string; href?: string };
const icons: Record<string, typeof Home> = {
  "/app": Home, "/app/agenda": CalendarDays, "/app/cronogramas": ListChecks, "/app/disciplinas": BookOpen,
  "/app/metas": Target, "/app/evolucao": BarChart3, "/app/revisoes": RotateCcw, "/app/importar": Upload, "/app/relatorio": FileText,
  "/app/plano": CreditCard, "/app/config": Settings, "/admin": Users, "/admin/financeiro": Wallet, "/admin/precos": Tag, "/admin/cupons": Tag, "/admin/parceiros": Users,
};
const groups = [
  ["Estudos", ["/app", "/app/agenda", "/app/cronogramas", "/app/disciplinas"]],
  ["Ferramentas", ["/app/metas", "/app/evolucao", "/app/revisoes", "/app/importar", "/app/relatorio"]],
  ["Conta", ["/app/plano", "/app/config"]],
] as const;

export function Shell({ items, children }: { items: Item[]; children: React.ReactNode }) {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  useEffect(close, [path]);

  const isAdmin = path.startsWith("/admin");
  const active = (href: string) => href === "/admin" ? path === href || path.startsWith("/admin/usuarios")
    : href === "/app" ? path === href : path.startsWith(href);
  const sections: [string, Item[]][] = isAdmin ? [["Administração", items]] : [
    ...groups.map(([title, hrefs]): [string, Item[]] => [title, items.filter((i) => (hrefs as readonly string[]).includes(i.href ?? ""))]),
    ["Administração", items.filter((i) => i.href?.startsWith("/admin"))],
  ];

  const nav = (
    <div className="flex min-h-full flex-col gap-4 text-sm">
      {sections.filter(([, list]) => list.length).map(([title, list]) => (
        <nav key={title} aria-label={title}>
          <p className="px-3 mb-1 text-xs font-semibold uppercase tracking-wider text-white/45">{title}</p>
          {list.map((i) => {
            const Icon = icons[i.href ?? ""] ?? Shield, on = active(i.href ?? "-");
            return (
              <Link key={i.label} href={i.href ?? "#"} onClick={close} aria-current={on ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 ${on ? "bg-green/20 text-white font-semibold shadow-[inset_3px_0_0_#16A36A]" : "text-white/75 hover:bg-white/10"}`}>
                <Icon size={17} aria-hidden />{i.label}
              </Link>
            );
          })}
        </nav>
      ))}
      <div className="mt-auto space-y-2 border-t border-white/10 pt-3">
        <ThemeSelect />
        <form action={logout}><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-white/75 hover:bg-white/10 cursor-pointer"><LogOut size={17} aria-hidden />Sair</button></form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist md:flex">
      <aside className="print:hidden hidden md:flex md:flex-col sticky top-0 h-screen w-60 shrink-0 overflow-y-auto bg-nav text-white p-3">
        <div className="px-3 py-3"><Logo light /></div><div className="flex-1">{nav}</div>
      </aside>
      <header className="print:hidden md:hidden sticky top-0 z-10 flex items-center justify-between bg-nav text-white px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
        <Logo light />
        <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Abrir menu" className="grid size-11 place-items-center cursor-pointer"><Menu /></button>
      </header>
      <dialog ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()} className="drawer md:hidden">
        <div className="flex h-full flex-col overflow-y-auto p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between px-3 mb-3"><Logo light /><button type="button" onClick={close} aria-label="Fechar menu" className="grid size-11 place-items-center cursor-pointer"><X /></button></div>
          <div className="flex-1">{nav}</div>
        </div>
      </dialog>
      <main className="flex-1 min-w-0 p-5 md:p-10 max-w-4xl">{children}</main>
    </div>
  );
}
