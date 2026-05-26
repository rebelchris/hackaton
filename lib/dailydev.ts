import type { Article } from "@/types";
import { cached } from "./cache";
import { getEnvKey, USE_MOCK } from "./session";

const API_URL = process.env.DAILYDEV_API_URL ?? "https://api.daily.dev/graphql";

const TTL = 5 * 60 * 1000;

// ----- GraphQL ops -----

const POST_FIELDS = /* GraphQL */ `
  id
  title
  summary
  createdAt
  permalink
  image
  readTime
  numComments
  numUpvotes
  tags
  source { id name image handle }
`;

const TAG_FEED_QUERY = /* GraphQL */ `
  query TagFeed($tag: String!, $first: Int, $after: String, $ranking: Ranking) {
    tagFeed(tag: $tag, first: $first, after: $after, ranking: $ranking) {
      pageInfo { hasNextPage endCursor }
      edges { node { ${POST_FIELDS} } }
    }
  }
`;

const KEYWORD_FEED_QUERY = /* GraphQL */ `
  query KeywordFeed($keyword: String!, $first: Int, $after: String, $ranking: Ranking) {
    keywordFeed(keyword: $keyword, first: $first, after: $after, ranking: $ranking) {
      pageInfo { hasNextPage endCursor }
      edges { node { ${POST_FIELDS} } }
    }
  }
`;

const SEARCH_QUERY = /* GraphQL */ `
  query SearchPosts($query: String!, $first: Int) {
    searchPosts(query: $query, first: $first) {
      pageInfo { hasNextPage endCursor }
      edges { node { ${POST_FIELDS} } }
    }
  }
`;

const ANON_FEED_QUERY = /* GraphQL */ `
  query AnonymousFeed($first: Int, $ranking: Ranking) {
    anonymousFeed(first: $first, ranking: $ranking) {
      edges { node { ${POST_FIELDS} } }
    }
  }
`;

// ----- Types -----

type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };

type RawPost = {
  id: string;
  title: string;
  summary?: string | null;
  createdAt: string;
  permalink: string;
  image?: string | null;
  readTime?: number;
  numComments?: number;
  numUpvotes?: number;
  tags?: string[] | string | null;
  source?: { id: string; name: string; image?: string | null; handle?: string } | null;
};

type Connection = {
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  edges: { node: RawPost }[];
};

// ----- Core fetch with retry -----

async function gql<T>(
  query: string,
  variables: Record<string, unknown>,
  apiKey: string,
): Promise<T> {
  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({ query, variables }),
        cache: "no-store",
      });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1) ** 2));
        continue;
      }
      if (!res.ok) throw new Error(`daily.dev API ${res.status}`);
      const json = (await res.json()) as GraphQLResponse<T>;
      if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
      if (!json.data) throw new Error("Empty response from daily.dev API");
      return json.data;
    } catch (err) {
      lastErr = err;
      if (attempt === 2) break;
      await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("daily.dev API failed");
}

function normalize(raw: RawPost): Article {
  const tags = Array.isArray(raw.tags)
    ? raw.tags
    : typeof raw.tags === "string"
      ? raw.tags.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
  return {
    id: raw.id,
    title: raw.title,
    summary: raw.summary ?? null,
    url: raw.permalink,
    permalink: raw.permalink,
    image: raw.image ?? null,
    createdAt: raw.createdAt,
    tags,
    source: raw.source ? { name: raw.source.name, image: raw.source.image ?? null } : null,
    upvotes: raw.numUpvotes ?? 0,
    numComments: raw.numComments,
    readTime: raw.readTime,
  };
}

/**
 * Paginate a Relay connection until we hit the target count or run out of pages.
 */
async function paginate(
  fetchPage: (cursor: string | null) => Promise<Connection>,
  target: number,
  maxPages = 12,
): Promise<RawPost[]> {
  const out: RawPost[] = [];
  let cursor: string | null = null;
  for (let i = 0; i < maxPages && out.length < target; i++) {
    const conn = await fetchPage(cursor);
    out.push(...conn.edges.map((e) => e.node));
    if (!conn.pageInfo.hasNextPage) break;
    cursor = conn.pageInfo.endCursor;
  }
  return out.slice(0, target);
}

// ----- Public API -----

/**
 * Fetch articles tagged with `tag` (the raw daily.dev tag slug, e.g. "ai-agents").
 * Walks back in time via TIME-ranked pagination, returning up to `target` posts.
 * Falls back to keyword feed, then search, then mock data, so the demo never breaks.
 *
 * `apiKey` is resolved per request (session cookie → env). Without a key we
 * skip the network entirely and serve mock data.
 */
export async function articlesByTag(
  tag: string,
  target = 250,
  apiKey?: string,
): Promise<Article[]> {
  const key = apiKey ?? getEnvKey();

  if (USE_MOCK || !key) {
    const { mockSearch } = await import("./mock");
    return mockSearch(tag, target);
  }

  const cacheKey = `tag:${tag}:${target}`;
  return cached(cacheKey, TTL, async () => {
    const pageSize = 50; // daily.dev API cap

    // 1) tagFeed (preferred — exact tag match)
    try {
      const posts = await paginate(
        async (after) => {
          const data = await gql<{ tagFeed: Connection }>(
            TAG_FEED_QUERY,
            { tag, first: pageSize, after, ranking: "TIME" },
            key,
          );
          return data.tagFeed;
        },
        target,
      );
      if (posts.length > 0) return posts.map(normalize);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`[daily.dev] tagFeed("${tag}") failed:`, (err as Error).message);
    }

    // 2) keywordFeed (tag's keyword form)
    try {
      const posts = await paginate(
        async (after) => {
          const data = await gql<{ keywordFeed: Connection }>(
            KEYWORD_FEED_QUERY,
            { keyword: tag, first: pageSize, after, ranking: "TIME" },
            key,
          );
          return data.keywordFeed;
        },
        target,
      );
      if (posts.length > 0) return posts.map(normalize);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`[daily.dev] keywordFeed("${tag}") failed:`, (err as Error).message);
    }

    // 3) searchPosts (full-text fallback)
    try {
      const data = await gql<{ searchPosts: Connection }>(
        SEARCH_QUERY,
        { query: tag.replace(/-/g, " "), first: pageSize },
        key,
      );
      const posts = data.searchPosts.edges.map((e) => e.node);
      if (posts.length > 0) return posts.map(normalize);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`[daily.dev] searchPosts("${tag}") failed:`, (err as Error).message);
    }

    // 4) mock fallback
    // eslint-disable-next-line no-console
    console.warn(`[daily.dev] no results for "${tag}"; using mock fallback`);
    const { mockSearch } = await import("./mock");
    return mockSearch(tag, target);
  });
}

/**
 * Backward-compatible alias used by the API routes.
 * Treats the query as a tag if it looks like one; otherwise falls back to search.
 */
export async function searchArticles(
  query: string,
  first = 200,
  apiKey?: string,
): Promise<Article[]> {
  const asTag = query.toLowerCase().replace(/\s+/g, "-");
  return articlesByTag(asTag, first, apiKey);
}

export async function trendingArticles(first = 30, apiKey?: string): Promise<Article[]> {
  const key = apiKey ?? getEnvKey();

  if (USE_MOCK || !key) {
    const { mockTrending } = await import("./mock");
    return mockTrending(first);
  }
  return cached(`trending:${first}`, TTL, async () => {
    try {
      const data = await gql<{ anonymousFeed: { edges: { node: RawPost }[] } }>(
        ANON_FEED_QUERY,
        { first, ranking: "POPULARITY" },
        key,
      );
      return data.anonymousFeed.edges.map((e) => normalize(e.node));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`[daily.dev] anonymousFeed failed; using mock fallback:`, (err as Error).message);
      const { mockTrending } = await import("./mock");
      return mockTrending(first);
    }
  });
}

export const dailydevConfig = {
  apiUrl: API_URL,
  useMock: USE_MOCK,
};
