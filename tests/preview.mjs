import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { chromium } from "playwright-core";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

export const base = "http://127.0.0.1:3198";

// Keep test rooms out of both the development database and hosted services.
export async function preview(run) {
  const data = await mkdtemp(join(tmpdir(), "portfolio-check-"));
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3198"], {
    env: { ...process.env, WORKFLOW_TARGET_WORLD: "local", WORKFLOW_LOCAL_DATA_DIR: data,
      WORKFLOW_LOCAL_BASE_URL: base, WORKFLOW_LOCAL_ANALYTICS: "0" },
    stdio: ["ignore", "ignore", "inherit"],
  });
  const exited = once(server, "exit");
  let browser;
  try {
    for (let i = 0; i < 50; i++) {
      await wait(100);
      if (server.exitCode !== null) throw Error("Local preview failed to start on port 3198");
      if ((await fetch(base + "/apps", { method: "HEAD" }).catch(() => null))?.ok) {
        browser = await chromium.launch({ channel: "chrome" });
        console.log("Chrome", browser.version());
        return await run(browser);
      }
    }
    throw Error("Local preview timed out");
  } finally {
    await browser?.close();
    server.kill();
    await exited;
    await rm(data, { recursive: true, force: true });
  }
}
