import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// Inspect what Next actually publishes, including code imported by shared client components.
const build = join(process.cwd(), ".next");
const pages = join(build, "server", "app");
const read = path => readFileSync(path, "utf8");

test("only the retired travel paths redirect within the demos module", () => {
  const { redirects } = JSON.parse(read(join(build, "routes-manifest.json")));
  for (const path of ["/", "/apps", "/others/travel", "/others/travel/index.html"]) {
    const match = redirects.find(rule => new RegExp(rule.regex).test(path));
    assert.equal(match?.destination, "/apps/listening", path);
    assert.equal(match.statusCode, 307);
  }
  for (const path of ["/apps/listening", "/apps/listening/audio/gate-listen.mp3", "/apps/poker", "/others", "/others/sample/index.html"]) {
    assert.ok(!redirects.some(rule => new RegExp(rule.regex).test(path)), path);
  }
  const demos = read(join(pages, "others.html"));
  assert.match(demos, /<h1>Demos<\/h1>/);
  assert.match(demos, /noindex, nofollow/);
  assert.doesNotMatch(demos, /id="module-drawer"|personal\.svg/);
});

test("Others links to the party without publishing the private invitation or inline photos", () => {
  const href = "/others/new-year-2027/index.html";
  assert.ok(read(join(pages, "others.html")).includes(`href="${href}"`));
  const party = read(join(process.cwd(), "public", href));
  assert.match(party, /<title>一起到零点 · 2027 跨年晚会<\/title>/);
  assert.match(party, /<h1>一起到零点<\/h1>/);
  assert.match(party, /noindex, nofollow/);
  assert.doesNotMatch(party, /#album=|data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]{100}/i);
});

test("the homepage routes to independent sections without embedding their contents", () => {
  const personal = read(join(pages, "me.html"));
  const career = read(join(pages, "career.html"));
  const contact = read(join(pages, "contact.html"));
  for (const html of [personal, career, contact]) assert.ok(html.includes("noindex, nofollow"));
  for (const path of ["/apps/listening", "/lab", "/career", "/others", "/contact"]) assert.ok(personal.includes(`href="${path}"`));
  assert.doesNotMatch(personal, /href="\/blog|生活与兴趣|\/apps\/poker|Tune In|mailto:|feishu\.cn\/invitation|weixin:|id="experience"/);
  for (const href of ["mailto:burenhao@gmail.com", "https://github.com/daniel-bu-98", "https://www.feishu.cn/invitation/", "weixin://"]) {
    assert.ok(contact.includes(`href="${href}`), href);
  }
  assert.doesNotMatch(contact, /href="\/(me|lab|career|apps)"/);
  assert.doesNotMatch(career, /href="\/(me|contact)"|feishu\.cn\/invitation|weixin:/);
  // Cloudflare replaces the address with a text node, leaving trailing spaces in separate nodes.
  for (const html of [career, contact]) {
    assert.match(html, /href="mailto:burenhao@gmail\.com">burenhao@gmail\.com<svg/);
  }
  assert.match(career, /href="\/ai-data-engine"/);
  assert.match(career, /Mountain driving/);
  assert.match(career, /AI-assisted scenario mining/);
});

test("the catalog only lists public products and the standalone player has no preview step", () => {
  const apps = read(join(pages, "apps.html"));
  assert.match(apps, /遇见/);
  assert.doesNotMatch(apps, /Tune In|即将推出/);
  assert.match(apps, /href="\/apps\/listening"/);
  const campus = read(join(process.cwd(), "public/apps/listening/index.html"));
  assert.match(campus, /<base href="\/apps\/listening\/">/);
  assert.match(campus, /name="feedback" content="\/api\/listening\/feedback"/);
  assert.doesNotMatch(campus, /inbox|localhost|127\.0\.0\.1|@gmail\.com/);
  assert.doesNotMatch(apps, /试听英语对话|进入故事|德州扑克|\/apps\/poker|\/blog|RSI|自进化/);
  for (const route of ["apps/poker", "blog", "ai-data-engine"]) assert.ok(read(join(pages, `${route}.html`)));
});

test("the sidebar exposes the full directory only on the personal page, with working in-page links elsewhere", () => {
  for (const route of ["me", "career", "blog", "ai-data-engine", "lab"]) {
    const html = read(join(pages, `${route}.html`));
    const drawer = html.match(/<dialog\b[^>]*id="module-drawer"[^>]*>(.*?)<\/dialog>/s)?.[1];
    assert.ok(drawer, `Missing sidebar on ${route}`);
    const links = [...drawer.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    for (const href of links.filter(href => href.startsWith("#"))) {
      assert.ok(html.includes(`id="${href.slice(1)}"`), `${route}: ${href}`);
    }
    if (route === "me") assert.deepEqual(links, ["#top", "/apps/listening", "/lab", "/career", "/others", "/contact"]);
    if (route === "career") assert.ok(links.includes("#experience"));
    if (route === "lab") assert.deepEqual(links, ["#top", "#growth", "#rsi"]);
    if (route === "ai-data-engine") assert.ok(links.includes("#chapter-1"));
  }
});

test("public sections exclude personal contacts, resume links and profile previews", () => {
  const routes = readdirSync(pages, { recursive: true }).filter(file => /^(apps|lab|blog|ai-data-engine|others|s)(\/.*)?\.html$/.test(file));
  assert.ok(routes.includes("apps.html"));
  for (const route of routes) {
    const html = read(join(pages, route));
    const files = [html];
    for (const [, script] of html.matchAll(/<script\b[^>]*src="\/_next\/(static\/chunks\/[^"?]+\.js)/g)) {
      files.push(read(join(build, script)));
    }
    assert.ok(files.length > 1, `No client scripts found for ${route}`);
    for (const content of files) {
      const contact = /@gmail\.com|weixin:\/\/|feishu\.cn\/invitation|\/profile\/bu-renhao|\/opengraph-image\.png|["']\/(me|career|contact)\\?["'#/?]/i;
      assert.ok(!contact.test(content), `Personal content found in ${route}`);
      if (/^(apps|others|s)[./]/.test(route)) {
        assert.ok(!/BU Renhao|Renhao Bu|卜仁豪|元戎启行|腾讯地图|理想汽车|博世/.test(content), `Identity found in ${route}`);
      }
    }
  }
});
