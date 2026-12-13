import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { routeStatus, STRICT } from "./routes";

const ADMIN = { email: "admin@rosinelda.ec", password: "Rosinelda2026!" };
const PUBLIC = ["/", "/menu", "/login", "/sabores", "/visitanos"];
const OPTIONAL = new Set(["/sabores", "/menu", "/visitanos"]);

async function audit(page: import("@playwright/test").Page, label: string) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  if (results.violations.length) {
    const summary = results.violations
      .map((v) => `  [${v.impact}] ${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)
      .join("\n");
    console.log(`axe ${label}\n${summary}`);
  }
  expect(
    blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 5).join(" | ")}`),
    `Violaciones serious/critical en ${label}`,
  ).toEqual([]);
}

for (const scheme of ["light", "dark"] as const) {
  test.describe(`a11y ${scheme}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });

    for (const path of PUBLIC) {
      test(`${path}`, async ({ page, request }) => {
        if (OPTIONAL.has(path) && !STRICT) {
          test.skip((await routeStatus(request, path)) !== 200, `${path} aún no existe`);
        }
        const res = await page.goto(path, { waitUntil: "networkidle" });
        expect(res?.status()).toBe(200);
        await audit(page, `${path} (${scheme})`);
      });
    }

    test("/panel/dashboard (admin)", async ({ browser, playwright, baseURL }) => {
      const api = await playwright.request.newContext({ baseURL });
      const login = await api.post("/api/auth/login", { data: ADMIN });
      expect(login.ok(), "login admin").toBeTruthy();
      const storageState = await api.storageState();
      await api.dispose();
      const context = await browser.newContext({ storageState, baseURL, colorScheme: scheme, reducedMotion: "reduce" });
      const page = await context.newPage();
      const res = await page.goto("/panel/dashboard", { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      expect(page.url()).toContain("/panel/dashboard");
      await audit(page, `/panel/dashboard (${scheme})`);
      await context.close();
    });
  });
}
