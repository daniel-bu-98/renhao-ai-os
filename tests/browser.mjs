import assert from "node:assert/strict";
import { base, preview } from "./preview.mjs";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const drawer = page => button(page, "打开侧边栏").click();
const route = (page, path) => page.goto(base + path, { waitUntil: "networkidle" });
const errors = [];

async function open(browser, width, reducedMotion = "no-preference") {
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 640 : 844 },
    isMobile: width < 600, hasTouch: width < 600, reducedMotion });
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => errors.push(error.name));
  return page;
}

async function layout(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('a[href^="#"]')].every(link => document.getElementById(link.hash.slice(1)))));
}

async function website(browser, width) {
  const reduced = width === 320;
  const page = await open(browser, width, reduced ? "reduce" : "no-preference");
  await route(page, "/");
  await layout(page);
  assert.ok(await page.evaluate(() => document.images.length >= 2 && [...document.images].every(img => img.naturalWidth > 0)));
  assert.ok(await page.evaluate(() => performance.getEntriesByType("resource").every(r => !r.name.includes("_rsc="))));
  assert.equal(new URL(page.url()).pathname, "/apps/listening");
  assert.equal(await page.locator("header .brand").textContent(), "遇见");
  assert.equal(await page.locator('#module-drawer, a[href="/me"],a[href="/career"],a[href="/apps/poker"]').count(), 0);
  assert.ok(await page.locator('[data-action="begin"]').isVisible());
  await page.reload();
  await page.locator('[data-action="begin"]').click();
  await page.waitForSelector('.clip.playing .past');
  await layout(page);
  await route(page, "/me");
  await layout(page);
  const sections = page.getByRole("navigation", { name: "Explore" });
  assert.ok(await sections.isVisible());
  assert.deepEqual(await sections.getByRole("link").allTextContents(), ["Products", "Studio", "Work", "Others", "Contact"]);
  assert.equal(await page.locator('.intro .byline').textContent(), 'Renhao Bu');
  assert.equal(await page.locator('.intro h1').textContent(), 'The world is still unfolding.');
  assert.equal(await page.locator('.intro p').textContent(), 'Building AI products for everyday life.');
  assert.equal(await page.locator('.intro img, .intro a').count(), 0);
  assert.doesNotMatch(await page.locator('main').innerText(), /Tune In|Now building/i);
  assert.ok(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1));
  assert.equal(await page.locator('a[href="/blog"]').count(), 0);
  const terrain = page.locator(".terrain canvas");
  assert.ok(await terrain.evaluate(el => el.getBoundingClientRect().height <= innerHeight * .25));
  const snapshot = () => terrain.evaluate(el => {
    const sample = document.createElement("canvas");
    sample.width = 120;
    sample.height = 60;
    sample.getContext("2d").drawImage(el, 0, 0, sample.width, sample.height);
    return sample.toDataURL();
  });
  const moving = async () => {
    const before = await snapshot();
    await page.waitForTimeout(300);
    return await snapshot() !== before;
  };
  assert.equal(await moving(), !reduced);
  await page.locator(".motion").click();
  await page.waitForTimeout(100);
  assert.equal(await moving(), reduced);
  assert.ok(await terrain.evaluate(el => {
    const pixels = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
    const bounds = el.getBoundingClientRect();
    const copyBottom = document.querySelector(".intro p").getBoundingClientRect().bottom;
    let blue = 0, orange = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 100) continue;
      if (bounds.top + Math.floor(i / 4 / el.width) * bounds.height / el.height < copyBottom) return false;
      if (pixels[i + 2] - pixels[i] > 70) blue++;
      if (pixels[i] - pixels[i + 2] > 120) orange++;
    }
    return blue > 1000 && orange > 100;
  }));
  await sections.getByRole("link", { name: "Others" }).click();
  await page.waitForURL(base + "/others");
  await layout(page);
  assert.equal(await page.locator("main h1").textContent(), "Demos");
  await button(page, "切换到中文").click();
  assert.equal(await page.locator("main h1").textContent(), "临时演示");
  await drawer(page);
  assert.equal(await page.locator('#module-drawer a[aria-current="page"]').textContent(), "其他");
  await page.click('#module-drawer a[href="/me"]');
  await page.waitForURL(base + "/me");
  await button(page, "Switch to English").click();
  await sections.getByRole("link", { name: "Contact" }).click();
  await page.waitForURL(base + "/contact");
  await layout(page);
  assert.equal(await page.locator("main a").count(), 4);
  await button(page, "切换到中文").click();
  await button(page, "复制微信号").waitFor();
  await page.reload();
  await button(page, "复制微信号").waitFor();
  await page.getByRole("link", { name: "Renhao Bu" }).click();
  await page.waitForURL(base + "/me");
  const chinese = page.getByRole("navigation", { name: "个人空间" });
  assert.equal(await page.locator(".intro .byline").textContent(), "卜仁豪");
  assert.equal(await page.locator(".intro h1").textContent(), "世界，仍在展开。");
  assert.equal(await page.locator(".intro p").textContent(), "用 AI，创造新的生活与工作方式。");
  assert.deepEqual(await chinese.getByRole("link").allTextContents(), ["产品", "实验室", "职业", "其他", "联系"]);
  if (width === 390) await page.setViewportSize({ width: 375, height: 667 });
  assert.ok(await page.locator(".intro h1").evaluate(el =>
    el.getBoundingClientRect().height <= parseFloat(getComputedStyle(el).lineHeight) + 1), "Keep the Chinese headline on one line");
  if (width === 390) await page.setViewportSize({ width, height: 844 });
  await chinese.getByRole("link", { name: "产品" }).click();
  await page.waitForURL(base + "/apps/listening");
  await page.locator('[data-action="begin"]').waitFor();
  assert.equal(await page.evaluate(() => performance.getEntriesByType("navigation")[0].redirectCount), 0);
  await page.goBack();
  await page.waitForURL(base + "/me");
  await chinese.waitFor();
  await page.keyboard.press("Control+k");
  await page.locator("#module-drawer[open]").waitFor();
  assert.deepEqual(await page.locator("#module-drawer nav a").allTextContents(), ["首页", "产品", "实验室", "职业", "其他", "联系"]);
  await page.click('#module-drawer a[href="/career"]');
  await page.waitForURL(base + "/career");
  await button(page, "Switch to English").waitFor();
  await layout(page);
  assert.deepEqual(await page.locator(".experience h3").allTextContents(), ["元戎启行", "博世", "理想汽车", "腾讯地图"]);
  await page.locator(".project summary").first().click();
  assert.match(await page.locator(".project[open]").innerText(), /后处理/);
  await button(page, "Switch to English").click();
  assert.match(await page.locator(".project[open]").innerText(), /post-processing/);
  await layout(page);
  await button(page, "切换到中文").click();
  await drawer(page);
  await page.click('#module-drawer a[href="#projects"]');
  await page.locator(".work-action").first().click();
  await button(page, "放大").click();
  assert.equal(await page.locator("dialog[open] output").textContent(), "125%");
  await page.keyboard.press("Escape");
  await page.locator(".essay").click();
  await page.waitForURL(base + "/ai-data-engine");
  await route(page, "/blog");
  await page.click(".story");
  await page.waitForURL(base + "/ai-data-engine");
  await layout(page);
  for (const n of [5, 3, 1]) {
    await drawer(page);
    await page.click(`#module-drawer a[href="#chapter-${n}"]`);
    await page.waitForFunction(n => {
      const y = document.getElementById(`chapter-${n}`).getBoundingClientRect().top;
      return y >= 56 && y < 100;
    }, n);
    await page.waitForTimeout(250);
    const top = await page.locator(`#chapter-${n}`).evaluate(el => el.getBoundingClientRect().top);
    assert.ok(top >= 56 && top < 100, `Chapter ${n} shifted after layout`);
  }
  await drawer(page);
  await page.click('#module-drawer a[href="/lab"]');
  await page.waitForURL(base + "/lab");
  await layout(page);
  await button(page, "Switch to English").waitFor();
  assert.equal(await page.locator("h1").textContent(), "创造本身，能否进化？");
  await button(page, "Switch to English").click();
  assert.equal(await page.locator("h1").textContent(), "Can creation itself evolve?");
  await layout(page);
  await button(page, "切换到中文").click();
  await page.click('main a[href="#growth"]');
  await page.waitForFunction(() => Math.abs(document.getElementById("growth").getBoundingClientRect().top) < 1);
  const treePixels = () => page.locator("#growth canvas").evaluate(el => {
    const data = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
    let filled = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++;
    return filled;
  });
  const sprout = await treePixels();
  assert.ok(sprout > 0);
  assert.deepEqual(await page.locator("#growth h2").allTextContents(), ["Define.", "Explore.", "Iterate.", "Evolve."]);
  assert.equal(await button(page, "播放生长过程").count(), reduced ? 0 : 1);
  const ink = [];
  for (const name of ["探索", "迭代", "进化"]) {
    await Promise.all([
      page.waitForFunction(() => new Promise(resolve => document.addEventListener("scrollend", () => resolve(true), { once: true }))),
      button(page, name).click(),
    ]);
    await page.locator(`#growth nav button[aria-label="${name}"][aria-current="step"]`).waitFor();
    ink.push(await treePixels());
  }
  const [branches, crown, emblem] = ink;
  assert.ok(branches > sprout && crown > branches && crown > sprout * 5);
  assert.ok(emblem > sprout * 5 && emblem < crown);
  await layout(page);
  await page.locator("#rsi").scrollIntoViewIfNeeded();
  assert.equal(await page.locator("#rsi h2").textContent(), "让每一次创造，改变下一次创造的方式。");
  await page.click('footer a[href="#top"]');
  await page.waitForFunction(() => scrollY === 0);
  await drawer(page);
  await button(page, "隐藏跨页入口").click();
  await route(page, "/apps");
  assert.equal(page.url(), base + "/apps/listening");
  assert.equal(await page.locator('a[href="/me"],a[href="/career"],a[href="/contact"]').count(), 0);
  await page.close();
  console.log("PASS site", width);
}

async function preferences(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  context.setDefaultTimeout(8000);
  const first = await context.newPage();
  const second = await context.newPage();
  await route(first, "/me");
  await route(second, "/others");
  assert.equal(new URL(second.url()).pathname, "/others");
  assert.equal(await second.locator('#module-drawer, a[href="/me"], a[href="/career"]').count(), 0);
  await route(second, "/blog");
  assert.equal(await second.locator('a[href="/me"]').count(), 0);
  await button(first, "Switch to dark mode").click();
  await button(second, "切换到浅色模式").click();
  await button(first, "Switch to dark mode").waitFor();
  await route(second, "/contact");
  assert.equal(await second.locator('#module-drawer, a[href="/me"]').count(), 0);
  await button(first, "切换到中文").click();
  await button(second, "复制微信号").waitFor();
  await button(second, "Switch to English").click();
  await button(first, "Switch to dark mode").waitFor();
  await route(first, "/me#contact");
  await first.waitForURL(base + "/contact");
  await context.close();

  const page = await open(browser, 390);
  await page.addInitScript(() => {
    for (const key of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, key, { get() { throw new DOMException("Storage disabled"); } });
    }
  });
  await route(page, "/me");
  await button(page, "切换到中文").click();
  await button(page, "切换到深色模式").click();
  await page.keyboard.press("Control+k");
  await page.click('#module-drawer a[href="/career"]');
  await page.waitForURL(base + "/career");
  await button(page, "切换到浅色模式").waitFor();
  await drawer(page);
  await page.locator('#module-drawer a[href="/me"]').waitFor();
  await page.click('#module-drawer a[href="/apps/listening"]');
  await page.waitForURL(base + "/apps/listening");
  await page.locator('[data-action="begin"]').waitFor();
  await page.close();
  console.log("PASS synchronized appearance, per-tab directory and disabled storage");
}

async function play(browser) {
  const a = await open(browser, 1440), b = await open(browser, 390);
  const lobby = "/apps/poker?river=v1";
  await route(a, lobby);
  await route(b, lobby);
  // The second player uses the previous polling contract, without opting into 204s.
  await b.route("**/api/poker", route => {
    const payload = route.request().postDataJSON();
    delete payload.minimal;
    return route.continue({ postData: JSON.stringify(payload) });
  });
  await a.getByLabel("昵称").fill("甲");
  await button(a, "创建私人牌桌").click();
  await a.waitForSelector("#room", { timeout: 20000 });
  const room = await a.locator("#room").evaluate(el => el.textContent.replace(/\D/g, ""));
  assert.ok(/^[1-9]\d{5}$/.test(room));
  const idle = a.waitForResponse(r => r.url().endsWith("/api/poker") && r.status() === 204, { timeout: 21000 });
  assert.equal((await (await idle).body()).length, 0);
  await button(b, "加入房间").click();
  await b.getByLabel("昵称").fill("乙");
  await b.getByLabel("房间号").fill(room);
  await button(b, "申请加入").click();
  await a.click(".requests");
  await button(a, "同意").click();
  await button(a, "关闭").click();
  await b.waitForSelector("#room");
  const legacy = await b.waitForResponse(r => r.url().endsWith("/api/poker"), { timeout: 21000 });
  assert.equal(legacy.status(), 200);
  assert.ok((await legacy.json()).members.length === 2);
  await button(a, "开始发牌").click();
  for (const p of [a, b]) {
    await p.waitForSelector(".south .card.reveal");
    assert.equal(await p.locator(".north .card.back").count(), 2);
    await layout(p);
  }
  await a.click("#call");
  await b.waitForSelector("#call");
  await b.reload();
  await b.click("#fold");
  await button(a, "下一手").waitFor();
  for (const p of [b, a]) {
    await button(p, "离开牌桌").click();
    await button(p, "确认离开").click();
    await button(p, "创建私人牌桌").waitFor();
    assert.equal(new URL(p.url()).search, "?river=v1");
    await p.close();
  }
  console.log("PASS two local players, idle sync, approval, deal, reload, play and leave");
}

await preview(async browser => {
  await preferences(browser);
  for (const width of [390, 1440, 320, 820]) await website(browser, width);
  await play(browser);
  assert.deepEqual(errors, []);
});
