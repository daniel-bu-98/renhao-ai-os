import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// Inspect what Next actually publishes, including code imported by shared client components.
const build = join(process.cwd(), ".next");
const pages = join(build, "server", "app");
const read = path => readFileSync(path, "utf8");

test("root and retired travel links go to the product directory", () => {
  const { redirects } = JSON.parse(read(join(build, "routes-manifest.json")));
  for (const path of ["/", "/others", "/others/travel", "/others/travel/index.html"]) {
    const match = redirects.find(rule => new RegExp(rule.regex).test(path));
    assert.equal(match?.destination, "/apps", path);
  }
});

test("the personal and career pages are unlisted and only the personal page links out to both spaces", () => {
  const personal = read(join(pages, "me.html"));
  const career = read(join(pages, "career.html"));
  for (const html of [personal, career]) assert.ok(html.includes("noindex, nofollow"));
  for (const path of ["/apps", "/career", "/blog", "/lab"]) assert.ok(personal.includes(`href="${path}"`));
  assert.ok(!career.includes('href="/me'));
  assert.ok(!personal.includes('id="experience"'));
});

test("the sidebar exposes the full directory only on the personal page, with working in-page links elsewhere", () => {
  for (const route of ["me", "career", "apps", "blog", "ai-data-engine", "lab"]) {
    const html = read(join(pages, `${route}.html`));
    const drawer = html.match(/<dialog\b[^>]*id="module-drawer"[^>]*>(.*?)<\/dialog>/s)?.[1];
    assert.ok(drawer, `Missing sidebar on ${route}`);
    const links = [...drawer.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    for (const href of links.filter(href => href.startsWith("#"))) {
      assert.ok(html.includes(`id="${href.slice(1)}"`), `${route}: ${href}`);
    }
    if (route === "me") assert.deepEqual(links, ["#top", "/career", "/apps", "/blog", "/lab"]);
    if (route === "career") assert.ok(links.includes("#experience"));
    if (route === "lab") assert.deepEqual(links, ["#top", "#growth", "#rsi"]);
    if (route === "ai-data-engine") assert.ok(links.includes("#chapter-1"));
    if (route === "apps") assert.deepEqual(links, ["#top", "/apps/poker"]);
  }
});

test("public sections exclude personal contacts, resume links and profile previews", () => {
  const routes = readdirSync(pages, { recursive: true }).filter(file => /^(apps|lab|blog|ai-data-engine|s)(\/.*)?\.html$/.test(file));
  assert.ok(routes.includes("apps.html"));
  for (const route of routes) {
    const html = read(join(pages, route));
    const files = [html];
    for (const [, script] of html.matchAll(/<script\b[^>]*src="\/_next\/(static\/chunks\/[^"?]+\.js)/g)) {
      files.push(read(join(build, script)));
    }
    assert.ok(files.length > 1, `No client scripts found for ${route}`);
    for (const content of files) {
      const contact = /@gmail\.com|weixin:\/\/|feishu\.cn\/invitation|\/profile\/bu-renhao|\/opengraph-image\.png|["']\/(me|career)\\?["'#/?]/i;
      assert.ok(!contact.test(content), `Personal content found in ${route}`);
      if (/^(apps|s)[./]/.test(route)) {
        assert.ok(!/BU Renhao|卜仁豪|元戎启行|腾讯地图|理想汽车|博世/.test(content), `Identity found in ${route}`);
      }
    }
  }
});
