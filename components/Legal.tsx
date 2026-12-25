import Link from "next/link";
import { Logo } from "./Logo";

export const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
export function Footer() {
  return (
    <footer className="wrap flex flex-wrap gap-4 py-8 text-sm text-slate border-t border-line">
      <Link href="/termos">Termos de uso</Link><Link href="/privacidade">Privacidade</Link><Link href="/contato">Contato</Link>
    </footer>
  );
}
export function Legal({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <>
      <header className="wrap py-5"><Logo /></header>
      <main className="wrap !max-w-2xl py-6">
        <h1 className="text-3xl">{title}</h1>
        {items.map(([h, t]) => <section key={h} className="mt-6"><h2 className="text-lg">{h}</h2><p className="mt-1 text-slate">{t}</p></section>)}
      </main>
      <Footer />
    </>
  );
}
