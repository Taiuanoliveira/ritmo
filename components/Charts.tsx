"use client";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

export function Chart({ data, plan }: { data: { name: string; Realizado: number; Planejado?: number }[]; plan?: boolean }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <XAxis dataKey="name" fontSize={12} tickLine={false} />
        <YAxis fontSize={12} width={36} unit="h" />
        <Tooltip formatter={(v) => `${v} h`} />
        <Legend />
        {plan && <Bar dataKey="Planejado" fill="#CBD5E1" radius={4} />}
        <Bar dataKey="Realizado" fill={plan ? "#16A36A" : "#2457D6"} radius={4} />
      </BarChart>
    </ResponsiveContainer>
  );
}
