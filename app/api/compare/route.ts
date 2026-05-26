import { NextRequest, NextResponse } from "next/server";
import { searchArticles } from "@/lib/dailydev";
import { buildTrendSnapshot, compareSnapshots } from "@/lib/analyze";
import { getKeyFromRequest } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const a = req.nextUrl.searchParams.get("a");
  const b = req.nextUrl.searchParams.get("b");
  if (!a || !b) {
    return NextResponse.json({ error: "Missing 'a' or 'b' query param" }, { status: 400 });
  }
  const apiKey = getKeyFromRequest(req);
  const [aArticles, bArticles] = await Promise.all([
    searchArticles(a, 200, apiKey),
    searchArticles(b, 200, apiKey),
  ]);
  const snapA = buildTrendSnapshot(a, aArticles);
  const snapB = buildTrendSnapshot(b, bArticles);
  const result = compareSnapshots(snapA, snapB);
  return NextResponse.json(result);
}
