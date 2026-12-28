import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-lg border border-line bg-bg px-3 text-sm text-fg placeholder:text-muted/70 focus:border-primary disabled:opacity-60";

export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(control, "h-9", className)} {...props} />
);

export const Textarea = ({ className, rows = 3, ...props }: ComponentProps<"textarea">) => (
  <textarea rows={rows} className={cn(control, "py-2 leading-relaxed", className)} {...props} />
);

export const Select = ({
  options,
  className,
  placeholder,
  ...props
}: ComponentProps<"select"> & { options: readonly (string | { value: string; label: string })[]; placeholder?: string }) => (
  <select className={cn(control, "h-9 pr-8", className)} {...props}>
    {placeholder !== undefined && <option value="">{placeholder}</option>}
    {options.map((o) => {
      const { value, label } = typeof o === "string" ? { value: o, label: o } : o;
      return (
        <option key={value} value={value}>
          {label}
        </option>
      );
    })}
  </select>
);

export function Field({ label, className, children }: { label: string; className?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={id} className="block text-xs font-medium text-muted">
        {label}
      </label>
      {children(id)}
    </div>
  );
}
