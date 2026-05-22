import { NextResponse } from "next/server";
import { trendingArticles } from "@/lib/dailydev";

export const revalidate = 600;

export async function GET() {
  const articles = await trendingArticles(40);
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
