import { Legal, email } from "@/components/Legal";
export const metadata = { title: "Contato — RITMO" };
export default function Page() {
  return <Legal title="Contato e suporte" items={[["Fale com a gente", email ? `Escreva para ${email} sobre dúvidas, problemas, reembolso ou privacidade.` : "O e-mail de suporte ainda está sendo configurado."]]} />;
}
