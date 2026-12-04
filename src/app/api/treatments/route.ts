import { matchesTreatmentOrgan, matchesTreatmentQuery } from "@/lib/treatmentFilters";
import { NextRequest, NextResponse } from "next/server";
import { TREATMENTS_PROCEDURES_DATA } from "@/data/treatmentsProceduresData";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("query") ?? "").trim().toLowerCase();
    const organ = (searchParams.get("organ") ?? "").trim().toLowerCase();
    const type = (searchParams.get("type") ?? "").trim().toLowerCase();
    const limit = parseInt(searchParams.get("limit") ?? "48", 10);

    let results = [...TREATMENTS_PROCEDURES_DATA];

    // Filter by clinical type (treatment vs procedure) if requested
    if (type && (type === "treatment" || type === "procedure")) {
      results = results.filter((item) => item.type === type);
    }

    // Filter by organ category if requested
    if (organ && organ !== "all") {
      results = results.filter(item => matchesTreatmentOrgan(item, organ));
    }

    // Filter by search query if requested
    if (query) {
      results = results.filter(item => matchesTreatmentQuery(item, query));
    }

    const paginated = results.slice(0, limit);

    return NextResponse.json({
      success: true,
      total: results.length,
      count: paginated.length,
      query: query || null,
      organ: organ || null,
      items: paginated,
    }, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch (error) {
    console.error("[api/treatments]", error);
    return NextResponse.json({
      success: false,
      error: "Internal server error fetching treatments",
    }, { status: 500 });
  }
}
