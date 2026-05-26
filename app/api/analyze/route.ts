import { NextRequest, NextResponse } from "next/server";
import { searchArticles } from "@/lib/dailydev";
import { buildTrendSnapshot } from "@/lib/analyze";
import { getKeyFromRequest } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const topic = req.nextUrl.searchParams.get("topic");
  if (!topic) {
    return NextResponse.json({ error: "Missing 'topic' query param" }, { status: 400 });
  }
  const apiKey = getKeyFromRequest(req);
  const articles = await searchArticles(topic, 200, apiKey);
  const snap = buildTrendSnapshot(topic, articles);
  return NextResponse.json({
    topic: snap.topic,
    mood: snap.mood,
    velocity: snap.velocity,
    acceleration: snap.acceleration,
    sentiment: snap.sentiment,
    insights: snap.insights,
    predictions: snap.predictions,
    relatedTags: snap.relatedTags,
  });
}
