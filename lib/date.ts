export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(new Date());
export const add = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const monday = (d: string) => add(d, -((new Date(d).getUTCDay() + 6) % 7));
export const br = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;
export const hours = (min: number) => `${Math.floor(min / 60)}h ${min % 60}min`;
export const valid = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
