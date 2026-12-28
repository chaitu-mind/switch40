"use client";

import { useState } from "react";
import { parseImport } from "@/lib/store/persistence";
import { update } from "@/lib/store/store";

/** Loads career details from a local file so they never live in the source code. */
export function ProfileImport() {
  const [error, setError] = useState("");
  return (
    <div>
      <label className="text-xs text-muted">
        Import profile file
        <input
          type="file"
          accept="application/json,.json"
          className="mt-1 block text-xs file:mr-3 file:rounded-lg file:border file:border-line file:bg-raised file:px-3 file:py-1.5 file:text-fg"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            const result = parseImport(await file.text());
            if (!result.ok) return setError(result.error);
            if (result.kind !== "profile") return setError("That is a full backup. Restore it from Settings.");
            setError("");
            update((d) => ({ ...d, settings: { ...d.settings, ...result.profile } }));
          }}
        />
      </label>
      {error && <p role="alert" className="mt-1 text-xs text-bad">{error}</p>}
    </div>
  );
}
