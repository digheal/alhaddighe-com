import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";

const env = {
  SITE_PASSWORD: "letmein",
  ASSETS: { fetch: () => new Response("the site", { status: 200 }) },
};

const req = (auth) =>
  new Request("https://alhaddighe.com/", auth ? { headers: { Authorization: auth } } : {});
const basic = (user, pass) => "Basic " + btoa(`${user}:${pass}`);

test("no password sent asks for one", async () => {
  const res = await worker.fetch(req(), env);
  assert.equal(res.status, 401);
  assert.match(res.headers.get("WWW-Authenticate"), /Basic/);
});

test("wrong password is blocked", async () => {
  const res = await worker.fetch(req(basic("alhad", "nope")), env);
  assert.equal(res.status, 401);
});

test("right password shows the site, any username", async () => {
  const res = await worker.fetch(req(basic("anyone", "letmein")), env);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "the site");
});

test("password containing a colon still works", async () => {
  const res = await worker.fetch(req(basic("a", "pa:ss")), { ...env, SITE_PASSWORD: "pa:ss" });
  assert.equal(res.status, 200);
});

test("site stays locked if the secret is missing", async () => {
  const res = await worker.fetch(req(basic("a", "")), { ASSETS: env.ASSETS });
  assert.equal(res.status, 503);
});
