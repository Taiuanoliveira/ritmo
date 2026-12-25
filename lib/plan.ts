export const isPlus = (p?: { plan?: string; plus_until?: string | null } | null) =>
  p?.plan === "plus" || (!!p?.plus_until && Date.parse(p.plus_until) > Date.now());

export type Notice = { kind: "free" | "expiring" | "expired" | "none"; days?: number };
export function notice(p: { plan?: string; plus_until?: string | null } | null | undefined, now = Date.now()): Notice {
  if (!p || p.plan === "plus") return { kind: "none" }; // Plus manual não tem vencimento
  if (!p.plus_until) return { kind: "free" };
  const left = Date.parse(p.plus_until) - now;
  if (left <= 0) return { kind: "expired" };
  const days = Math.ceil(left / 864e5);
  return days <= 3 ? { kind: "expiring", days } : { kind: "none" };
}
