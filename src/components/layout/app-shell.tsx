"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseImport } from "@/lib/store/persistence";
import { dismissWarning, update, useStore } from "@/lib/store/store";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const active = (href: string) => path === href || (href !== "/" && href !== "/syllabus" && path.startsWith(`${href}/`));
  return (
    <nav aria-label="Main" className="space-y-5 pb-8">
      {NAV.map((g) => (
        // Topic groups start folded unless you are inside one.
        <details key={g.group} open={g.group === "Prepare" || g.group === "Career" || g.links.some((l) => active(l.href)) || undefined}>
          <summary className="cursor-pointer px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">{g.group}</summary>
          {g.links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active(href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm",
                active(href) ? "bg-raised text-fg" : "text-muted hover:bg-raised/60 hover:text-fg",
              )}
            >
              <Icon className={cn("size-4 shrink-0", active(href) && "text-primary")} aria-hidden />
              {label}
            </Link>
          ))}
        </details>
      ))}
    </nav>
  );
}

const Brand = () => (
  <Link href="/" className="block px-3">
    <span className="text-lg font-bold tracking-tight">
      SWITCH<span className="text-primary">40</span>
    </span>
    <span className="block text-[11px] text-muted">Prepare smarter. Interview stronger.</span>
  </Link>
);

const APPLIED_KEY = "switch40:profile-applied";

/**
 * Applies the local profile file when it is new or has been edited. Settings
 * changed in the app are kept until the file itself changes.
 */
function useLocalProfile(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    void fetch("/api/profile")
      .then((r) => r.text())
      .then((text) => {
        const result = parseImport(text);
        if (!result.ok || result.kind !== "profile" || localStorage.getItem(APPLIED_KEY) === text) return;
        update((d) => ({ ...d, settings: { ...d.settings, ...result.profile } }));
        localStorage.setItem(APPLIED_KEY, text);
      })
      .catch(() => {});
  }, [ready]);
}

export function AppShell({ children }: { children: ReactNode }) {
  const state = useStore();
  const [open, setOpen] = useState(false);
  useLocalProfile(!!state && !state.readOnly);

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-raised focus:px-3 focus:py-2">
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 space-y-5 overflow-y-auto border-r border-line bg-surface px-2 py-4 lg:block">
        <Brand />
        <Navigation />
      </aside>

      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface px-2 py-2 lg:hidden">
        <Brand />
        <Button size="icon" variant="ghost" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {open && (
        <div className="fixed inset-x-0 top-[57px] bottom-0 z-20 overflow-y-auto bg-surface px-2 py-4 lg:hidden">
          <Navigation onNavigate={() => setOpen(false)} />
        </div>
      )}

      <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {[state?.warning, state?.saveError].filter(Boolean).map((message) => (
            <div key={message} role="alert" className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-warn/50 bg-warn/10 p-3 text-sm">
              <span>{message}</span>
              {message === state?.warning && (
                <Button size="sm" variant="ghost" onClick={dismissWarning}>
                  Dismiss
                </Button>
              )}
            </div>
          ))}
          {state ? <Suspense>{children}</Suspense> : <p className="text-sm text-muted">Loading your data…</p>}
        </div>
      </main>
    </div>
  );
}
