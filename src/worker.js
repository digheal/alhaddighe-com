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

// Turn the CSV text into the latest mix, plus the day so far for the chart.
// Returns null if no usable row is found.
export function parseFuelMix(csv) {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const timeCol = header.indexOf("time");

  // The file lists the whole day; later times are blank until they happen. Skip blank rows.
  const rows = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(",");
    const mw = {};
    header.forEach((name, j) => {
      if (j === timeCol || name.startsWith("interval")) return;
      const n = parseFloat(cells[j]);
      if (Number.isFinite(n)) mw[name] = n;
    });

    // Batteries charging and power exported show as negative numbers. They are not supply, so count them as zero.
    const supply = (name) => Math.max(0, mw[name] ?? 0);
    const total = Object.keys(mw).reduce((sum, name) => sum + supply(name), 0);
    if (total <= 0) continue;
    const share = (names) => round(names.reduce((sum, n) => sum + supply(n), 0) / total);
    rows.push({
      time: timeCol >= 0 ? cells[timeCol].trim() : null,
      clean: share(CLEAN),
      shares: GROUPS.map(([, names]) => share(names)),
    });
  }
  if (rows.length === 0) return null;

  const last = rows[rows.length - 1];
  const mix = GROUPS.map(([label], k) => ({ label, share: last.shares[k] })).filter((g) => g.share > 0);
  const top = [...mix].sort((a, b) => b.share - a.share)[0];
  // Every third row (15 minutes apart) is plenty for a small chart. The latest row is always kept.
  const today = rows.filter((_, i) => i % 3 === 0 || i === rows.length - 1);
  return {
    time: last.time,
    clean: last.clean,
    top: top.label,
    mix,
    groups: GROUPS.map(([label]) => label),
    today: today.map((r) => [r.time, r.clean, r.shares]),
  };
}

const round = (x) => Math.round(x * 1000) / 1000;

async function gridResponse(request, ctx) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(new URL("/api/grid", request.url));
  const hit = cache && (await cache.match(key));
  if (hit) return hit;

  let body, status = 200;
  try {
    // no-store: Cloudflare caches .csv files it fetches by default, which froze the data for hours.
    // This helper already keeps its own 5 minute copy, so always ask CAISO for the latest file.
    const res = await fetch(SOURCE, { cache: "no-store", headers: { "User-Agent": "alhaddighe.com grid widget" } });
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
