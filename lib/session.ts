import type { NextRequest } from "next/server";

/**
 * Header name the client uses to send the user's daily.dev API key.
 * The key is never stored server-side — it lives only in the user's
 * tab (sessionStorage) and is attached per request.
 */
export const KEY_HEADER = "x-dailydev-key";

const ENV_KEY = process.env.DAILYDEV_API_KEY ?? "";
export const USE_MOCK = process.env.USE_MOCK_DATA === "1";

/** Read the key from an incoming request, falling back to env for local dev. */
export function getKeyFromRequest(req: NextRequest): string {
  return req.headers.get(KEY_HEADER) || ENV_KEY;
}

/** Env-only fallback for callers that aren't in an HTTP request context. */
export function getEnvKey(): string {
  return ENV_KEY;
}
