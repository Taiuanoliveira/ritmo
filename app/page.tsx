import Link from "next/link";
import { Logo } from "@/components/Logo";
const week = [["Seg", 3, 3], ["Ter", 2, 1.5], ["Qua", 3, 3.5], ["Qui", 2, 2], ["Sex", 3, 1], ["Sáb", 4, 3], ["Dom", 1, 0]] as const;
const steps = [
  ["Monte seu cronograma", "Cadastre o planejamento que você criou ou recebeu do seu cursinho."],
  ["Registre o que estudou", "Anote o tempo que de fato dedicou a cada atividade."],
  ["Compare e ajuste", "Veja a diferença entre o planejado e o realizado."],
];
export default function Home() {
  return (
    <>
      <header className="wrap flex items-center justify-between h-18">
        <Logo />
        <nav className="flex items-center gap-4 text-sm font-medium">
          <a href="#planos" className="hidden sm:block">Planos</a>
          <Link href="/login">Entrar</Link>
          <Link href="/cadastro" className="btn">Criar conta</Link>
        </nav>
      </header>
      <main>
        <section className="wrap grid lg:grid-cols-2 gap-12 items-center py-16">
          <div>
            <h1 className="text-4xl sm:text-5xl leading-[1.1]">O que você planejou e o que você estudou, lado a lado</h1>
            <p className="mt-5 text-lg text-slate">O RITMO organiza sua rotina para o ENEM e vestibulares. Não vende aulas: ajuda você a cumprir o seu plano.</p>
            <Link href="/cadastro" className="btn mt-8">Começar de graça</Link>
          </div>
          <figure className="rounded-2xl bg-ink text-white p-6">
            <figcaption className="flex justify-between text-sm"><b>Exemplo de semana</b><span className="text-white/60">horas por dia</span></figcaption>
            <div className="mt-6 flex justify-between h-48 items-end">
              {week.map(([d, plan, done]) => (
                <div key={d} className="flex flex-col items-center gap-2 text-xs text-white/70">
                  <div className="flex items-end gap-1">
                    <span className="w-3 rounded-t bg-white/20" style={{ height: plan * 40 }} />
                    <span className="w-3 rounded-t bg-green" style={{ height: done * 40 }} />
                  </div>{d}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-white/60">Cinza: planejado. Verde: realizado.</p>
          </figure>
        </section>
        <section className="bg-mist py-16">
          <ol className="wrap grid md:grid-cols-3 gap-8">
            {steps.map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ink pt-4"><h2 className="text-lg">{i + 1}. {t}</h2><p className="mt-2 text-slate">{d}</p></li>
            ))}
          </ol>
        </section>
        <section id="planos" className="wrap py-16">
          <h2 className="text-3xl">Planos</h2>
          <div className="mt-6 grid md:grid-cols-2 gap-4">
            <div className="panel"><h3>Free</h3><p className="text-3xl font-bold mt-2">R$ 0</p><p className="mt-3 text-slate">Um cronograma ativo, agenda semanal, registro de tempo e estatísticas básicas.</p></div>
            <div className="panel border-green"><h3>Plus (em breve)</h3><p className="text-3xl font-bold mt-2">R$ 10<span className="text-sm text-slate"> por mês</span></p><p className="mt-3 text-slate">Cronogramas ilimitados, histórico completo e estatísticas avançadas.</p></div>
          </div>
        </section>
      </main>
    </>
  );
}
