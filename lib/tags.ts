import { cached } from "./cache";
import { getEnvKey, USE_MOCK } from "./session";

const API_URL = process.env.DAILYDEV_API_URL ?? "https://api.daily.dev/graphql";

const TAGS_TTL = 60 * 60 * 1000; // 1 hour — tag list is slow-moving

// daily.dev exposes a `popularTags` query in its public schema.
const POPULAR_TAGS_QUERY = /* GraphQL */ `
  query PopularTags {
    popularTags {
      name
    }
  }
`;

export type Tag = {
  /** raw daily.dev tag slug, lowercased and dash-separated */
  value: string;
  /** pretty-printed label for UI */
  label: string;
  /** loose popularity hint (1 = top, higher = lower priority) */
  rank: number;
  /** category for grouping */
  category: "languages" | "frameworks" | "ai" | "platforms" | "concepts" | "tools";
};

// Curated baseline list — used as the demo source AND as a fallback.
// Picked to map well to interesting Dev Time Machine stories.
const CURATED: Tag[] = [
  // AI / agents
  { value: "ai", label: "AI", rank: 1, category: "ai" },
  { value: "ai-agents", label: "AI agents", rank: 1, category: "ai" },
  { value: "llm", label: "LLMs", rank: 1, category: "ai" },
  { value: "openai", label: "OpenAI", rank: 2, category: "ai" },
  { value: "claude", label: "Claude", rank: 2, category: "ai" },
  { value: "copilot", label: "GitHub Copilot", rank: 2, category: "ai" },
  { value: "mcp", label: "MCP", rank: 1, category: "ai" },
  { value: "vibe-coding", label: "vibe coding", rank: 1, category: "ai" },
  { value: "rag", label: "RAG", rank: 3, category: "ai" },
  { value: "embeddings", label: "Embeddings", rank: 3, category: "ai" },

  // Frameworks
  { value: "react", label: "React", rank: 1, category: "frameworks" },
  { value: "nextjs", label: "Next.js", rank: 1, category: "frameworks" },
  { value: "vue", label: "Vue", rank: 2, category: "frameworks" },
  { value: "svelte", label: "Svelte", rank: 2, category: "frameworks" },
  { value: "angular", label: "Angular", rank: 2, category: "frameworks" },
  { value: "remix", label: "Remix", rank: 2, category: "frameworks" },
  { value: "astro", label: "Astro", rank: 2, category: "frameworks" },
  { value: "solid", label: "SolidJS", rank: 3, category: "frameworks" },
  { value: "qwik", label: "Qwik", rank: 3, category: "frameworks" },
  { value: "nuxt", label: "Nuxt", rank: 3, category: "frameworks" },

  // Languages
  { value: "typescript", label: "TypeScript", rank: 1, category: "languages" },
  { value: "javascript", label: "JavaScript", rank: 1, category: "languages" },
  { value: "rust", label: "Rust", rank: 1, category: "languages" },
  { value: "go", label: "Go", rank: 1, category: "languages" },
  { value: "python", label: "Python", rank: 1, category: "languages" },
  { value: "zig", label: "Zig", rank: 3, category: "languages" },
  { value: "kotlin", label: "Kotlin", rank: 2, category: "languages" },
  { value: "swift", label: "Swift", rank: 2, category: "languages" },

  // Platforms / runtimes
  { value: "kubernetes", label: "Kubernetes", rank: 1, category: "platforms" },
  { value: "docker", label: "Docker", rank: 2, category: "platforms" },
  { value: "bun", label: "Bun", rank: 1, category: "platforms" },
  { value: "deno", label: "Deno", rank: 2, category: "platforms" },
  { value: "nodejs", label: "Node.js", rank: 1, category: "platforms" },
  { value: "vercel", label: "Vercel", rank: 2, category: "platforms" },
  { value: "cloudflare", label: "Cloudflare", rank: 2, category: "platforms" },
  { value: "aws", label: "AWS", rank: 1, category: "platforms" },

  // Tools / concepts
  { value: "graphql", label: "GraphQL", rank: 2, category: "tools" },
  { value: "trpc", label: "tRPC", rank: 3, category: "tools" },
  { value: "tailwindcss", label: "Tailwind CSS", rank: 1, category: "tools" },
  { value: "vite", label: "Vite", rank: 2, category: "tools" },
  { value: "turbopack", label: "Turbopack", rank: 3, category: "tools" },
  { value: "jquery", label: "jQuery", rank: 4, category: "tools" },
  { value: "wasm", label: "WebAssembly", rank: 3, category: "concepts" },
  { value: "serverless", label: "Serverless", rank: 2, category: "concepts" },
  { value: "webdev", label: "Web Dev", rank: 1, category: "concepts" },
  { value: "devops", label: "DevOps", rank: 2, category: "concepts" },
];

const CURATED_BY_VALUE = new Map(CURATED.map((t) => [t.value, t]));

function prettify(value: string): string {
  const known = CURATED_BY_VALUE.get(value);
  if (known) return known.label;
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function guessCategory(value: string): Tag["category"] {
  if (/(^ai|llm|gpt|agent|claude|openai|mcp|rag|embed|prompt|vibe)/.test(value)) return "ai";
  if (/(react|vue|svelte|angular|nextjs|remix|astro|solid|qwik|nuxt|hono|express|fastapi|django|rails)/.test(value)) return "frameworks";
  if (/(typescript|javascript|rust|^go$|python|ruby|swift|kotlin|zig|java|csharp|c\+\+)/.test(value)) return "languages";
  if (/(kubernetes|docker|aws|azure|gcp|vercel|cloudflare|deno|bun|node|edge|serverless)/.test(value)) return "platforms";
  return "tools";
}

type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };

async function gql<T>(query: string, apiKey: string): Promise<T> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({ query }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`daily.dev API ${res.status}`);
  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  if (!json.data) throw new Error("Empty response");
  return json.data;
}

/**
 * Returns the top tags allowed as Dev Time Machine inputs.
 * Tries daily.dev's `popularTags` query, then merges with the curated baseline.
 * Falls back to the curated list when offline, in mock mode, or without a key.
 */
export async function getTopTags(apiKey?: string): Promise<Tag[]> {
  const key = apiKey ?? getEnvKey();
  if (USE_MOCK || !key) return [...CURATED].sort(rankCompare);

  return cached("tags:popular", TAGS_TTL, async () => {
    try {
      const data = await gql<{ popularTags: { name: string }[] }>(POPULAR_TAGS_QUERY, key);
      const liveTags = data.popularTags.map((t, i) => {
        const known = CURATED_BY_VALUE.get(t.name);
        return known ?? {
          value: t.name,
          label: prettify(t.name),
          rank: 2 + Math.floor(i / 20),
          category: guessCategory(t.name),
        };
      });
      // Merge curated tags so featured topics never disappear.
      const seen = new Set(liveTags.map((t) => t.value));
      for (const c of CURATED) if (!seen.has(c.value)) liveTags.push(c);
      return liveTags.sort(rankCompare).slice(0, 80);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`[daily.dev] popularTags failed; using curated baseline:`, (err as Error).message);
      return [...CURATED].sort(rankCompare);
    }
  });
}

function rankCompare(a: Tag, b: Tag) {
  return a.rank - b.rank || a.label.localeCompare(b.label);
}

/** Resolve user input (slug or label, any case) to a known tag. */
export function resolveTag(input: string, tags: Tag[]): Tag | null {
  const norm = input.trim().toLowerCase().replace(/\s+/g, "-");
  return (
    tags.find((t) => t.value === norm) ??
    tags.find((t) => t.label.toLowerCase() === input.trim().toLowerCase()) ??
    null
  );
}

export { CURATED as CURATED_TAGS };
