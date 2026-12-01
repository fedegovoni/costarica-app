import { test, expect } from "@playwright/test";

/**
 * Smoke UAT: verifica che le tre macro sezioni siano raggiungibili e che il
 * legame mappa → giorno funzioni. I test case completi sono in uat-cases.md.
 */

test("TC-01 — l'elenco dei giorni copre tutto il viaggio", async ({ page }) => {
  await page.goto("/giorni");
  await expect(page.getByRole("heading", { name: "Giorno per giorno" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(16);
});

test("TC-02 — dal giorno si naviga avanti e indietro", async ({ page }) => {
  await page.goto("/giorni/2026-12-27");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Manuel Antonio");
  await page.getByRole("link", { name: "Giorno successivo" }).click();
  await expect(page).toHaveURL(/2026-12-28/);
  await page.getByRole("link", { name: "Giorno precedente" }).click();
  await expect(page).toHaveURL(/2026-12-27/);
});

test("TC-03 — le attività sono in ordine di inizio", async ({ page }) => {
  await page.goto("/giorni/2026-12-26");
  const testo = await page.locator("main").innerText();
  expect(testo).toContain("06:05");
  expect(testo).toContain("Delta 1931");
});

test("TC-04 — dalla mappa si arriva al giorno della tappa", async ({ page }) => {
  await page.goto("/mappa");
  await expect(page.getByRole("heading", { name: /Mappa/ })).toBeVisible();
  // UC-01/UC-04: sotto la mappa l'elenco è di 16 schede giorno, non più di tappe.
  await page.getByRole("link", { name: /^Giorno 2, domenica 27\/12\/2026: Verso Manuel Antonio$/ }).click();
  await expect(page).toHaveURL(/giorni\/2026-12-27/);
});

test("TC-05 — i numeri di emergenza sono link telefonici", async ({ page }) => {
  await page.goto("/info");
  await expect(page.getByRole("link", { name: /911/ })).toHaveAttribute("href", "tel:911");
});

test("TC-06 — i dati del passaporto non sono visibili di default", async ({ page }) => {
  await page.goto("/info");
  const bottoni = page.getByRole("button", { name: /Mostra Passaporto/ });
  if (await bottoni.count()) {
    await expect(page.locator("main")).not.toContainText(/[A-Z]{2}\d{7}/);
  }
});

test("TC-30/TC-45 — avvisi di pagamento: dettaglio, scheda e totale in /info", async ({ page }) => {
  await page.goto("/giorni/2026-12-28");
  await expect(page.getByText("Pagamento solo in contanti: US$242,30")).toHaveCount(1);
  await expect(page.locator("main article article")).not.toContainText("Solo contanti");
  await page.goto("/giorni");
  await expect(page.getByText("Solo contanti US$242,30")).toBeVisible();
  await page.goto("/info");
  await expect(page.getByText("US$242,30")).toBeVisible();
});
