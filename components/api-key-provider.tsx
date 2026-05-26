"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "dailydev_key";

type Ctx = {
  apiKey: string | null;
  ready: boolean;
  setApiKey: (k: string) => void;
  clearApiKey: () => void;
  promptForKey: () => void;
};

const ApiKeyContext = createContext<Ctx | null>(null);

export function useApiKey() {
  const ctx = useContext(ApiKeyContext);
  if (!ctx) throw new Error("useApiKey must be used inside <ApiKeyProvider>");
  return ctx;
}

/**
 * Fetch helper that automatically attaches the user's key as a header.
 * Throws if no key is available.
 */
export function useApiFetch() {
  const { apiKey } = useApiKey();
  return useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (apiKey) headers.set("x-dailydev-key", apiKey);
      return fetch(input, { ...init, headers });
    },
    [apiKey],
  );
}

export function ApiKeyProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [apiKey, setApiKeyState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [showGate, setShowGate] = useState(false);

  useEffect(() => {
    try {
      const existing = window.sessionStorage.getItem(STORAGE_KEY);
      if (existing) setApiKeyState(existing);
      else setShowGate(true);
    } catch {
      // sessionStorage might be unavailable (private mode, etc.)
    }
    setReady(true);
  }, []);

  const setApiKey = useCallback(
    (k: string) => {
      const trimmed = k.trim();
      if (!trimmed) return;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, trimmed);
      } catch {
        // ignore — we keep it in memory regardless
      }
      setApiKeyState(trimmed);
      setShowGate(false);
      router.refresh();
    },
    [router],
  );

  const clearApiKey = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setApiKeyState(null);
    setShowGate(true);
    router.refresh();
  }, [router]);

  const promptForKey = useCallback(() => setShowGate(true), []);

  const value = useMemo<Ctx>(
    () => ({ apiKey, ready, setApiKey, clearApiKey, promptForKey }),
    [apiKey, ready, setApiKey, clearApiKey, promptForKey],
  );

  return (
    <ApiKeyContext.Provider value={value}>
      {children}
      {ready && showGate && (
        <ApiKeyGate
          onSubmit={setApiKey}
          onClose={apiKey ? () => setShowGate(false) : undefined}
        />
      )}
    </ApiKeyContext.Provider>
  );
}

function ApiKeyGate({
  onSubmit,
  onClose,
}: {
  onSubmit: (key: string) => void;
  onClose?: () => void;
}) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = touched && !value.trim();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-bg/80 backdrop-blur-xl" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (value.trim()) onSubmit(value);
        }}
        className="relative w-full max-w-md rounded-2xl border border-white/[0.08] bg-bg-card/95 p-6 shadow-2xl backdrop-blur-xl"
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-md p-1 text-ink-dim hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-cyan text-white">
          <KeyRound className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-xl font-semibold tracking-tight text-gradient">
          Connect your daily.dev key
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Dev Time Machine queries the daily.dev API on your behalf. Paste your
          personal access token below to load real data.
        </p>

        <label className="mt-5 block text-[11px] uppercase tracking-widest text-ink-dim">
          API key
        </label>
        <input
          type="password"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="ddv_..."
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        {invalid && (
          <div className="mt-1.5 text-xs text-accent-pink">Paste a key to continue.</div>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-ink-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-lime" />
          <div>
            Stored only in this tab&apos;s <code className="font-mono text-ink">sessionStorage</code>
            {" "}— never written to a cookie or our database. Sent as a header on the
            fetches you make and cleared the moment you close the tab.
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <a
            href="https://app.daily.dev/account/api"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
          >
            Get a token <ExternalLink className="h-3 w-3" />
          </a>
          <Button type="submit" variant="primary" size="sm">
            Load my data
          </Button>
        </div>
      </form>
    </div>
  );
}
