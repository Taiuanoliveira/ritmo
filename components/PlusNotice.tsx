"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { Notice } from "@/lib/plan";
import { checkout, preview } from "@/app/app/plano/actions";
import { money } from "@/lib/prices";

// Intervalo entre convites para quem é Free (horas)
const HOURS = Number(process.env.NEXT_PUBLIC_PROMO_COOLDOWN_HOURS) || 24;
type Offer = { months: number; label: string; final: number; full: number };

export function PlusNotice({ kind, days, offers, ready }: Notice & { offers: Offer[]; ready: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [list, setList] = useState(offers);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const key = `ritmo-aviso-${kind}-${days ?? ""}`;
  // não interrompe quem está na agenda (cronômetro) nem quem já está no pagamento
  const blocked = kind === "none" || path === "/app/plano" || path === "/app/agenda";

  useEffect(() => {
    const d = box.current;
    if (!d) return;
    if (blocked) { d.close(); return; }
    let show = true;
    try { show = kind === "free" ? Date.now() - Number(localStorage.getItem(key)) > HOURS * 36e5 : !sessionStorage.getItem(key); } catch {}
    if (show && !d.open) d.showModal();
  }, [blocked, kind, key]);

  function remember() {
    try { (kind === "free" ? localStorage : sessionStorage).setItem(key, String(Date.now())); } catch {}
  }
  function close() { remember(); box.current?.close(); }
  function apply() {
    start(async () => {
      const r = await preview(code);
      setError(r.error); setList(r.list); setApplied(r.error ? "" : code.trim().toUpperCase());
    });
  }
  const title = kind === "free" ? "Conheça o RITMO Plus"
    : kind === "expired" ? "Seu Plus acabou"
    : days === 1 ? "Seu Plus termina em menos de 24 horas" : `Seu Plus termina em ${days} dias`;

  return (
    <dialog ref={box} onCancel={remember} aria-label={title} className="print:hidden m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-black/65">
      <h2 className="text-xl">{title}</h2>
      <p className="mt-1 text-sm text-slate">{kind === "free" ? "Cronogramas ilimitados, histórico completo, revisões e relatórios." : "Seus dados continuam salvos. Renove quando quiser."} Pagamento avulso, sem cobrança automática.</p>
      {ready && (
        <>
          <div className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => { setCode(e.target.value); setApplied(""); setList(offers); setError(""); }} aria-label="Cupom" placeholder="Tem cupom?" className="input" />
            <button type="button" onClick={apply} disabled={pending || !code.trim()} className="btn btn-ghost">Aplicar</button>
          </div>
          {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
          {applied && <p role="status" className="mt-1 text-sm text-green-dark">Cupom {applied} conferido.</p>}
          <form action={checkout} onSubmit={remember} className="mt-3 space-y-2">
            <input type="hidden" name="coupon" value={applied || code} />
            {list.map((o) => (
              <button key={o.months} name="months" value={o.months} disabled={pending} className={`btn w-full !justify-between ${o.months === 12 ? "" : "btn-ghost"}`}>
                <span>{o.label}</span><span>{o.final < o.full && <s className="mr-2 opacity-70">{money(o.full)}</s>}{money(o.final)}</span>
              </button>
            ))}
          </form>
        </>
      )}
      <div className="mt-4 flex justify-between text-sm">
        <Link href="/app/plano" onClick={close} className="text-blue font-semibold">Ver detalhes do plano</Link>
        <button type="button" onClick={close} className="underline cursor-pointer text-slate">Agora não</button>
      </div>
    </dialog>
  );
}
