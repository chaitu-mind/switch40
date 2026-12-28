"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const AXIS = { stroke: "var(--color-muted)", fontSize: 11, tickLine: false, axisLine: false } as const;
const TOOLTIP = {
  contentStyle: { background: "var(--color-raised)", border: "1px solid var(--color-line)", borderRadius: 8, fontSize: 12 },
  itemStyle: { color: "var(--color-fg)" },
  labelStyle: { color: "var(--color-muted)" },
  cursor: { fill: "rgb(255 255 255 / 0.04)", stroke: "var(--color-line)" },
} as const;

interface Props {
  data: { label: string; value: number }[];
  name: string;
  kind?: "bar" | "line";
  max?: number;
}

/** Single-series chart with a screen-reader table equivalent. */
export function SeriesChart({ data, name, kind = "bar", max }: Props) {
  const axes = (
    <>
      <CartesianGrid stroke="var(--color-line)" vertical={false} />
      <XAxis dataKey="label" {...AXIS} />
      <YAxis width={28} allowDecimals={false} domain={[0, max ?? "auto"]} {...AXIS} />
      <Tooltip {...TOOLTIP} />
    </>
  );
  return (
    <figure>
      <div className="h-44" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          {kind === "bar" ? (
            <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              {axes}
              <Bar dataKey="value" name={name} fill="var(--color-primary)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
            </BarChart>
          ) : (
            <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {axes}
              <Line dataKey="value" name={name} stroke="var(--color-primary)" strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{name}</caption>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <th scope="row">{d.label}</th>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
