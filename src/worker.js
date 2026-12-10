// The site's small server helper. Pages and files are served straight from dist/;
// only requests that match no file reach this code.
//
// GET /api/grid returns California's current power mix, read from CAISO's
// "Today's Outlook" supply file. The answer is cached for 5 minutes, so CAISO
// gets at most one request every 5 minutes however many people visit.

const SOURCE = "https://www.caiso.com/outlook/current/fuelsource.csv";
const CACHE_SECONDS = 300;

// Which CAISO columns count as "clean": renewables, large hydro and nuclear.
const CLEAN = ["solar", "wind", "geothermal", "biomass", "biogas", "small hydro", "large hydro", "nuclear"];

// How the columns are grouped in the bar on the page, in this order.
const GROUPS = [
  ["Solar", ["solar"]],
  ["Wind", ["wind"]],
  ["Hydro", ["small hydro", "large hydro"]],
  ["Nuclear", ["nuclear"]],
  ["Geothermal and bio", ["geothermal", "biomass", "biogas"]],
  ["Batteries", ["batteries"]],
  ["Natural gas", ["natural gas"]],
  ["Imports", ["imports"]],
  ["Other", ["coal", "other"]],
];

// Turn the CSV text into the latest mix. Returns null if no usable row is found.
export function parseFuelMix(csv) {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const timeCol = header.indexOf("time");

  // The file lists the whole day; later times are blank until they happen. Use the last filled row.
  for (let i = lines.length - 1; i > 0; i--) {
    const cells = lines[i].split(",");
    const mw = {};
    let filled = false;
    header.forEach((name, j) => {
      if (j === timeCol || name.startsWith("interval")) return;
      const n = parseFloat(cells[j]);
      if (Number.isFinite(n)) { mw[name] = n; filled = true; }
    });
    if (!filled) continue;

    // Batteries charging and power exported show as negative numbers. They are not supply, so count them as zero.
    const supply = (name) => Math.max(0, mw[name] ?? 0);
    const total = Object.keys(mw).reduce((sum, name) => sum + supply(name), 0);
    if (total <= 0) continue;

    const share = (names) => names.reduce((sum, n) => sum + supply(n), 0) / total;
    const mix = GROUPS.map(([label, names]) => ({ label, share: round(share(names)) })).filter((g) => g.share > 0);
    const top = [...mix].sort((a, b) => b.share - a.share)[0];
    return {
      time: timeCol >= 0 ? cells[timeCol].trim() : null,
      clean: round(share(CLEAN)),
      top: top.label,
      mix,
    };
  }
  return null;
}

const round = (x) => Math.round(x * 1000) / 1000;

async function gridResponse(request, ctx) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(new URL("/api/grid", request.url));
  const hit = cache && (await cache.match(key));
  if (hit) return hit;

  let body, status = 200;
  try {
    const res = await fetch(SOURCE, { headers: { "User-Agent": "alhaddighe.com grid widget" } });
    if (!res.ok) throw new Error(`CAISO answered ${res.status}`);
    const data = parseFuelMix(await res.text());
    if (!data) throw new Error("No usable row in the CAISO file");
    body = JSON.stringify({ ...data, source: "CAISO Today's Outlook" });
  } catch (err) {
    status = 503;
    body = JSON.stringify({ error: String(err.message || err) });
  }

  const response = new Response(body, {
    status,
    headers: {
      "Content-Type": "application/json",
      // A failure is cached for 1 minute so a CAISO outage doesn't cause a request per visitor.
      "Cache-Control": `public, max-age=${status === 200 ? CACHE_SECONDS : 60}`,
    },
  });
  if (cache) ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/grid") return gridResponse(request, ctx);
    return env.ASSETS.fetch(request);
  },
};
