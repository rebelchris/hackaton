import type {
  Article,
  ComparisonResult,
  Insight,
  Milestone,
  Prediction,
  TrendSnapshot,
  VolumePoint,
} from "@/types";
import { monthKey, monthLabel } from "./utils";

// -----------------------------
// Sentiment lexicon (compact, opinionated)
// -----------------------------
const POS = new Set([
  "love", "great", "amazing", "powerful", "elegant", "fast", "productive",
  "ergonomic", "stable", "robust", "smooth", "breakthrough", "impressive",
  "revolutionary", "magical", "essential", "type-safe", "memory-safe",
  "battle-tested", "industry-standard", "fearless", "promising", "interoperable",
  "scalable", "boring", "fun", "ready", "production-ready", "win", "wins",
  "exciting", "delightful", "best", "modern", "clean", "concurrent",
]);
const NEG = new Set([
  "broken", "dead", "abandoned", "legacy", "obsolete", "outdated", "slow",
  "bloat", "bloated", "complex", "footgun", "regression", "confusing",
  "hallucination", "expensive", "scary", "biased", "overhyped", "verbose",
  "yaml-hell", "caching-hell", "vendor-lock", "overkill", "operational-burden",
  "any-everywhere", "compile-slow", "tsconfig-hell", "nil-panic", "missing-generics",
  "n+1", "fragmented", "unmaintainable", "slop", "shallow", "buggy", "fail",
  "fails", "broken", "frustrating", "annoying", "deprecated", "abandoned",
]);
const NEG_TITLE_PATTERNS = [
  /\bdeath of\b/i, /\bis dead\b/i, /\bquit\b/i, /\bregret\b/i, /\bwhy i (left|stopped)\b/i,
  /\brewrote\b.*\bin (rust|go|zig)\b/i,
];
const POS_TITLE_PATTERNS = [
  /\brise of\b/i, /\bexplode[sd]?\b/i, /\bbreakthrough\b/i, /\bproduction[- ]?ready\b/i,
  /\b(love|loving)\b/i, /\bgame[- ]?changer\b/i,
];

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then", "of", "to", "in", "on", "for",
  "with", "by", "as", "is", "it", "its", "this", "that", "these", "those", "from",
  "at", "be", "are", "was", "were", "been", "being", "have", "has", "had", "do",
  "does", "did", "we", "you", "i", "they", "he", "she", "them", "us", "our",
  "your", "my", "their", "his", "her", "can", "will", "just", "vs", "via", "use",
  "using", "how", "why", "what", "when", "where", "which", "who", "whom",
  "new", "more", "less", "than", "into", "out", "up", "down", "over", "under",
  "about", "across", "after", "before", "between", "during", "through", "today",
  "year", "years", "post", "posts", "article", "articles", "guide", "deep",
  "dive", "code", "coding", "developer", "developers", "dev", "devs", "web",
  "app", "apps", "build", "building", "make", "made", "way", "things", "stuff",
  "really", "very", "much", "many", "some", "any", "all", "any", "every",
  "here", "there", "now", "then", "always", "never", "still", "yet", "even",
  "also", "back", "go", "got", "get", "let", "see", "say", "said", "look",
  "looks", "like", "first", "last", "next", "again", "off", "around", "away",
]);

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^a-z0-9.+#-]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

export function scoreSentiment(article: Article): number {
  const text = `${article.title} ${article.summary ?? ""}`;
  const tokens = tokenize(text);
  let score = 0;
  let weight = 0;
  for (const tok of tokens) {
    if (POS.has(tok)) { score += 1; weight += 1; }
    else if (NEG.has(tok)) { score -= 1; weight += 1; }
  }
  for (const pat of POS_TITLE_PATTERNS) if (pat.test(article.title)) { score += 1.5; weight += 1.5; }
  for (const pat of NEG_TITLE_PATTERNS) if (pat.test(article.title)) { score -= 1.5; weight += 1.5; }
  if (weight === 0) return 0;
  // Squish into -1..1 with a soft cap.
  const raw = score / Math.max(weight, 3);
  return Math.max(-1, Math.min(1, raw));
}

export function extractKeywords(articles: Article[], excludeTopic: string): { tag: string; weight: number }[] {
  const excluded = new Set(tokenize(excludeTopic));
  const counts = new Map<string, number>();
  for (const a of articles) {
    const tokens = new Set([...tokenize(a.title), ...(a.tags ?? [])]);
    for (const tok of tokens) {
      if (excluded.has(tok)) continue;
      if (tok.length < 2) continue;
      counts.set(tok, (counts.get(tok) ?? 0) + 1);
    }
  }
  const ranked = [...counts.entries()]
    .filter(([_, n]) => n >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16)
    .map(([tag, count]) => ({ tag, weight: count }));
  return ranked;
}

export function buildVolume(articles: Article[]): VolumePoint[] {
  const buckets = new Map<string, { count: number; sentSum: number; sentN: number; up: number }>();
  for (const a of articles) {
    const k = monthKey(a.createdAt);
    const entry = buckets.get(k) ?? { count: 0, sentSum: 0, sentN: 0, up: 0 };
    entry.count += 1;
    const s = scoreSentiment(a);
    if (s !== 0) { entry.sentSum += s; entry.sentN += 1; }
    entry.up += a.upvotes ?? 0;
    buckets.set(k, entry);
  }
  const keys = [...buckets.keys()].sort();
  if (keys.length === 0) return [];
  // Fill missing months with zeros so the chart line stays continuous.
  const start = keys[0];
  const end = keys[keys.length - 1];
  const out: VolumePoint[] = [];
  let [y, m] = start.split("-").map(Number);
  const [ey, em] = end.split("-").map(Number);
  while (y < ey || (y === ey && m <= em)) {
    const k = `${y}-${String(m).padStart(2, "0")}`;
    const e = buckets.get(k);
    out.push({
      date: k,
      count: e?.count ?? 0,
      sentiment: e && e.sentN > 0 ? e.sentSum / e.sentN : 0,
      upvotes: e?.up ?? 0,
    });
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return out;
}

export function detectMilestones(articles: Article[], volume: VolumePoint[]): Milestone[] {
  if (volume.length < 6) return [];
  // Trailing 6-month baseline; spike = current / max(baseline_avg, 1).
  const candidates: { idx: number; spike: number }[] = [];
  for (let i = 5; i < volume.length; i++) {
    const window = volume.slice(Math.max(0, i - 6), i);
    const baseline = window.reduce((s, v) => s + v.count, 0) / Math.max(window.length, 1);
    const cur = volume[i].count;
    if (cur < 4) continue;
    const spike = cur / Math.max(baseline, 1.5);
    if (spike >= 1.6) candidates.push({ idx: i, spike });
  }
  // Take top 4 by spike, ensure at least 4 months apart.
  candidates.sort((a, b) => b.spike - a.spike);
  const picked: typeof candidates = [];
  for (const c of candidates) {
    if (picked.every((p) => Math.abs(p.idx - c.idx) >= 4)) picked.push(c);
    if (picked.length >= 4) break;
  }
  picked.sort((a, b) => a.idx - b.idx);

  return picked.map((c) => {
    const monthK = volume[c.idx].date;
    // Articles within that month, sorted by upvotes
    const inMonth = articles
      .filter((a) => monthKey(a.createdAt) === monthK)
      .sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0))
      .slice(0, 4);
    const flagship = inMonth[0];
    const title = flagship ? truncateTitle(flagship.title) : `Spike in ${monthLabel(monthK)}`;
    const why = buildWhyThisMattered(inMonth, c.spike);
    return {
      id: `ms-${monthK}`,
      date: monthK,
      title,
      why,
      articles: inMonth,
      spike: c.spike,
    };
  });
}

function truncateTitle(t: string, n = 80): string {
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

function buildWhyThisMattered(articles: Article[], spike: number): string {
  if (articles.length === 0) return `Conversation volume jumped ${spike.toFixed(1)}× above the rolling baseline.`;
  const top = articles[0];
  const sentiment = articles.reduce((s, a) => s + scoreSentiment(a), 0) / articles.length;
  const tone =
    sentiment > 0.25 ? "overwhelmingly positive"
    : sentiment > 0.05 ? "broadly positive"
    : sentiment < -0.25 ? "sharply critical"
    : sentiment < -0.05 ? "skeptical"
    : "mixed";
  const tagSet = new Set<string>();
  for (const a of articles) for (const t of a.tags) if (tagSet.size < 3) tagSet.add(t);
  const tagList = [...tagSet].slice(0, 3).join(", ");
  return `Discussion spiked ${spike.toFixed(1)}× baseline. The conversation was ${tone}, anchored by "${truncateTitle(top.title, 60)}"${tagList ? ` and touched ${tagList}` : ""}.`;
}

export function computeVelocity(volume: VolumePoint[]): { velocity: number; acceleration: number } {
  if (volume.length === 0) return { velocity: 0, acceleration: 0 };
  const last3 = volume.slice(-3).reduce((s, v) => s + v.count, 0);
  const prev3 = volume.slice(-6, -3).reduce((s, v) => s + v.count, 0);
  const velocity = last3 / 3;
  const acceleration = prev3 > 0 ? (last3 - prev3) / prev3 : last3 > 0 ? 1 : 0;
  return { velocity, acceleration };
}

export function moodFor(sentiment: number, acceleration: number): TrendSnapshot["mood"] {
  if (sentiment > 0.25 && acceleration > 0.3) return "euphoric";
  if (sentiment > 0.05 && acceleration > 0) return "bullish";
  if (sentiment < -0.25 || acceleration < -0.3) return "burned-out";
  if (sentiment < -0.05) return "skeptical";
  return "neutral";
}

export function buildInsights(snap: {
  topic: string;
  total: number;
  velocity: number;
  acceleration: number;
  sentiment: number;
  volume: VolumePoint[];
  milestones: Milestone[];
  relatedTags: { tag: string; weight: number }[];
}): Insight[] {
  const out: Insight[] = [];
  const t = snap.topic;
  // 1) Trajectory headline
  const accelPct = Math.round(snap.acceleration * 100);
  if (snap.acceleration > 0.2) {
    out.push({
      headline: `${t} discussion is accelerating`,
      body: `Volume in the last 90 days is ${accelPct}% higher than the previous 90. The community is leaning in, not drifting away.`,
      confidence: clamp(0.55 + Math.min(snap.acceleration, 1) * 0.35, 0, 0.95),
      themes: ["growth", "momentum"],
    });
  } else if (snap.acceleration < -0.2) {
    out.push({
      headline: `${t} is cooling off`,
      body: `Conversation volume dropped ${Math.abs(accelPct)}% versus the prior quarter. Attention is moving elsewhere.`,
      confidence: clamp(0.55 + Math.min(Math.abs(snap.acceleration), 1) * 0.3, 0, 0.92),
      themes: ["decline", "rotation"],
    });
  } else {
    out.push({
      headline: `${t} is in its plateau era`,
      body: `Volume is roughly flat versus the prior 90 days. Mature topics often look like this — established, less novel.`,
      confidence: 0.6,
      themes: ["maturity"],
    });
  }
  // 2) Sentiment
  if (snap.sentiment > 0.15) {
    out.push({
      headline: `Sentiment is broadly positive`,
      body: `Writers describe ${t} with words like "productive", "elegant", and "love" more often than critique. Optimism dominates.`,
      confidence: clamp(0.5 + Math.abs(snap.sentiment) * 0.5, 0, 0.95),
      themes: ["sentiment", "advocacy"],
    });
  } else if (snap.sentiment < -0.15) {
    out.push({
      headline: `Sentiment skews critical`,
      body: `Posts about ${t} lean toward critique — complexity, regressions, and fatigue surface frequently.`,
      confidence: clamp(0.5 + Math.abs(snap.sentiment) * 0.5, 0, 0.95),
      themes: ["sentiment", "fatigue"],
    });
  } else {
    out.push({
      headline: `Sentiment is mixed`,
      body: `The community is split — fans and skeptics are roughly balanced. Expect debate to keep driving traffic.`,
      confidence: 0.55,
      themes: ["sentiment", "polarization"],
    });
  }
  // 3) Milestone synthesis
  if (snap.milestones.length > 0) {
    const m = snap.milestones[snap.milestones.length - 1];
    out.push({
      headline: `Most recent breakout: ${monthLabel(m.date)}`,
      body: m.why,
      confidence: clamp(0.45 + Math.min(m.spike / 5, 0.5), 0, 0.9),
      themes: ["milestone"],
    });
  }
  // 4) Related tech
  const top = snap.relatedTags.slice(0, 4).map((r) => r.tag);
  if (top.length > 0) {
    out.push({
      headline: `Adjacent tech driving the conversation`,
      body: `When developers talk about ${t}, they keep pulling in ${top.join(", ")}. That's the gravity well around it.`,
      confidence: 0.7,
      themes: ["ecosystem"],
    });
  }
  return out.slice(0, 4);
}

export function buildPredictions(snap: {
  topic: string;
  velocity: number;
  acceleration: number;
  sentiment: number;
  volume: VolumePoint[];
}): Prediction[] {
  const preds: Prediction[] = [];
  const v = snap.velocity;
  const trend = snap.acceleration;

  if (trend > 0.3 && snap.sentiment > 0) {
    preds.push({
      text: `If current acceleration holds, ${snap.topic} volume will roughly double within 12 months and become a default in new projects.`,
      confidence: clamp(0.45 + trend * 0.3, 0, 0.78),
    });
  } else if (trend > 0.1) {
    preds.push({
      text: `${snap.topic} keeps a steady upward slope through next year — niche today, mainstream by the end of it.`,
      confidence: 0.62,
    });
  } else if (trend < -0.2) {
    preds.push({
      text: `Expect ${snap.topic} to be replaced by something more ergonomic within 18 months. The conversation has the same shape past technologies had right before they slid.`,
      confidence: clamp(0.4 + Math.abs(trend) * 0.3, 0, 0.7),
    });
  } else {
    preds.push({
      text: `${snap.topic} stays at its current plateau. Don't expect a renaissance, don't expect a collapse — it's the new boring tech.`,
      confidence: 0.55,
    });
  }

  if (snap.sentiment < -0.15) {
    preds.push({
      text: `A backlash post titled "we removed ${snap.topic}" will trend on Hacker News within 6 months.`,
      confidence: 0.5,
    });
  }
  if (v > 8) {
    preds.push({
      text: `At ${v.toFixed(0)} articles/month, ${snap.topic} is producing enough writing to fuel a dedicated weekly newsletter — someone will launch one.`,
      confidence: 0.48,
    });
  }
  return preds.slice(0, 3);
}

function clamp(n: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, n)); }

export function buildTrendSnapshot(topic: string, articles: Article[]): TrendSnapshot {
  const volume = buildVolume(articles);
  const milestones = detectMilestones(articles, volume);
  const { velocity, acceleration } = computeVelocity(volume);
  const totalSentiment =
    volume.reduce((s, v) => s + v.sentiment * v.count, 0) /
    Math.max(volume.reduce((s, v) => s + v.count, 0), 1);
  const relatedTags = extractKeywords(articles, topic);
  const insights = buildInsights({
    topic,
    total: articles.length,
    velocity,
    acceleration,
    sentiment: totalSentiment,
    volume,
    milestones,
    relatedTags,
  });
  const predictions = buildPredictions({
    topic, velocity, acceleration, sentiment: totalSentiment, volume,
  });

  return {
    topic,
    total: articles.length,
    velocity,
    acceleration,
    sentiment: totalSentiment,
    mood: moodFor(totalSentiment, acceleration),
    volume,
    milestones,
    insights,
    predictions,
    relatedTags,
    articles: articles.slice(0, 100),
    updatedAt: new Date().toISOString(),
  };
}

export function compareSnapshots(a: TrendSnapshot, b: TrendSnapshot): ComparisonResult {
  // Align series on union of months.
  const months = new Set<string>();
  for (const v of a.volume) months.add(v.date);
  for (const v of b.volume) months.add(v.date);
  const sorted = [...months].sort();
  const aMap = new Map(a.volume.map((v) => [v.date, v]));
  const bMap = new Map(b.volume.map((v) => [v.date, v]));
  const series = sorted.map((date) => ({
    date,
    a: aMap.get(date)?.count ?? 0,
    b: bMap.get(date)?.count ?? 0,
    aSent: aMap.get(date)?.sentiment ?? 0,
    bSent: bMap.get(date)?.sentiment ?? 0,
  }));

  // Score: volume velocity + sentiment + acceleration (normalized).
  const scoreA = a.velocity * 0.5 + (a.sentiment + 1) * 30 + a.acceleration * 40;
  const scoreB = b.velocity * 0.5 + (b.sentiment + 1) * 30 + b.acceleration * 40;
  let winner: "a" | "b" | "tie" = "tie";
  const diff = Math.abs(scoreA - scoreB) / Math.max(scoreA, scoreB, 1);
  if (diff > 0.08) winner = scoreA > scoreB ? "a" : "b";

  const verdict = buildVerdict(a, b, winner);
  return { a, b, winner, verdict, series };
}

function buildVerdict(a: TrendSnapshot, b: TrendSnapshot, winner: "a" | "b" | "tie"): string {
  if (winner === "tie") {
    return `${a.topic} and ${b.topic} are neck and neck — comparable volume, sentiment, and trajectory. This race isn't decided yet.`;
  }
  const w = winner === "a" ? a : b;
  const l = winner === "a" ? b : a;
  const dimensions: string[] = [];
  if (w.velocity > l.velocity * 1.1) dimensions.push(`${formatPctDiff(w.velocity, l.velocity)} more articles per month`);
  if (w.sentiment - l.sentiment > 0.05) dimensions.push(`warmer sentiment`);
  if (w.acceleration - l.acceleration > 0.05) dimensions.push(`steeper acceleration`);
  const reasons = dimensions.length > 0 ? dimensions.join(", ") : "a stronger overall trajectory";
  return `${w.topic} is winning the narrative — ${reasons}. ${l.topic} isn't dead, but it's playing defense right now.`;
}

function formatPctDiff(a: number, b: number): string {
  if (b <= 0) return `much`;
  return `${Math.round(((a - b) / b) * 100)}%`;
}
