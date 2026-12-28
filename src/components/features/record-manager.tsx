"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { ConfirmButton, Modal } from "@/components/ui/misc";
import { uid } from "@/domain/ids";
import { describeError } from "@/lib/store/persistence";

export interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select" | "url";
  options?: readonly string[];
  wide?: boolean;
  required?: boolean;
}

type Rec = Record<string, unknown>;
interface Schema<T> {
  parse: (v: unknown) => T;
}

/** Shared add/edit dialog driven by a field list and validated by a zod schema. */
export function RecordForm<T>({ title, fields, initial, schema, onSave, onDelete, onClose }: {
  title: string; fields: FieldDef[]; initial: Rec; schema: Schema<T>;
  onSave: (item: T) => void; onDelete?: () => void; onClose: () => void;
}) {
  const [v, setV] = useState<Rec>(() => ({ id: uid(), ...initial }));
  const [error, setError] = useState("");
  const set = (k: string, value: unknown) => setV((x) => ({ ...x, [k]: value }));
  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            onSave(schema.parse(v));
            onClose();
          } catch (err) {
            setError(describeError(err));
          }
        }}
      >
        {fields.map((f) => (
          <Field key={f.key} label={f.label} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
            {(id) => {
              const value = String(v[f.key] ?? "");
              if (f.type === "textarea") return <Textarea id={id} value={value} onChange={(e) => set(f.key, e.target.value)} />;
              if (f.type === "select") return <Select id={id} value={value} options={f.options!} onChange={(e) => set(f.key, e.target.value)} />;
              return (
                <Input id={id} type={f.type ?? "text"} required={f.required} step="any" min={f.type === "number" ? 0 : undefined} value={value}
                  onChange={(e) => set(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)} />
              );
            }}
          </Field>
        ))}
        {error && <p role="alert" className="text-sm text-bad sm:col-span-2">{error}</p>}
        <div className="flex justify-between gap-2 sm:col-span-2">
          <Button type="submit" variant="primary">Save</Button>
          {onDelete && <ConfirmButton onConfirm={() => { onDelete(); onClose(); }}>Delete</ConfirmButton>}
        </div>
      </form>
    </Modal>
  );
}

export function useEditor<T extends object>() {
  const [editing, setEditing] = useState<{ initial: Rec; existing: boolean } | null>(null);
  return {
    editing,
    add: (initial: Rec) => setEditing({ initial, existing: false }),
    edit: (item: T) => setEditing({ initial: item as Rec, existing: true }),
    close: () => setEditing(null),
  };
}

export const Row = ({ title, meta, children, onEdit }: { title: ReactNode; meta?: ReactNode; children?: ReactNode; onEdit: () => void }) => (
  <li className="rounded-xl border border-line bg-surface p-4">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-sm font-semibold">{title}</div>
        {meta && <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-muted">{meta}</div>}
      </div>
      <Button size="sm" onClick={onEdit}>Edit</Button>
    </div>
    {children && <div className="mt-2 space-y-1 text-xs whitespace-pre-wrap text-muted">{children}</div>}
  </li>
);
