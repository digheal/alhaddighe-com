import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { parseFuelMix } from "../src/worker.js";

// Shaped like CAISO's file: the day's 5 minute rows, with later rows still blank.
const csv = [
  "Time,Solar,Wind,Geothermal,Biomass,Biogas,Small hydro,Coal,Nuclear,Natural gas,Large hydro,Batteries,Imports,Other",
  "13:05,9000,1000,800,300,100,200,0,2200,4000,1500,500,2000,0",
  "13:10,10000,1000,800,300,100,200,0,2200,3500,1500,-400,2000,0",
  "13:15,,,,,,,,,,,,,",
].join("\n");

test("uses the last filled row and counts clean sources", () => {
  const mix = parseFuelMix(csv);
  assert.equal(mix.time, "13:10");
  // total ignores negative batteries: 10000+1000+800+300+100+200+2200+3500+1500+2000 = 21600
  // clean: 10000+1000+800+300+100+200+2200+1500 = 16100
  assert.equal(mix.clean, Math.round((16100 / 21600) * 1000) / 1000);
  assert.equal(mix.top, "Solar");
  assert.ok(!mix.mix.some((g) => g.label === "Batteries"), "charging batteries are left out");
  // The day so far: both filled rows, in time order, with shares in the same order as groups.
  assert.deepEqual(mix.today.map((r) => r[0]), ["13:05", "13:10"]);
  assert.equal(mix.today[1][2][mix.groups.indexOf("Solar")], Math.round((10000 / 21600) * 1000) / 1000);
});

test("handles the column names gridstatus shows too", () => {
  const alt = "Time,Interval Start,Interval End,Solar,Natural Gas\n09:00,2026-12-10 09:00:00-08:00,2026-12-10 09:05:00-08:00,300,700";
  const mix = parseFuelMix(alt);
  assert.equal(mix.clean, 0.3);
  assert.equal(mix.top, "Natural gas");
});

test("returns null for an empty file", () => {
  assert.equal(parseFuelMix("Time,Solar\n12:00,"), null);
});

test("/api/grid answers with JSON, other paths go to the site files", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(csv);
  try {
    const env = { ASSETS: { fetch: () => new Response("page") } };
    const ctx = { waitUntil() {} };
    const res = await worker.fetch(new Request("https://alhaddighe.com/api/grid"), env, ctx);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).top, "Solar");
    const page = await worker.fetch(new Request("https://alhaddighe.com/anything"), env, ctx);
    assert.equal(await page.text(), "page");
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("a CAISO failure gives a 503 the page can hide quietly", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("nope", { status: 500 });
  try {
    const res = await worker.fetch(new Request("https://alhaddighe.com/api/grid"), {}, { waitUntil() {} });
    assert.equal(res.status, 503);
  } finally {
    globalThis.fetch = realFetch;
  }
});
