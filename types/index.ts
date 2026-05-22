export type Article = {
  id: string;
  title: string;
  summary: string | null;
  url: string;
  permalink: string;
  image: string | null;
  createdAt: string; // ISO
  tags: string[];
  source: { name: string; image?: string | null } | null;
  upvotes?: number;
  numComments?: number;
  readTime?: number;
};

export type VolumePoint = {
  date: string; // YYYY-MM
  count: number;
  sentiment: number; // -1..1
  upvotes: number;
};

export type Milestone = {
  id: string;
  date: string; // ISO month
  title: string;
  why: string;
  articles: Article[];
  spike: number; // x-multiple of baseline
};

export type Insight = {
  headline: string;
  body: string;
  confidence: number; // 0..1
  themes: string[];
};

export type Prediction = {
  text: string;
  confidence: number;
};

export type TrendSnapshot = {
  topic: string;
  total: number;
  velocity: number; // articles/month over last 90 days
  acceleration: number; // delta vs previous 90 days
  sentiment: number; // -1..1
  mood: "euphoric" | "bullish" | "neutral" | "skeptical" | "burned-out";
  volume: VolumePoint[];
  milestones: Milestone[];
  insights: Insight[];
  predictions: Prediction[];
  relatedTags: { tag: string; weight: number }[];
  articles: Article[];
  updatedAt: string;
};

export type ComparisonResult = {
  a: TrendSnapshot;
  b: TrendSnapshot;
  winner: "a" | "b" | "tie";
  verdict: string;
  series: {
    date: string;
    a: number;
    b: number;
    aSent: number;
    bSent: number;
  }[];
};
