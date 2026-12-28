"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Bullets, EmptyState, PageHeader } from "@/components/ui/misc";
import { toCsv } from "@/domain/csv";
import { summariseOffer, TAX_ASSUMPTIONS } from "@/domain/offers";
import { offerSchema, WORK_MODES, type Offer } from "@/domain/schema";
import { remove, upsert } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { download } from "@/lib/utils";
import { RecordForm, useEditor, type FieldDef } from "./record-manager";

const FIELDS: FieldDef[] = [
  { key: "company", label: "Company", required: true },
  { key: "role", label: "Role" },
  { key: "location", label: "Location" },
  { key: "workMode", label: "Work mode", type: "select", options: WORK_MODES },
  { key: "fixed", label: "Fixed salary (LPA)", type: "number" },
  { key: "variable", label: "Variable pay (LPA)", type: "number" },
  { key: "variablePayoutPct", label: "Expected variable payout %", type: "number" },
  { key: "equity", label: "Equity per year (LPA)", type: "number" },
  { key: "joiningBonus", label: "Joining bonus (LPA)", type: "number" },
  { key: "basicPct", label: "Basic as % of fixed", type: "number" },
  { key: "growth", label: "Growth opportunity (1-5)", type: "number" },
  { key: "growthNotes", label: "Growth notes", type: "textarea" },
];

const lpa = (n: number) => `₹${n.toFixed(2)}L`;
const rupees = (lakhs: number) => `₹${Math.round(lakhs * 100_000).toLocaleString("en-IN")}`;

export function Offers() {
  const { offers, settings } = useData();
  const ed = useEditor<Offer>();
  const rows = offers.map((o) => ({ o, s: summariseOffer(o, settings.currentCtc) }));
  const metrics: [string, (r: (typeof rows)[number]) => string][] = [
    ["Role", (r) => r.o.role || "–"],
    ["Location", (r) => r.o.location || "–"],
    ["Work mode", (r) => r.o.workMode],
    ["Fixed", (r) => lpa(r.o.fixed)],
    ["Variable (quoted)", (r) => lpa(r.o.variable)],
    ["Equity per year", (r) => lpa(r.o.equity)],
    ["Joining bonus", (r) => lpa(r.o.joiningBonus)],
    ["Headline CTC", (r) => lpa(r.s.headlineCtc)],
    ["Expected annual", (r) => lpa(r.s.annual)],
    ["First year", (r) => lpa(r.s.firstYear)],
    ["Change vs current", (r) => (r.s.hikePct === null ? "Set current CTC" : `${r.s.hikePct >= 0 ? "+" : ""}${r.s.hikePct.toFixed(1)}%`)],
    ["Monthly gross (fixed)", (r) => rupees(r.s.monthlyGross)],
    ["Estimated monthly take-home*", (r) => rupees(r.s.monthlyTakeHome)],
    ["Growth", (r) => `${r.o.growth}/5${r.o.growthNotes ? ` · ${r.o.growthNotes}` : ""}`],
  ];
  return (
    <>
      <PageHeader title="Offer Comparison" description="Compare offers side by side on the same assumptions."
        actions={<>
          <Button disabled={!offers.length} onClick={() => download("switch40-offers.csv", toCsv(offers), "text/csv")}>Export CSV</Button>
          <Button variant="primary" onClick={() => ed.add({ workMode: "Hybrid", variablePayoutPct: 100, basicPct: 40, growth: 3 })}>Add offer</Button>
        </>} />
      {!offers.length ? <EmptyState title="No offers yet">Add one to see annual, first-year and estimated take-home figures.</EmptyState> : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-line">
              <th className="py-2 pr-4 text-xs text-muted">Current ₹{settings.currentCtc || "–"}L</th>
              {rows.map(({ o }) => (
                <th key={o.id} className="min-w-36 pr-4">{o.company} <Button size="sm" variant="ghost" onClick={() => ed.edit(o)}>Edit</Button></th>
              ))}
            </tr></thead>
            <tbody>{metrics.map(([label, get]) => (
              <tr key={label} className="border-b border-line/60">
                <th scope="row" className="py-2 pr-4 text-xs font-medium text-muted">{label}</th>
                {rows.map((r) => <td key={r.o.id} className="pr-4 tabular-nums">{get(r)}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </Card>
      )}
      <Card className="mt-4">
        <h2 className="mb-2 text-sm font-semibold">*Take-home is an estimate, not a payroll figure</h2>
        <Bullets items={TAX_ASSUMPTIONS} />
      </Card>
      {ed.editing && (
        <RecordForm title={ed.editing.existing ? "Edit offer" : "Add offer"} fields={FIELDS} initial={ed.editing.initial} schema={offerSchema}
          onSave={(o) => upsert("offers", o)} onClose={ed.close}
          onDelete={ed.editing.existing ? () => remove("offers", String(ed.editing!.initial.id)) : undefined} />
      )}
    </>
  );
}
