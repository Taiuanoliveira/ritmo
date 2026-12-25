import { Legal } from "@/components/Legal";
export const metadata = { title: "Termos de uso — RITMO" };
export default function Page() {
  return <Legal title="Termos de uso" items={[
    ["O serviço", "O RITMO é uma ferramenta de organização de estudos. Não é curso, não oferece aulas e não garante aprovação ou desempenho."],
    ["Conta", "Informe dados verdadeiros e mantenha sua senha em sigilo. Menores de 18 anos devem usar o serviço com autorização de um responsável."],
    ["Planos e pagamento", "O plano Free é gratuito e tem limites. O Plus é pago por período, processado pelo Mercado Pago, sem renovação automática. O preço e os descontos aparecem antes do pagamento."],
    ["Arrependimento e reembolso", "Você pode desistir da compra em até 7 dias corridos, com devolução do valor pago, conforme o Código de Defesa do Consumidor. Faça o pedido pela página de contato."],
    ["Uso adequado", "Não é permitido tentar acessar dados de outras pessoas, burlar limites ou prejudicar o funcionamento. Contas que fizerem isso podem ser suspensas."],
    ["Mudanças", "Estes termos podem ser atualizados. Mudanças relevantes serão avisadas no site."],
  ]} />;
}
