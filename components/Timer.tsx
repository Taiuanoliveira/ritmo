"use client";
import { useEffect, useState } from "react";

// Guarda o início no navegador para sobreviver a recarregamentos
export function Timer({ id }: { id: string }) {
  const key = `ritmo-timer-${id}`;
  const [start, setStart] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => { try { setStart(Number(localStorage.getItem(key)) || 0); setNow(Date.now()); } catch {} }, [key]);
  useEffect(() => {
    if (!start) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [start]);
  const sec = start ? Math.max(0, Math.floor((now - start) / 1000)) : 0;
  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const form = e.currentTarget.form!;
    try {
      if (!start) { const t = Date.now(); localStorage.setItem(key, String(t)); setNow(t); setStart(t); return; }
      localStorage.removeItem(key);
    } catch {}
    if (!start) { setNow(Date.now()); setStart(Date.now()); return; }
    const input = form.elements.namedItem("done") as HTMLInputElement;
    input.value = String(Math.min(1440, Number(input.value) + Math.round((Date.now() - start) / 60000)));
    setStart(0);
    form.requestSubmit();
  }
  return <button type="button" onClick={toggle} className="btn btn-ghost">{start ? `Parar e salvar (${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")})` : "Iniciar cronômetro"}</button>;
}
