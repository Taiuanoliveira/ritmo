import { Legal } from "@/components/Legal";
export const metadata = { title: "Política de privacidade — RITMO" };
export default function Page() {
  return <Legal title="Política de privacidade" items={[
    ["Dados coletados", "Nome, e-mail, disciplinas, cronogramas, atividades, tempo de estudo, metas e histórico de compras. Dados de cartão são informados ao Mercado Pago e não ficam no RITMO."],
    ["Para que usamos", "Para manter sua conta, mostrar sua rotina e evolução, processar pagamentos e atribuir indicações de parceiros. Não vendemos seus dados."],
    ["Quem processa", "Supabase (banco de dados e login), Vercel (hospedagem) e Mercado Pago (pagamentos), que podem tratar dados fora do Brasil."],
    ["Cookies", "Usamos cookies para manter o login e, se você chegar por um link de parceiro, para lembrar a indicação por até 30 dias."],
    ["Seus direitos", "Pela LGPD, você pode pedir acesso, correção ou exclusão dos dados. A exclusão da conta está em Configurações."],
    ["O que é mantido", "Registros de pagamento podem ser guardados, sem vínculo com a conta excluída, para cumprir obrigações legais."],
  ]} />;
}
