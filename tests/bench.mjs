// Optional local production benchmark: run after `npm run build` with Playwright and Chrome.
import assert from 'node:assert/strict';
import { base, preview } from './preview.mjs';

async function sample(browser, path, desktop) {
  const page = await browser.newPage(desktop ? { viewport: {width: 1440, height: 900} } : {
    viewport: {width: 390, height: 844}, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  });
  const client = await page.context().newCDPSession(page);
  await client.send('Performance.enable');
  const metrics = async () => Object.fromEntries((await client.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  await page.addInitScript(() => {
    new PerformanceObserver(entries => { window.lcp = entries.getEntries().at(-1).startTime; })
      .observe({type:'largest-contentful-paint', buffered:true});
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.status()); });
  try {
    await page.goto(base + path, {waitUntil:'networkidle'});
    const result = await page.evaluate(() => {
      const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
      const kb = items => Math.round(items.reduce((sum, r) => sum + r.encodedBodySize, 0) / 1024);
      return {
        requests:entries.length, KiB:kb(entries), jsKiB:kb(entries.filter(r => r.name.includes('.js'))),
        prefetchKiB:kb(entries.filter(r => r.name.includes('_rsc='))), LCPms:Math.round(window.lcp),
      };
    });
    const start = await metrics();
    result.taskMs = Math.round(start.TaskDuration * 1000);
    if (path === '/me') {
      for (let i = 0; i < 10; i++) {
        await page.locator('.motion').click();
        await page.waitForFunction(paused => document.querySelector('.motion').title.includes(paused ? '播放' : '暂停'), i % 2 === 0);
      }
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      result.toggle10TaskMs = Math.round(((await metrics()).TaskDuration - start.TaskDuration) * 1000);
    }
    assert.deepEqual(errors, [], path);
    return result;
  } finally { await page.close(); }
}

await preview(async browser => {
  for (const path of ['/apps', '/me', '/career', '/blog', '/ai-data-engine', '/apps/poker', '/lab']) {
    for (const desktop of [false, true]) {
      await sample(browser, path, desktop); // warm the server image cache, not the browser cache
      const runs = [];
      for (let i=0; i<3; i++) runs.push(await sample(browser, path, desktop));
      const median = Object.fromEntries(Object.keys(runs[0]).map(key => [key, runs.map(r => r[key]).sort((a,b) => a-b)[1]]));
      console.log(path, desktop ? 1440 : 390, JSON.stringify(median));
    }
  }
});
