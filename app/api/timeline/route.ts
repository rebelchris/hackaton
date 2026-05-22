import { NextRequest, NextResponse } from "next/server";
import { searchArticles } from "@/lib/dailydev";
import { buildTrendSnapshot } from "@/lib/analyze";

export const revalidate = 600;

export async function GET(req: NextRequest) {
  const topic = req.nextUrl.searchParams.get("topic");
  if (!topic) {
    return NextResponse.json({ error: "Missing 'topic' query param" }, { status: 400 });
  }
  const articles = await searchArticles(topic, 250);
  const snap = buildTrendSnapshot(topic, articles);
  return NextResponse.json(snap);
}
