import { NextRequest, NextResponse } from "next/server";
import { fetchHealthcareSearch } from "@/lib/server/healthcareSearch";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query") ?? "").trim();
  const cityId = searchParams.get("cityId") ?? "";

  if (!query) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  try {
    const data = await fetchHealthcareSearch(query, cityId);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upstream error";
    console.error("[search proxy]", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
