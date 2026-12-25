import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Renova a sessão e bloqueia áreas privadas
export async function middleware(req: NextRequest) {
  // indicação: guarda o primeiro parceiro por 30 dias
  if (req.nextUrl.pathname === "/") {
    const res = NextResponse.next();
    const ref = req.nextUrl.searchParams.get("ref")?.toUpperCase();
    if (ref && /^[A-Z0-9]{3,20}$/.test(ref) && !req.cookies.has("ref")) res.cookies.set("ref", ref, { maxAge: 30 * 86400, httpOnly: true, sameSite: "lax", secure: true });
    return res;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.redirect(new URL("/login", req.url));
  let res = NextResponse.next({ request: req });
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach((c) => req.cookies.set(c.name, c.value));
        res = NextResponse.next({ request: req });
        list.forEach((c) => res.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  const { data: { user } } = await db.auth.getUser();
  return user ? res : NextResponse.redirect(new URL("/login", req.url));
}
export const config = { matcher: ["/", "/app/:path*", "/admin/:path*", "/redefinir"] };
