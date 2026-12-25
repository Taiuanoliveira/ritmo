export const isPlus = (p?: { plan?: string; plus_until?: string | null } | null) =>
  p?.plan === "plus" || (!!p?.plus_until && Date.parse(p.plus_until) > Date.now());
