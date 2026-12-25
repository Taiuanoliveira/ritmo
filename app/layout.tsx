import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = { title: "RITMO — organize seus estudos", description: "Planeje, registre e acompanhe seus estudos para o ENEM e vestibulares." };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
