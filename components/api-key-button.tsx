"use client";

import { KeyRound } from "lucide-react";
import { useApiKey } from "./api-key-provider";

export function ApiKeyButton() {
  const { apiKey, ready, promptForKey, clearApiKey } = useApiKey();

  if (!ready) return null;

  if (!apiKey) {
    return (
      <button
        onClick={promptForKey}
        className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1.5 text-xs text-accent hover:bg-accent/15 transition"
      >
        <KeyRound className="h-3 w-3" />
        Add key
      </button>
    );
  }

  return (
    <div className="hidden sm:inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] pl-2.5 pr-1 py-1 text-[11px] text-ink-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-lime" />
        Key active
      </span>
      <button
        onClick={clearApiKey}
        className="ml-1 rounded px-1.5 py-0.5 text-ink-dim hover:text-ink hover:bg-white/5"
        title="Clear key for this tab"
      >
        clear
      </button>
    </div>
  );
}
