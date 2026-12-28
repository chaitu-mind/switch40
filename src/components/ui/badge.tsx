import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  neutral: "border-line text-muted",
  info: "border-primary/40 text-primary",
  good: "border-good/40 text-good",
  warn: "border-warn/40 text-warn",
  bad: "border-bad/40 text-bad",
};

export type Tone = keyof typeof TONES;

export const Badge = ({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: Tone }) => (
  <span
    className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap", TONES[tone], className)}
    {...props}
  />
);

export const toneFor = (value: string): Tone =>
  ["Interview Ready", "Solved Independently", "Easy", "Offer"].includes(value) ? "good"
  : ["In Progress", "Attempted", "Solved With Hints", "Medium", "P1"].includes(value) ? "warn"
  : ["Needs Revision", "Hard", "Rejected", "P0"].includes(value) ? "bad"
  : "neutral";
