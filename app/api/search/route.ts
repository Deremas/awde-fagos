import { NextRequest, NextResponse } from "next/server";

import { getPublicSiteSettings, searchPublicContent } from "@/server/data/repository";

export async function GET(request: NextRequest) {
  const siteSettings = await getPublicSiteSettings();

  if (!siteSettings.featureFlags.search) {
    return NextResponse.json(
      {
        query: "",
        articles: [],
        videos: [],
        tags: [],
      },
      { status: 404 },
    );
  }

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const results = await searchPublicContent(query);

  return NextResponse.json(results);
}
