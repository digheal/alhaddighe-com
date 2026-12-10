// Reads California's current power mix from /api/grid (see src/worker.js) and
// fills in the thin bar and line under the intro on the home page, if it is there.
// If the data can't be loaded, everything stays hidden.

interface Mix { time: string | null; clean: number; top: string; mix: { label: string; share: number }[] }

const pct = (x: number) => `${Math.round(x * 100)}%`;

// "13:15" from CAISO (Pacific time) becomes "1:15 pm".
const clock = (t: string | null) => {
  const m = t?.match(/(\d{1,2}):(\d{2})/);
  if (!m) return "";
  const h = +m[1];
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "am" : "pm"}`;
};

export async function showGridMix(onClean: (share: number) => void) {
  let data: Mix;
  try {
    const res = await fetch("/api/grid");
    if (!res.ok) return;
    data = await res.json();
  } catch {
    return;
  }
  onClean(data.clean);

  // Page tone: 1 when solar is near its midday high (about 40% of the mix or more), 0 at night.
  // Saved so the next page opens in the same tone without a flash (see the head of Base.astro).
  const sun = Math.min(1, (data.mix.find((g) => g.label === "Solar")?.share ?? 0) / 0.4).toFixed(2);
  document.documentElement.style.setProperty("--sun", sun);
  try { localStorage.setItem("sun", sun); } catch {}

  const box = document.querySelector<HTMLElement>(".grid-now");
  if (!box) return;
  const bar = box.querySelector(".grid-bar")!;
  for (const g of data.mix) {
    const seg = document.createElement("span");
    seg.style.flexGrow = String(g.share);
    seg.dataset.source = g.label;
    seg.title = `${g.label} ${pct(g.share)}`;
    bar.append(seg);
  }
  const top = data.mix.find((g) => g.label === data.top);
  const when = clock(data.time);
  box.querySelector(".grid-text")!.innerHTML =
    `California's grid right now: <span class="grid-clean">${pct(data.clean)} clean</span>, ` +
    `${data.top.toLowerCase()} leading at ${pct(top?.share ?? 0)}.` +
    (when ? ` Updated ${when}, from <a href="https://www.caiso.com/todays-outlook">CAISO</a>.` : "");
  box.hidden = false;
}
