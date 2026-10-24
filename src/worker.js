// Password lock for the site while it's being built.
// Every request comes through here first (see run_worker_first in wrangler.jsonc).
// The password lives in a Cloudflare secret named SITE_PASSWORD. Any username works.
// To launch publicly, delete this file and the "main" line in wrangler.jsonc.

export default {
  async fetch(request, env) {
    if (!env.SITE_PASSWORD) {
      return new Response("Site password not set yet.", { status: 503 });
    }

    const header = request.headers.get("Authorization") || "";
    if (header.startsWith("Basic ")) {
      const decoded = atob(header.slice(6));
      const password = decoded.slice(decoded.indexOf(":") + 1);
      if (password === env.SITE_PASSWORD) {
        return env.ASSETS.fetch(request);
      }
    }

    return new Response("Password required.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="alhaddighe.com", charset="UTF-8"' },
    });
  },
};
