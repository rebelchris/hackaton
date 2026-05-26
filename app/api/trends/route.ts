import { NextRequest, NextResponse } from "next/server";
import { trendingArticles } from "@/lib/dailydev";
import { getKeyFromRequest } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const apiKey = getKeyFromRequest(req);
  const articles = await trendingArticles(40, apiKey);
  const topicCounts = new Map<string, number>();
  for (const a of articles) {
    for (const tag of a.tags) {
      topicCounts.set(tag, (topicCounts.get(tag) ?? 0) + (a.upvotes ?? 1));
    }
  }
  const ranked = [...topicCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([tag, weight]) => ({ tag, weight }));
  return NextResponse.json({
    updatedAt: new Date().toISOString(),
    trending: ranked,
    articles,
  });
}
