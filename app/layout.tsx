import "@fontsource-variable/inter";
import "./globals.css";
import { themeScript } from "@/lib/theme";
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export const metadata = { title: "RITMO — organize seus estudos", description: "Planeje, registre e acompanhe seus estudos para o ENEM e vestibulares." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
