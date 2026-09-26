import { test, expect } from "@playwright/test";

/** TC-16 — troncamento del riassunto. Gira su una copia di test dell'itinerario
 *  (3 attività `visita` aggiunte al 29/12), servita su UAT_FIXTURE_URL. */
const base = process.env.UAT_FIXTURE_URL;
test.skip(!base, "fixture non disponibile: impostare UAT_FIXTURE_URL");

test("TC-16 — 3 voci e +K altre, senza scroll orizzontale", async ({ page }) => {
  await page.goto(`${base}/giorni`);
  const a = page.locator("main ol > li > article").nth(3);
  await expect(a).toContainText("Giorno 4 ·");
  const dd = a.locator("dl > div").filter({ has: page.locator("dt", { hasText: "Attività" }) }).locator("dd");
  const voci = dd.locator("p.truncate");
  await expect(voci).toHaveCount(3);
  await expect(dd).toContainText("+2 altre");
  const overflow = await voci.first().evaluate((e) => e.scrollWidth > e.clientWidth);
  expect(overflow, "il titolo lungo è troncato").toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `tests/uat/report/screens/TC-16-troncamento-${test.info().project.name}.png` });
});
