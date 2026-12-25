import Link from "next/link";
export function Logo({ light = false }) {
  return (
    <Link href="/" className={`flex items-center gap-2 text-lg font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <span aria-hidden className="flex items-end gap-[3px] h-5">
        {[10, 20, 14].map((h) => <i key={h} style={{ height: h }} className="w-1 rounded-full bg-green" />)}
      </span>
      RITMO
    </Link>
  );
}
