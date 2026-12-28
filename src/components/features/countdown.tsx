"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

export const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export function useNow(active = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

export function Countdown({ startedAt, minutes }: { startedAt: number; minutes: number }) {
  const left = Math.round((startedAt + minutes * 60_000 - useNow()) / 1000);
  return (
    <Badge tone={left <= 0 ? "bad" : left < 300 ? "warn" : "info"} className="text-sm tabular-nums">
      {left <= 0 ? "Time is up" : `${clock(left)} left`}
    </Badge>
  );
}
