"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Notice } from "@/lib/plan";

// Intervalo entre convites para quem é Free (horas)
const HOURS = Number(process.env.NEXT_PUBLIC_PROMO_COOLDOWN_HOURS) || 24;

export function PlusNotice({ kind, days, offer }: Notice & { offer?: string }) {
  const [show, setShow] = useState(false);
  const path = usePathname();
  const key = `ritmo-aviso-${kind}-${days ?? ""}`;
  useEffect(() => {
    if (kind === "none") return setShow(false);
    try {
      setShow(kind === "free" ? Date.now() - Number(localStorage.getItem(key)) > HOURS * 36e5 : !sessionStorage.getItem(key));
    } catch { setShow(true); }
  }, [kind, key]);
  if (!show || kind === "none" || path === "/app/plano") return null;
  const text = kind === "free" ? `Conheça o RITMO Plus${offer ? `: ${offer}` : ""}.`
    : kind === "expired" ? "Seu Plus acabou. Seus dados continuam salvos."
    : days === 1 ? "Seu Plus termina em menos de 24 horas." : `Seu Plus termina em ${days} dias.`;
  function close() {
    try { (kind === "free" ? localStorage : sessionStorage).setItem(key, String(Date.now())); } catch {}
    setShow(false);
  }
  return (
    <aside role="status" className="print:hidden panel !p-3 mb-5 flex flex-wrap items-center gap-3 text-sm border-green">
      <span className="flex-1">{text}</span>
      <Link href="/app/plano" className="font-semibold text-blue">{kind === "free" ? "Ver planos" : "Renovar em Meu plano"}</Link>
      <button onClick={close} className="underline cursor-pointer text-slate">{kind === "free" ? "Agora não" : "Fechar"}</button>
    </aside>
  );
}
