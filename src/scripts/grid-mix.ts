// Reads California's current power mix from /api/grid (see src/worker.js) and
// fills in the thin bar, its line, and the chart of the day so far.
// It also tints the tab icon greener when the grid is cleaner.
// If the data can't be loaded, everything stays hidden.

interface Mix {
  time: string | null;
  clean: number;
  top: string;
  mix: { label: string; share: number }[];
  groups: string[];
  today: [string, number, number[]][]; // time, clean share, share of each group
}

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
  tintIcon(data.clean);

  const box = document.querySelector<HTMLElement>(".grid-now");
  if (!box) return;
  const trigger = box.querySelector<HTMLButtonElement>(".grid-trigger")!;
  const bar = box.querySelector(".grid-bar")!;
  for (const g of data.mix) {
    const seg = document.createElement("span");
    seg.style.flexGrow = String(g.share);
    seg.dataset.source = g.label;
    bar.append(seg);
  }
  const top = data.mix.find((g) => g.label === data.top);
  const when = clock(data.time);
  box.querySelector(".grid-text")!.innerHTML =
    `California's grid right now: <span class="grid-clean">${pct(data.clean)} clean</span>, ` +
    `${data.top.toLowerCase()} leading at ${pct(top?.share ?? 0)}.` +
    (when ? ` Updated ${when}, from <a href="https://www.caiso.com/todays-outlook">CAISO</a>.` : "");
  box.hidden = false;
  // After unhiding and after the web font loads, so the label widths are measured in the real font.
  // Measured too early, in the fallback font, labels overlap or get cut off.
  await document.fonts.ready;
  showBarLabels(box.querySelector(".grid-labels")!, data.mix);

  if (data.today?.length > 1) {
    const chart = box.querySelector<HTMLElement>(".grid-chart")!;
    drawDay(chart.querySelector(".grid-card")!, data);
    box.classList.add("has-chart");
    trigger.disabled = false;
    // Hovering opens it on a computer, but leaving doesn't close it: a click, tap, or keyboard toggle
    // on the bar opens and closes it, and so does the × in the corner or pressing Escape.
    // A click right after the hover opened it (moving in to click) keeps it open instead of shutting it.
    let openedAt = 0;
    const setOpen = (open: boolean) => {
      if (open && !box.classList.contains("open")) openedAt = Date.now();
      box.classList.toggle("open", open);
      chart.inert = !open; // closed, it can't be tabbed into or read out
      trigger.setAttribute("aria-expanded", String(open));
    };
    if (matchMedia("(hover: hover)").matches) box.addEventListener("mouseenter", () => setOpen(true));
    box.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      if (t.closest(".grid-close")) {
        setOpen(false);
        if (e.detail === 0) trigger.focus();
      } else if (!t.closest("a, .grid-card")) {
        setOpen(e.detail === 0 ? !box.classList.contains("open") : !box.classList.contains("open") || Date.now() - openedAt < 600);
      }
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && box.classList.contains("open")) {
        setOpen(false);
        trigger.focus();
      }
    });
  }
}

// Small labels under the bar, one per source. Each shows "Solar 55%" if that fits under its piece
// of the bar, and nothing otherwise. (A bare "8%" read as part of its neighbour's label.)
// Every source and share is in the chart's legend.
function showBarLabels(row: HTMLElement, mix: Mix["mix"]) {
  for (const g of mix) {
    const label = document.createElement("span");
    label.style.flexGrow = String(g.share);
    row.append(label);
    for (const text of [`${g.label} ${pct(g.share)}`, ""]) {
      label.textContent = text;
      if (label.scrollWidth <= label.clientWidth) break;
    }
  }
}

const minutes = (t: string) => {
  const m = t.match(/(\d{1,2}):(\d{2})/);
  return m ? +m[1] * 60 + +m[2] : 0;
};

// A stacked area chart of the day so far, midnight to midnight, with a "now" line.
function drawDay(el: HTMLElement, data: Mix) {
  // G is a strip to the right of the plot for the 25/50/75% labels, so they never sit on the chart.
  const W = 600, H = 150, G = 48, x = (t: string) => (minutes(t) / 1440) * W, y = (v: number) => H - v * H;
  const rows = data.today;
  let svg = "";
  let base = rows.map(() => 0);
  data.groups.forEach((label, k) => {
    const top = rows.map((r, i) => base[i] + r[2][k]);
    if (top.every((v, i) => v === base[i])) return;
    const up = rows.map((r, i) => `${x(r[0]).toFixed(1)},${y(top[i]).toFixed(1)}`);
    const down = rows.map((r, i) => `${x(r[0]).toFixed(1)},${y(base[i]).toFixed(1)}`).reverse();
    svg += `<path data-source="${label}" d="M${up.join("L")}L${down.join("L")}Z"/>`;
    base = top;
  });
  const now = x(rows[rows.length - 1][0]);
  svg += `<rect class="later" x="${now}" width="${W - now}" height="${H}"/>`;
  // Faint lines at 25%, 50% and 75% of the mix, labelled in the strip to the right.
  [0.25, 0.5, 0.75].forEach((v) => {
    svg += `<line class="guide" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${W + 8}" y="${y(v) + 4}">${pct(v)}</text>`;
  });
  // "now" sits just above the top of its line, clear of the chart.
  svg += `<line x1="${now}" x2="${now}" y2="${H}"/><text class="now" x="${Math.min(Math.max(now, 14), W - 14)}" y="-7" text-anchor="middle">now</text>`;
  [["12 am", 0], ["6 am", 0.25], ["noon", 0.5], ["6 pm", 0.75], ["midnight", 1]].forEach(([l, f], i, all) => {
    const anchor = i === 0 ? "start" : i === all.length - 1 ? "end" : "middle";
    svg += `<text x="${+f * W}" y="${H + 24}" text-anchor="${anchor}">${l}</text>`;
  });

  const best = rows.reduce((a, b) => (b[1] > a[1] ? b : a));
  const worst = rows.reduce((a, b) => (b[1] < a[1] ? b : a));
  const shown = data.groups.filter((_, k) => rows.some((r) => r[2][k] > 0));
  el.innerHTML =
    `<button class="grid-close" type="button" aria-label="Close chart">×</button>` +
    `<svg viewBox="0 -20 ${W + G} ${H + 50}" role="img" aria-label="California's power mix today">${svg}</svg>` +
    `<p class="grid-legend">${shown
      .map((l) => `<span data-source="${l}"><i></i>${l} <b>${pct(rows[rows.length - 1][2][data.groups.indexOf(l)])}</b></span>`)
      .join("")}</p>` +
    `<p class="grid-day">Today so far. Cleanest at ${clock(best[0])} (${pct(best[1])}), least clean at ${clock(worst[0])} (${pct(worst[1])}).</p>`;
}

// Option A from the mockup: the AD tab icon tints from paper white (30% clean or less) to green (90% or more).
function tintIcon(clean: number) {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) return;
  const t = Math.min(1, Math.max(0, (clean - 0.3) / 0.6));
  const mixc = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  const bg = mixc([253, 252, 250], [63, 138, 85]);
  const fg = t > 0.55 ? "#fdfcfa" : "#1d1b18";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${bg}"/>` +
    `<text x="16" y="22.5" text-anchor="middle" font-family="-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-weight="600" font-size="15" fill="${fg}">AD</text></svg>`;
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
