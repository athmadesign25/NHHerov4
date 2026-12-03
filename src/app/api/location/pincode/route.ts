import { pincodeFromGeocoder } from "@/features/booking/pincodeLookup";

const headers = { "Cache-Control": "no-store" };
let nextRequestAt = 0;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Request not allowed." }, { status: 403, headers });
  if (Number(request.headers.get("content-length")) > 256) return Response.json({ error: "Invalid location." }, { status: 400, headers });
  let data: unknown;
  try { data = await request.json(); } catch { return Response.json({ error: "Invalid location." }, { status: 400, headers }); }
  if (!data || typeof data !== "object" || !("latitude" in data) || !("longitude" in data) || typeof data.latitude !== "number" || typeof data.longitude !== "number" || !Number.isFinite(data.latitude) || !Number.isFinite(data.longitude) || Math.abs(data.latitude) > 90 || Math.abs(data.longitude) > 180) return Response.json({ error: "Invalid location." }, { status: 400, headers });
  if (Date.now() < nextRequestAt) return Response.json({ error: "Please wait a moment, then try again." }, { status: 429, headers });
  nextRequestAt = Date.now() + 1000;
  // A single, user-triggered lookup; no account data or precise location is retained.
  const upstream = new URL("https://photon.komoot.io/reverse");
  upstream.search = new URLSearchParams({ lat: data.latitude.toFixed(3), lon: data.longitude.toFixed(3), limit: "5", radius: "1", lang: "en" }).toString();
  try {
    const response = await fetch(upstream, { cache: "no-store", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Lookup unavailable");
    const pincode = pincodeFromGeocoder(await response.json());
    if (!pincode) return Response.json({ error: "We couldn’t find a pincode here. Please enter it manually." }, { status: 404, headers });
    return Response.json({ pincode }, { headers });
  } catch {
    return Response.json({ error: "Pincode detection is unavailable. Please enter it manually." }, { status: 503, headers });
  }
}
