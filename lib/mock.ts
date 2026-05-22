import type { Article } from "@/types";

// Deterministic pseudo-random for stable mock data.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Profile = {
  // Months since Jan 2018 → expected article count.
  curve: (monthIdx: number) => number;
  positive: string[];
  negative: string[];
  related: string[];
  authors: string[];
  domains: string[];
  milestones: { month: string; title: string }[];
};

const PROFILES: Record<string, Profile> = {
  ai: {
    curve: (m) => {
      // Slow build, GPT-3 bump at 2020-06 (idx 29), GPT-4 explosion 2023-03 (idx 62), agents 2024 (idx 72+)
      const base = 4 + m * 0.18;
      const gpt3 = m >= 29 ? 6 * Math.exp(-((m - 29) ** 2) / 80) : 0;
      const gpt4 = m >= 62 ? 38 * Math.exp(-((m - 62) ** 2) / 70) : 0;
      const agents = m >= 72 ? 28 * (1 - Math.exp(-(m - 72) / 8)) : 0;
      return Math.max(0, Math.round(base + gpt3 + gpt4 + agents + Math.sin(m / 2) * 1.5));
    },
    positive: ["breakthrough", "amazing", "powerful", "impressive", "revolutionary", "love", "production-ready"],
    negative: ["hallucination", "expensive", "broken", "overhyped", "scary", "biased"],
    related: ["openai", "gpt", "llm", "anthropic", "claude", "agents", "rag", "embeddings", "fine-tuning", "copilot"],
    authors: ["Sam Altman", "Andrej Karpathy", "Simon Willison", "Logan Kilpatrick"],
    domains: ["openai.com", "anthropic.com", "huggingface.co", "github.blog", "stratechery.com"],
    milestones: [
      { month: "2020-06", title: "GPT-3 paper drops" },
      { month: "2022-11", title: "ChatGPT public launch" },
      { month: "2023-03", title: "GPT-4 release" },
      { month: "2024-04", title: "Coding agents go mainstream" },
    ],
  },
  react: {
    curve: (m) => {
      const base = 18 + Math.sin(m / 4) * 3;
      const hooks = m >= 11 ? 14 * Math.exp(-((m - 11) ** 2) / 40) : 0; // 2018-12 hooks
      const rsc = m >= 56 ? 22 * Math.exp(-((m - 56) ** 2) / 60) : 0; // 2022-09 RSC
      const drift = m >= 70 ? -3 : 0; // gentle plateau
      return Math.max(2, Math.round(base + hooks + rsc + drift));
    },
    positive: ["elegant", "productive", "stable", "ergonomic", "love", "ecosystem"],
    negative: ["bloat", "complex", "abandoned", "footgun", "regression", "confusing"],
    related: ["nextjs", "remix", "hooks", "suspense", "server-components", "redux", "tanstack", "vite", "jsx"],
    authors: ["Dan Abramov", "Andrew Clark", "Sebastian Markbåge", "Lee Robinson"],
    domains: ["react.dev", "vercel.com", "remix.run", "overreacted.io"],
    milestones: [
      { month: "2018-12", title: "Hooks released" },
      { month: "2020-10", title: "Concurrent Mode preview" },
      { month: "2022-09", title: "React Server Components launch" },
      { month: "2024-04", title: "React 19 announced" },
    ],
  },
  rust: {
    curve: (m) => {
      const base = 6 + m * 0.12;
      const surge2023 = m >= 60 ? 12 * Math.exp(-((m - 60) ** 2) / 90) : 0;
      return Math.max(0, Math.round(base + surge2023 + Math.cos(m / 3) * 2));
    },
    positive: ["memory-safe", "fast", "fearless", "love", "elegant", "robust"],
    negative: ["steep", "slow-compile", "borrow-checker", "complex", "rewrite-it-in-rust"],
    related: ["cargo", "tokio", "axum", "wasm", "borrow-checker", "linux-kernel", "systems"],
    authors: ["Steve Klabnik", "Niko Matsakis", "Carol Nichols"],
    domains: ["rust-lang.org", "fasterthanli.me", "without.boats"],
    milestones: [
      { month: "2021-02", title: "Rust Foundation founded" },
      { month: "2022-10", title: "Rust in Linux kernel merged" },
      { month: "2023-06", title: "Memory safety becomes mainstream concern" },
    ],
  },
  go: {
    curve: (m) => {
      const base = 11 + Math.sin(m / 5) * 2;
      const generics = m >= 51 ? 8 * Math.exp(-((m - 51) ** 2) / 60) : 0; // 2022-03
      return Math.max(0, Math.round(base + generics));
    },
    positive: ["simple", "fast", "reliable", "boring", "love", "concurrent"],
    negative: ["verbose", "nil-panic", "missing-generics", "boring"],
    related: ["goroutines", "kubernetes", "docker", "generics", "fiber", "gin"],
    authors: ["Rob Pike", "Russ Cox"],
    domains: ["go.dev", "golang.org"],
    milestones: [
      { month: "2022-03", title: "Generics ship in Go 1.18" },
      { month: "2023-08", title: "Profile-guided optimization stabilized" },
    ],
  },
  kubernetes: {
    curve: (m) => {
      const base = 16 + Math.sin(m / 6) * 2;
      const peak = m >= 30 && m <= 60 ? 8 * Math.exp(-((m - 45) ** 2) / 120) : 0;
      const decline = m >= 70 ? -4 : 0;
      return Math.max(2, Math.round(base + peak + decline));
    },
    positive: ["scalable", "powerful", "industry-standard", "battle-tested"],
    negative: ["complex", "overkill", "yaml-hell", "operational-burden"],
    related: ["docker", "helm", "istio", "cncf", "containers", "service-mesh"],
    authors: ["Kelsey Hightower", "Brendan Burns", "Tim Hockin"],
    domains: ["kubernetes.io", "cncf.io"],
    milestones: [
      { month: "2018-03", title: "Graduation from CNCF" },
      { month: "2020-12", title: "Dockershim deprecation announced" },
      { month: "2023-05", title: "Backlash & 'just use a VM' renaissance" },
    ],
  },
  typescript: {
    curve: (m) => {
      const base = 8 + m * 0.22;
      const bump = m >= 48 ? 6 * Math.exp(-((m - 48) ** 2) / 80) : 0;
      return Math.max(2, Math.round(base + bump));
    },
    positive: ["type-safe", "productive", "love", "essential", "smooth"],
    negative: ["any-everywhere", "compile-slow", "verbose", "tsconfig-hell"],
    related: ["tsc", "deno", "bun", "zod", "tRPC", "vite", "esbuild"],
    authors: ["Anders Hejlsberg", "Daniel Rosenwasser", "Ryan Cavanaugh"],
    domains: ["typescriptlang.org", "github.com"],
    milestones: [
      { month: "2019-07", title: "TypeScript becomes default in major frameworks" },
      { month: "2022-10", title: "Satisfies operator lands" },
      { month: "2024-03", title: "Native TS in Node debate intensifies" },
    ],
  },
  nextjs: {
    curve: (m) => {
      const base = 6 + m * 0.28;
      const app = m >= 56 ? 18 * Math.exp(-((m - 56) ** 2) / 80) : 0;
      return Math.max(1, Math.round(base + app + Math.sin(m / 2)));
    },
    positive: ["productive", "love", "fast", "vercel-magic", "ergonomic"],
    negative: ["caching-hell", "vendor-lock", "build-slow", "complex"],
    related: ["vercel", "react", "app-router", "server-components", "turbopack"],
    authors: ["Guillermo Rauch", "Lee Robinson", "Tim Neutkens"],
    domains: ["nextjs.org", "vercel.com"],
    milestones: [
      { month: "2022-10", title: "App Router GA in Next 13" },
      { month: "2024-05", title: "Next 15 with React 19" },
    ],
  },
  jquery: {
    curve: (m) => {
      const base = Math.max(0, 22 - m * 0.22);
      return Math.max(0, Math.round(base + Math.cos(m / 3)));
    },
    positive: ["nostalgic", "works", "tiny", "simple"],
    negative: ["dead", "legacy", "obsolete", "outdated", "abandoned"],
    related: ["dom", "ajax", "wordpress", "bootstrap", "vanilla-js"],
    authors: ["John Resig"],
    domains: ["jquery.com"],
    milestones: [
      { month: "2019-06", title: "GitHub drops jQuery" },
      { month: "2023-09", title: "WordPress modernization debates" },
    ],
  },
  mcp: {
    curve: (m) => {
      const launch = 82; // 2024-11
      if (m < launch) return 0;
      const t = m - launch;
      return Math.round(2 + 14 * (1 - Math.exp(-t / 3)) + Math.sin(t) * 2);
    },
    positive: ["standard", "interoperable", "elegant", "promising"],
    negative: ["confusing", "early", "fragmented"],
    related: ["anthropic", "claude", "agents", "tools", "protocol"],
    authors: ["Anthropic"],
    domains: ["anthropic.com", "modelcontextprotocol.io"],
    milestones: [
      { month: "2024-11", title: "MCP open-sourced by Anthropic" },
      { month: "2025-02", title: "Ecosystem of MCP servers explodes" },
    ],
  },
  vibe: {
    curve: (m) => {
      const launch = 86; // 2025-03
      if (m < launch) return 0;
      const t = m - launch;
      return Math.round(3 + 20 * (1 - Math.exp(-t / 2)));
    },
    positive: ["productive", "fun", "magical", "fast"],
    negative: ["unmaintainable", "slop", "shallow", "buggy"],
    related: ["cursor", "claude-code", "ai", "agents", "copilot"],
    authors: ["Andrej Karpathy"],
    domains: ["x.com", "github.com"],
    milestones: [
      { month: "2025-03", title: "Karpathy coins 'vibe coding'" },
    ],
  },
  graphql: {
    curve: (m) => {
      const base = Math.max(2, 14 - m * 0.06);
      return Math.round(base + Math.cos(m / 4) * 2);
    },
    positive: ["flexible", "elegant", "typed", "love"],
    negative: ["n+1", "complex", "overkill", "rest-is-back"],
    related: ["apollo", "relay", "schema", "trpc", "rest"],
    authors: ["Lee Byron", "Dan Schafer"],
    domains: ["graphql.org", "apollographql.com"],
    milestones: [
      { month: "2021-09", title: "GraphQL Foundation matures" },
      { month: "2023-04", title: "tRPC vs GraphQL debates" },
    ],
  },
  default: {
    curve: (m) => Math.max(1, Math.round(8 + m * 0.05 + Math.sin(m / 3) * 3)),
    positive: ["interesting", "useful", "love"],
    negative: ["complex", "broken"],
    related: ["javascript", "web", "developer"],
    authors: ["The Daily Dev Team"],
    domains: ["daily.dev"],
    milestones: [],
  },
};

function profileFor(query: string): { key: string; profile: Profile } {
  const q = query.toLowerCase();
  const map: Record<string, string> = {
    "ai agents": "ai",
    "ai coding agents": "ai",
    "ai coding tools": "ai",
    ai: "ai",
    "openai": "ai",
    "llm": "ai",
    "agents": "ai",
    react: "react",
    "react.js": "react",
    "react server components": "react",
    rust: "rust",
    go: "go",
    "golang": "go",
    kubernetes: "kubernetes",
    k8s: "kubernetes",
    typescript: "typescript",
    ts: "typescript",
    nextjs: "nextjs",
    "next.js": "nextjs",
    "next": "nextjs",
    jquery: "jquery",
    mcp: "mcp",
    "model context protocol": "mcp",
    "vibe coding": "vibe",
    "vibe": "vibe",
    graphql: "graphql",
  };
  for (const [needle, key] of Object.entries(map)) {
    if (q.includes(needle)) return { key, profile: PROFILES[key] };
  }
  return { key: "default", profile: PROFILES.default };
}

const TITLE_TEMPLATES = [
  "Why {topic} is finally ready for production",
  "{topic} in 2024: what changed",
  "We rewrote our backend in {topic} — here's what we learned",
  "The honest truth about {topic}",
  "{topic} is dead. Long live {topic}.",
  "Why everyone is talking about {topic}",
  "A deep dive into modern {topic}",
  "{topic} vs the alternatives: a comparison",
  "How {company} scaled {topic} to serve massive traffic",
  "Stop using {topic} like it's 2019",
  "{topic} just got way better — here's why",
  "The {topic} ecosystem is exploding",
  "Hidden gems in the {topic} community",
  "I quit {topic} after 5 years. Here's why.",
  "{topic} performance tricks you didn't know",
  "Building production apps with {topic}",
  "What's next for {topic}?",
  "{topic}: the good, the bad, the ugly",
  "A skeptic's guide to {topic}",
  "{topic} 101: from zero to hero",
];

const COMPANIES = ["Shopify", "Stripe", "Vercel", "Cloudflare", "Linear", "Figma", "Notion", "Datadog", "Discord", "Pinterest"];

export function mockSearch(query: string, first = 100): Article[] {
  const rand = mulberry32(seedFromString(query.toLowerCase()));
  const { key, profile } = profileFor(query);
  const start = new Date(Date.UTC(2018, 0, 1));
  const now = new Date(Date.UTC(2026, 4, 22)); // matches the project clock
  const months: { idx: number; year: number; month: number }[] = [];
  let cursor = new Date(start);
  let idx = 0;
  while (cursor <= now) {
    months.push({ idx, year: cursor.getUTCFullYear(), month: cursor.getUTCMonth() });
    cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
    idx++;
  }

  const articles: Article[] = [];
  for (const { idx: mIdx, year, month } of months) {
    const count = profile.curve(mIdx);
    for (let i = 0; i < count; i++) {
      const day = 1 + Math.floor(rand() * 27);
      const tpl = TITLE_TEMPLATES[Math.floor(rand() * TITLE_TEMPLATES.length)];
      const company = COMPANIES[Math.floor(rand() * COMPANIES.length)];
      const topicLabel = query.split(/\s+/).map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
      const title = tpl.replace(/\{topic\}/g, topicLabel).replace("{company}", company);
      // sprinkle sentiment-laden words into summary
      const sentimentPool = (rand() > 0.45 ? profile.positive : profile.negative);
      const sentimentWord = sentimentPool[Math.floor(rand() * sentimentPool.length)];
      const relatedTag = profile.related[Math.floor(rand() * profile.related.length)];
      const summary = `A look at how ${topicLabel} is ${sentimentWord} in 2024. Touches on ${relatedTag} and modern best practices.`;
      const tags = [key, relatedTag, "javascript", "webdev"].slice(0, 3 + Math.floor(rand() * 2));
      const domain = profile.domains[Math.floor(rand() * profile.domains.length)];
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60);
      articles.push({
        id: `${key}-${year}-${month}-${i}-${Math.floor(rand() * 100000)}`,
        title,
        summary,
        url: `https://${domain}/${slug}`,
        permalink: `https://app.daily.dev/posts/${slug}`,
        image: null,
        createdAt: new Date(Date.UTC(year, month, day, 12 + Math.floor(rand() * 6))).toISOString(),
        tags,
        source: { name: domain.split(".")[0], image: null },
        upvotes: Math.floor(rand() * 240) + 4,
        numComments: Math.floor(rand() * 60),
        readTime: 3 + Math.floor(rand() * 8),
      });
    }
  }
  // Sort newest first.
  articles.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return articles.slice(0, Math.max(first, 200));
}

export function mockTrending(first = 30): Article[] {
  const topics = ["AI agents", "React", "TypeScript", "Rust", "Next.js", "MCP", "vibe coding", "Kubernetes", "GraphQL", "Go"];
  const out: Article[] = [];
  for (const t of topics) {
    out.push(...mockSearch(t, 4).slice(0, 4));
  }
  out.sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0));
  return out.slice(0, first);
}

export function mockMilestones(query: string): { month: string; title: string }[] {
  return profileFor(query).profile.milestones;
}
