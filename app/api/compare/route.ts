import { NextRequest, NextResponse } from "next/server";
import { searchArticles } from "@/lib/dailydev";
import { buildTrendSnapshot, compareSnapshots } from "@/lib/analyze";

export const revalidate = 600;

export async function GET(req: NextRequest) {
  const a = req.nextUrl.searchParams.get("a");
  const b = req.nextUrl.searchParams.get("b");
  if (!a || !b) {
    return NextResponse.json({ error: "Missing 'a' or 'b' query param" }, { status: 400 });
  }
  const [aArticles, bArticles] = await Promise.all([
    searchArticles(a, 200),
    searchArticles(b, 200),
  ]);
  const snapA = buildTrendSnapshot(a, aArticles);
  const snapB = buildTrendSnapshot(b, bArticles);
  const result = compareSnapshots(snapA, snapB);
  return NextResponse.json(result);
}
