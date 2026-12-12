import https from "https";

const INTERNAL_API_BASE = "https://172.19.1.11:9870";
const SEARCH_PATH = "/api/healthcare-search-projections/data";

// Server-side agent; disables cert verification only for the known internal IP.
// Client-side SSL validation is unaffected.
const internalAgent = new https.Agent({ rejectUnauthorized: false });

function fetchInternal(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      reject(new Error("Upstream connect timeout"));
    }, 1200);

    const req = https.request(url, { agent: internalAgent, signal: controller.signal }, (res) => {
      let body = "";
      res.on("data", (chunk: Buffer) => { body += chunk.toString(); });
      res.on("end", () => {
        clearTimeout(timeout);
        try { resolve(JSON.parse(body)); }
        catch (e) { reject(new Error("Invalid JSON from upstream")); }
      });
    });

    req.on("error", (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    req.end();
  });
}

export function fetchHealthcareSearch(query: string, cityId = ""): Promise<unknown> {
  const upstream = new URL(`${INTERNAL_API_BASE}${SEARCH_PATH}`);
  upstream.searchParams.set("query", query);
  upstream.searchParams.set("type", "4"); // always fixed
  if (cityId) upstream.searchParams.set("cityId", cityId);
  return fetchInternal(upstream.toString());
}
