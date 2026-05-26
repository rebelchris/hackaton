import { NextRequest, NextResponse } from "next/server";
import { getTopTags } from "@/lib/tags";
import { getKeyFromRequest } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const apiKey = getKeyFromRequest(req);
  const tags = await getTopTags(apiKey);
  return NextResponse.json({ tags });
}
