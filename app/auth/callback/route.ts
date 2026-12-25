import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const code = q.get("code");
  const next = q.get("next") === "/redefinir" ? "/redefinir" : "/app";
  const ok = code && !(await (await supabase()).auth.exchangeCodeForSession(code)).error;
  redirect(ok ? next : "/login");
}
