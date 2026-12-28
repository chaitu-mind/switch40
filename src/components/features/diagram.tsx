"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { uid } from "@/domain/ids";
import type { Diagram } from "@/domain/schema";

const KINDS = ["Service", "Client", "Database", "Cache", "Queue", "Load balancer", "External"];
const W = 130, H = 46;

/** Boxes and arrows. Drag, or focus a box and use the arrow keys. */
export function DiagramEditor({ value, onChange }: { value: Diagram; onChange: (d: Diagram) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState(KINDS[0]);
  const [edge, setEdge] = useState({ from: "", to: "", label: "" });
  const [selected, setSelected] = useState("");
  const byId = new Map(value.nodes.map((n) => [n.id, n]));

  const point = (e: React.PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
  const move = (id: string, x: number, y: number) =>
    onChange({ ...value, nodes: value.nodes.map((n) => n.id === id ? { ...n, x: Math.max(0, Math.min(900 - W, x)), y: Math.max(0, Math.min(460 - H, y)) } : n) });
  const removeNode = (id: string) =>
    onChange({ nodes: value.nodes.filter((n) => n.id !== id), edges: value.edges.filter((e) => e.from !== id && e.to !== id) });
  const options = value.nodes.map((n) => ({ value: n.id, label: n.label }));

  return (
    <div className="space-y-2">
      <form className="flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!label.trim()) return;
        const i = value.nodes.length;
        onChange({ ...value, nodes: [...value.nodes, { id: uid(), label: label.trim(), kind, x: 20 + (i % 5) * 175, y: 20 + Math.floor(i / 5) * 90 }] });
        setLabel("");
      }}>
        <Input aria-label="Component name" placeholder="Component name" className="w-48" value={label} onChange={(e) => setLabel(e.target.value)} />
        <Select aria-label="Component type" className="w-40" options={KINDS} value={kind} onChange={(e) => setKind(e.target.value)} />
        <Button type="submit">Add component</Button>
      </form>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!edge.from || !edge.to || edge.from === edge.to) return;
        onChange({ ...value, edges: [...value.edges, { id: uid(), ...edge }] });
        setEdge({ from: "", to: "", label: "" });
      }}>
        <Select aria-label="From" className="w-40" placeholder="From" options={options} value={edge.from} onChange={(e) => setEdge({ ...edge, from: e.target.value })} />
        <Select aria-label="To" className="w-40" placeholder="To" options={options} value={edge.to} onChange={(e) => setEdge({ ...edge, to: e.target.value })} />
        <Input aria-label="Connection label" placeholder="Label" className="w-36" value={edge.label} onChange={(e) => setEdge({ ...edge, label: e.target.value })} />
        <Button type="submit">Connect</Button>
      </form>
      <div className="overflow-x-auto rounded-lg border border-line bg-bg">
        <svg ref={svg} viewBox="0 0 900 460" className="min-w-[640px] touch-none" role="group" aria-label="Architecture diagram"
          onPointerMove={(e) => { if (drag.current) { const p = point(e); move(drag.current.id, p.x - drag.current.dx, p.y - drag.current.dy); } }}
          onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}>
          <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--color-muted)" /></marker></defs>
          {value.edges.map((e) => {
            const a = byId.get(e.from), b = byId.get(e.to);
            if (!a || !b) return null;
            const ax = a.x + W / 2, ay = a.y + H / 2, bx = b.x + W / 2, by = b.y + H / 2;
            // Stop the arrow at the target box edge.
            const t = 1 - Math.min(W / 2 / Math.abs(bx - ax || 1), H / 2 / Math.abs(by - ay || 1));
            return (
              <g key={e.id}>
                <line x1={ax} y1={ay} x2={ax + (bx - ax) * t} y2={ay + (by - ay) * t} stroke="var(--color-muted)" markerEnd="url(#arrow)" />
                {e.label && <text x={(ax + bx) / 2} y={(ay + by) / 2 - 4} textAnchor="middle" fontSize="11" fill="var(--color-muted)">{e.label}</text>}
              </g>
            );
          })}
          {value.nodes.map((n) => (
            <g key={n.id} tabIndex={0} role="button" aria-label={`${n.label}, ${n.kind}`} transform={`translate(${n.x} ${n.y})`} className="cursor-move"
              onFocus={() => setSelected(n.id)}
              onPointerDown={(e) => { const p = point(e); drag.current = { id: n.id, dx: p.x - n.x, dy: p.y - n.y }; setSelected(n.id); }}
              onKeyDown={(e) => {
                const step: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
                if (step[e.key]) { e.preventDefault(); move(n.id, n.x + step[e.key][0], n.y + step[e.key][1]); }
                if (e.key === "Delete" || e.key === "Backspace") removeNode(n.id);
              }}>
              <rect width={W} height={H} rx="8" fill="var(--color-raised)" stroke={selected === n.id ? "var(--color-primary)" : "var(--color-line)"} />
              <text x={W / 2} y="20" textAnchor="middle" fontSize="12" fill="var(--color-fg)">{n.label.slice(0, 18)}</text>
              <text x={W / 2} y="36" textAnchor="middle" fontSize="10" fill="var(--color-muted)">{n.kind}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="flex gap-2">
        {byId.has(selected) && <Button size="sm" variant="danger" onClick={() => removeNode(selected)}>Remove “{byId.get(selected)!.label}”</Button>}
        {value.edges.length > 0 && <Button size="sm" variant="ghost" onClick={() => onChange({ ...value, edges: value.edges.slice(0, -1) })}>Undo last connection</Button>}
      </div>
    </div>
  );
}
