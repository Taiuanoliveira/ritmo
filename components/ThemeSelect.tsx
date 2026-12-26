"use client";
import { useEffect, useState } from "react";

export function ThemeSelect() {
  const [value, setValue] = useState("auto");
  useEffect(() => { try { setValue(localStorage.getItem("ritmo-theme") || "auto"); } catch {} }, []);
  function change(v: string) {
    setValue(v);
    try { localStorage.setItem("ritmo-theme", v); } catch { document.documentElement.dataset.theme = v === "dark" ? "dark" : "light"; return; }
    window.dispatchEvent(new Event("ritmo-theme"));
  }
  return (
    <label className="block px-3 text-xs text-white/60">Tema
      <select value={value} onChange={(e) => change(e.target.value)} className="mt-1 w-full h-10 rounded-lg border border-white/20 bg-[#101820] px-2 text-sm text-white">
        <option value="light">Claro</option><option value="dark">Escuro</option><option value="auto">Automático</option>
      </select>
    </label>
  );
}
