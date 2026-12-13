import { test, expect, type Page } from "@playwright/test";
import { PUBLIC_ROUTES, STRICT, routeStatus, firstMenuDetail } from "./routes";

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
];
const NOISE = /favicon|google\.com\/maps|maps\.googleapis|gstatic|ERR_BLOCKED|ERR_INTERNET|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION/i;

async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.max(400, Math.floor(page.viewportSize()!.height * 0.8));
  for (let y = 0; y < h; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

for (const motion of ["reduce", "no-preference"] as const) {
  test.describe(`responsive (${motion})`, () => {
    test.use({ reducedMotion: motion });

    for (const vp of VIEWPORTS) {
      // Con movimiento normal solo se verifican errores, en un viewport, para mantenerlo barato.
      if (motion === "no-preference" && vp.name !== "mobile") continue;

      for (const route of [...PUBLIC_ROUTES, "/menu/[slug]"]) {
        test(`${route} @ ${vp.width}x${vp.height}`, async ({ page, request }, testInfo) => {
          let path = route;
          if (route === "/menu/[slug]") {
            const detail = await firstMenuDetail(request);
            test.skip(!detail, "sin detalle de /menu todavía");
            path = detail!;
          } else if (route !== "/" && !STRICT) {
            test.skip((await routeStatus(request, route)) !== 200, `${route} aún no existe`);
          }

          await page.setViewportSize({ width: vp.width, height: vp.height });
          const problems: string[] = [];
          page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
          page.on("console", (m) => {
            if (m.type() === "error" && !NOISE.test(m.text() + (m.location().url ?? ""))) problems.push(`console: ${m.text()}`);
          });

          const res = await page.goto(path, { waitUntil: "networkidle" });
          expect(res?.status(), "status").toBe(200);
          await expect(page.locator("h1")).toHaveCount(1);

          await scrollThrough(page);

          const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
          expect(sw, "desbordamiento horizontal").toBeLessThanOrEqual(iw + 1);

          if (motion === "reduce") {
            const shot = await page.screenshot({ fullPage: true });
            await testInfo.attach(`${route.replace(/\W+/g, "_")}-${vp.name}`, { body: shot, contentType: "image/png" });
          }
          expect(problems, "errores de consola").toEqual([]);
        });
      }
    }
  });
}
