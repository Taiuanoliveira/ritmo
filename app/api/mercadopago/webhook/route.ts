import { createHmac, timingSafeEqual } from "node:crypto";
import { syncPayment } from "@/lib/mercadopago";

export async function POST(req: Request) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return new Response("sem segredo configurado", { status: 503 });
  const url = new URL(req.url);
  const id = url.searchParams.get("data.id") ?? "";
  const sig = Object.fromEntries((req.headers.get("x-signature") ?? "").split(",").map((x) => x.trim().split("=")));
  const manifest = `id:${id.toLowerCase()};request-id:${req.headers.get("x-request-id")};ts:${sig.ts};`;
  const expected = Buffer.from(createHmac("sha256", secret).update(manifest).digest("hex"));
  const got = Buffer.from(sig.v1 ?? "");
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return new Response("assinatura inválida", { status: 401 });
  if (url.searchParams.get("type") === "payment") {
    try { await syncPayment(id); } catch (e) { console.error(e); return new Response("erro", { status: 500 }); }
  }
  return new Response("ok");
}
