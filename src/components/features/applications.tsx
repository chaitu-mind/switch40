"use client";

import { useState } from "react";
import { Badge, toneFor } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, PageHeader, Stat } from "@/components/ui/misc";
import { toCsv } from "@/domain/csv";
import { formatDate, today } from "@/domain/dates";
import { APPLICATION_STATUSES, applicationSchema, type Application } from "@/domain/schema";
import { remove, upsert } from "@/lib/store/actions";
import { useData } from "@/lib/store/hooks";
import { download } from "@/lib/utils";
import { RecordForm, Row, useEditor, type FieldDef } from "./record-manager";

const FIELDS: FieldDef[] = [
  { key: "company", label: "Company", required: true },
  { key: "position", label: "Position", required: true },
  { key: "status", label: "Status", type: "select", options: APPLICATION_STATUSES },
  { key: "interviewStage", label: "Interview stage detail" },
  { key: "jobUrl", label: "Job URL", type: "url" },
  { key: "recruiter", label: "Recruiter" },
  { key: "applicationDate", label: "Application date", type: "date" },
  { key: "followUpDate", label: "Follow-up date", type: "date" },
  { key: "currentCtc", label: "Current CTC (LPA)", type: "number" },
  { key: "expectedCtc", label: "Expected CTC (LPA)", type: "number" },
  { key: "offeredCtc", label: "Offered CTC (LPA)", type: "number" },
  { key: "fixed", label: "Fixed (LPA)", type: "number" },
  { key: "variable", label: "Variable (LPA)", type: "number" },
  { key: "equity", label: "Equity per year (LPA)", type: "number" },
  { key: "joiningBonus", label: "Joining bonus (LPA)", type: "number" },
  { key: "jobDescription", label: "Job description", type: "textarea" },
  { key: "feedback", label: "Feedback", type: "textarea" },
  { key: "notes", label: "Notes", type: "textarea" },
];

const CLOSED = ["Rejected", "Withdrawn"];
const PRE = ["Wishlist", "Applied"];

export function Applications() {
  const { applications, settings } = useData();
  const ed = useEditor<Application>();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("updated");
  const now = today();
  const due = applications.filter((a) => a.followUpDate && a.followUpDate <= now && !CLOSED.includes(a.status));
  const applied = applications.filter((a) => a.status !== "Wishlist");
  const responded = applied.filter((a) => !PRE.includes(a.status));

  const shown = applications
    .filter((a) => (!status || a.status === status) && `${a.company} ${a.position}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) =>
      sort === "company" ? a.company.localeCompare(b.company)
      : sort === "ctc" ? (b.offeredCtc || b.expectedCtc) - (a.offeredCtc || a.expectedCtc)
      : sort === "followUp" ? (a.followUpDate || "9999").localeCompare(b.followUpDate || "9999")
      : b.updatedOn.localeCompare(a.updatedOn));

  return (
    <>
      <PageHeader title="Job Applications" description="Track every company from wishlist to offer."
        actions={<>
          <Button disabled={!applications.length} onClick={() => download("switch40-applications.csv", toCsv(applications), "text/csv")}>Export CSV</Button>
          <Button variant="primary" onClick={() => ed.add({ status: "Wishlist", currentCtc: settings.currentCtc, expectedCtc: settings.targetPreferred })}>Add application</Button>
        </>} />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Active" value={applications.filter((a) => !CLOSED.includes(a.status)).length} />
        <Stat label="Response rate" value={applied.length ? `${Math.round((responded.length / applied.length) * 100)}%` : "–"} hint="Moved past Applied, including rejections" />
        <Stat label="Offers" value={applications.filter((a) => a.status === "Offer").length} />
        <Stat label="Follow-ups due" value={due.length} hint={due.map((a) => a.company).slice(0, 3).join(", ")} />
      </div>
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_12rem_12rem]">
        <Input type="search" aria-label="Search applications" placeholder="Search company or position" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Filter by status" placeholder="All statuses" options={APPLICATION_STATUSES} value={status} onChange={(e) => setStatus(e.target.value)} />
        <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} options={[{ value: "updated", label: "Recently updated" }, { value: "company", label: "Company" }, { value: "ctc", label: "CTC" }, { value: "followUp", label: "Follow-up date" }]} />
      </div>
      {!shown.length && <EmptyState title={applications.length ? "No matches" : "No applications yet"} />}
      <ul className="space-y-2">
        {shown.map((a) => (
          <Row key={a.id} onEdit={() => ed.edit(a)} title={`${a.company} · ${a.position}`}
            meta={<>
              <Badge tone={toneFor(a.status)}>{a.status}</Badge>
              {a.expectedCtc > 0 && <span>Expected ₹{a.expectedCtc}L</span>}
              {a.offeredCtc > 0 && <span>Offered ₹{a.offeredCtc}L</span>}
              {a.followUpDate && <Badge tone={due.includes(a) ? "bad" : "neutral"}>Follow up {formatDate(a.followUpDate)}</Badge>}
              {a.jobUrl && <a href={a.jobUrl} target="_blank" rel="noreferrer" className="text-primary underline">Job post</a>}
            </>}>
            {a.notes && <p>{a.notes}</p>}
          </Row>
        ))}
      </ul>
      {ed.editing && (
        <RecordForm title={ed.editing.existing ? "Edit application" : "Add application"} fields={FIELDS} initial={ed.editing.initial} schema={applicationSchema}
          onSave={(a) => upsert("applications", { ...a, updatedOn: today() })} onClose={ed.close}
          onDelete={ed.editing.existing ? () => remove("applications", String(ed.editing!.initial.id)) : undefined} />
      )}
    </>
  );
}
