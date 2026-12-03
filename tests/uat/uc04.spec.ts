import { test, expect, type Page, type Locator } from "@playwright/test";
import itinerary from "../../content/itinerary.json" with { type: "json" };

/**
 * UAT UC-04 (TC-10–TC-19) e Mappa UC-01 (TC-20–TC-29). Nessuno screenshot di /info.
 * Screenshot in tests/uat/report/screens/ (png in .gitignore).
 */
const SHOT = "tests/uat/report/screens";
const shot = (page: Page, nome: string) =>
  page.screenshot({ path: `${SHOT}/${nome}-${test.info().project.name}.png`, fullPage: false });

const scheda = (page: Page, n: number) =>
  page.locator("article").filter({ hasText: new RegExp(`Giorno ${n}( di 16)? · `) }).first();
const riga = (a: Locator, etichetta: string) =>
  a.locator("dl > div").filter({ has: a.page().locator("dt", { hasText: etichetta }) }).locator("dd");

const noScrollOrizzontale = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

// Tutti i riferimentoPrenotazione presenti nei dati.
const riferimenti: string[] = [];
JSON.stringify(itinerary, (k, v) => {
  if (k === "riferimentoPrenotazione" && typeof v === "string" && v) riferimenti.push(v);
  return v;
});
const PARTECIPANTI = ["Balboni", "Govoni", "Bretta", "Sambri", "Nicola", "Federico", "Valeria", "Giulia"];

// ---------------------------------------------------------------- UC-04

test("TC-10 — 16 schede complete in /giorni", async ({ page }) => {
  await page.goto("/giorni");
  const schede = page.locator("main ol > li > article");
  await expect(schede).toHaveCount(16);
  for (let i = 0; i < 16; i++) {
    const a = schede.nth(i);
    await expect(a).toContainText(new RegExp(`Giorno ${i + 1} · (lun|mar|mer|gio|ven|sab|dom) \\d{2}/\\d{2}/\\d{4}`));
    expect(await a.locator("p").first().innerText()).toContain(
      itinerary.days[i].data.split("-").reverse().join("/"),
    );
    for (const e of ["Pernottamento", "Spostamento", "Attività"]) {
      expect((await riga(a, e).innerText()).trim().length, `giorno ${i + 1} riga ${e}`).toBeGreaterThan(0);
    }
    const pern = await riga(a, "Pernottamento").innerText();
    expect(pern).toMatch(/Da prenotare|Confermato|Prenotato|Nessun pernottamento|Proposta/i);
  }
  await expect(page.getByText("sab 26/12/2026")).toBeVisible();
  await noScrollOrizzontale(page);
  await shot(page, "TC-10-giorni");
});

test("TC-11 — 29/12 spostamento con tappe intermedie e mezzi", async ({ page }) => {
  await page.goto("/giorni");
  const s = riga(scheda(page, 4), "Spostamento");
  const testo = await s.innerText();
  expect(testo).toMatch(/Bahía Drake\s*→\s*(verso\s*)?Dominical \/ Dominicalito \/ Uvita/);
  expect(testo).toContain("via Sierpe");
  for (const m of ["auto", "barca"]) {
    const mezzo = s.locator("span", { hasText: new RegExp(`^${m}$`) });
    await expect(mezzo).toBeVisible();
    await expect(mezzo.locator("svg")).toHaveCount(1);
  }
  await scheda(page, 4).scrollIntoViewIfNeeded();
  await shot(page, "TC-11-scheda-29-12");
});

test("TC-12 — 28/12 nessuno spostamento", async ({ page }) => {
  await page.goto("/giorni");
  await expect(riga(scheda(page, 3), "Spostamento")).toHaveText("Nessuno spostamento: resti a Bahía Drake");
});

test("TC-13 — 26/12 tre voli", async ({ page }) => {
  await page.goto("/giorni");
  const a = scheda(page, 1);
  expect(await riga(a, "Spostamento").innerText()).toMatch(/^3 voli\s*→\s*(verso\s*)?San José \/ Alajuela \(aeroporto SJO\)/);
  const att = riga(a, "Attività");
  // 26/12: nessuna attività non-volo con orario; resta "Immigrazione e bagagli" (senza orario, il transfer è spostamento).
  await expect(att).toContainText("Immigrazione e bagagli a SJO (~45')");
  const voli = itinerary.days[0].activities.filter((x) => x.tipo === "volo").map((x) => x.titolo);
  for (const v of voli) await expect(att).not.toContainText(v);
  const badge = riga(a, "Pernottamento").getByText("Confermato");
  await expect(badge).toBeVisible();
  await expect(riga(a, "Pernottamento").locator("svg")).toHaveCount(1);
});

test("TC-14 — rientro 09/01 → 10/01", async ({ page }) => {
  await page.goto("/giorni");
  const g15 = scheda(page, 15);
  await expect(riga(g15, "Pernottamento")).toHaveText("Nessun pernottamento — notte in volo");
  expect(await riga(g15, "Spostamento").innerText()).toMatch(/^San José \/ Alajuela \(aeroporto SJO\)\s*→\s*(verso\s*)?2 voli/);
  const g16 = scheda(page, 16);
  await expect(riga(g16, "Pernottamento")).toHaveText("Nessun pernottamento — rientro");
  expect((await riga(g16, "Spostamento").innerText()).split("\n")[0].trim()).toBe("2 voli");
  await expect(riga(g16, "Attività")).toHaveText("Solo voli");
  // 09/01: cosa dice il riassunto
  test.info().annotations.push({ type: "09/01 attività", description: await riga(g15, "Attività").innerText() });
  await g15.scrollIntoViewIfNeeded();
  await shot(page, "TC-14-schede-09-10-01");
});

test("TC-15 — 29/12 dati incompleti", async ({ page }) => {
  await page.goto("/giorni");
  const a = scheda(page, 4);
  const att = riga(a, "Attività");
  // "Pranzo a Drake" non ha oraInizio: compare senza orario inventato (subito dopo il titolo del tour con orario).
  await expect(att).toContainText("07:15Tour Isla del Caño con snorkeling (~6h)Pranzo a Drake (~45')");
  expect((await att.innerText()).match(/\d{2}:\d{2}/g)).toEqual(["07:15"]);
  await expect(att).toContainText("2 da prenotare");
  await expect(riga(a, "Pernottamento")).toContainText("Cabinas La Parcela");
});

test("TC-17 — scheda nel dettaglio 02/01", async ({ page }) => {
  await page.goto("/giorni/2027-01-02");
  const a = page.locator("main article").first();
  await expect(a).toContainText("Giorno 8 di 16 · sab 02/01/2027");
  await expect(a.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(riga(a, "Pernottamento")).toContainText("Airbnb a Curubandé (prenotato da un compagno)");
  expect(await riga(a, "Spostamento").innerText()).toMatch(/Tamarindo\s*→\s*(verso\s*)?Curubandé \/ Rincón de la Vieja/);
  await expect(page.getByRole("heading", { name: /Attività/ }).first()).toBeVisible();
  await expect(page.locator("main table:visible, main section ul:visible").first()).toBeVisible();
  await noScrollOrizzontale(page);
  await shot(page, "TC-17-dettaglio-02-01");
});

test("TC-18 — nessun codice di prenotazione né partecipanti in schede e card", async ({ page, isMobile }) => {
  // Il codice Delta sta solo nel file privato: non deve comparire da nessuna parte.
  riferimenti.push("GKXCC4");
  const controlla = async (testo: string, dove: string) => {
    for (const r of riferimenti) expect(testo, `${r} in ${dove}`).not.toContain(r);
    for (const n of PARTECIPANTI) expect(testo, `${n} in ${dove}`).not.toContain(n);
  };
  for (const url of ["/giorni", "/giorni/2026-12-26", "/giorni/2027-01-09", "/giorni/2027-01-10", "/mappa"]) {
    await page.goto(url);
    const t = (await page.locator("article:has(> dl)").allInnerTexts()).join("\n");
    await controlla(t, url);
  }
  // card di tutti i marker
  const marker = page.getByRole("button", { name: /mostra la scheda della tappa/ });
  const n = await marker.count();
  for (let i = 0; i < n; i++) {
    await marker.nth(i).focus();
    const card = page.locator("#card-tappa");
    await expect(card).toBeVisible();
    await controlla(await card.innerText(), `card marker ${i}`);
  }
  // C1: il codice Delta non è più in chiaro nelle tabelle attività dei giorni di volo.
  for (const d of ["2026-12-26", "2027-01-09", "2027-01-10"]) {
    await page.goto(`/giorni/${d}`);
    expect(await page.locator("main").innerText(), `GKXCC4 in /giorni/${d}`).not.toContain("GKXCC4");
  }
  void isMobile;
});

test("TC-19 — schede offline identiche all'online", async ({ page, context, isMobile }) => {
  await page.goto("/giorni");
  const online = await page.locator("main ol article").allInnerTexts();
  await page.goto("/giorni/2026-12-30");
  const onlineDett = await page.locator("main article").first().innerText();

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  const nav = page.getByRole("navigation", { name: "Sezioni principali" }).filter({ visible: true });
  await nav.getByRole("link", { name: "Giorni" }).click();
  await expect(page).toHaveURL(/\/giorni$/);
  await expect(page.locator("main ol article")).toHaveCount(16);
  expect(await page.locator("main ol article").allInnerTexts()).toEqual(online);
  // Scheda sotto la piega (giorno 16) mai entrata nel viewport: navigazione offline.
  const lontano = page.getByRole("link", { name: /^Giorno 16, / });
  const inVista = await lontano.evaluate((e) => e.getBoundingClientRect().top < window.innerHeight);
  test.info().annotations.push({ type: "giorno 16 in viewport prima dell'offline", description: String(inVista) });
  await page.getByRole("link", { name: /^Giorno 5, / }).scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: /^Giorno 5, / }).click();
  await expect(page).toHaveURL(/2026-12-30/);
  expect(await page.locator("main article").first().innerText()).toEqual(onlineDett);
  await shot(page, "TC-19-dettaglio-offline");
  // Variante: link già visibile (quindi prefetchato) prima di togliere la rete
  test.info().annotations.push({ type: "clic offline su giorno 5 (mai in viewport da online)", description: page.url() });
  // Ricarica offline (nessun service worker): informativo
  const ricarica = await page.reload().then(() => "ok", (e: Error) => e.message.split("\n")[0]);
  test.info().annotations.push({ type: "reload offline", description: ricarica });
  void isMobile;
});

// ---------------------------------------------------------------- Mappa

const markerDi = (page: Page, nome: string) =>
  page.getByRole("button", { name: new RegExp(`^Giorno \\d+, ${nome.replace(/[()/]/g, ".")}: mostra`) });

/** Apre la card di un marker come farebbe un utente; se il marker è coperto da un
 * altro marker, ritenta dopo uno zoom (+) e lo segnala nelle annotazioni. */
async function apriMarker(page: Page, nome: string, isMobile: boolean) {
  const m = markerDi(page, nome);
  const prova = async () => (isMobile ? m.tap({ timeout: 4000 }) : m.hover({ timeout: 4000 }));
  try {
    await prova();
    return "diretto";
  } catch {
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: /Zoom in/i }).click();
      await page.waitForTimeout(700);
    }
    try {
      await prova();
      test.info().annotations.push({ type: `marker ${nome}`, description: "coperto da un altro marker allo zoom iniziale: aperto solo dopo 3 zoom" });
      return "dopo zoom";
    } catch {
      await m.focus();
      test.info().annotations.push({ type: `marker ${nome}`, description: "non raggiungibile con puntatore/tocco nemmeno dopo zoom: aperto via focus" });
      return "focus";
    }
  }
}

async function apriMappa(page: Page, query = "") {
  await page.goto(`/mappa${query}`);
  await expect(page.getByRole("button", { name: /mostra la scheda della tappa/ }).first()).toBeAttached();
  await page.waitForTimeout(800);
}

test("TC-20 — marker numerati per ogni tappa", async ({ page }) => {
  await apriMappa(page);
  const tappe = new Map<string, number>();
  for (const d of itinerary.days) for (const id of d.placeIds) if (!tappe.has(id)) tappe.set(id, d.numero);
  const marker = page.getByRole("button", { name: /mostra la scheda della tappa/ });
  await expect(marker).toHaveCount(tappe.size);
  for (const [id, num] of tappe) {
    const nome = itinerary.places.find((p) => p.id === id)!.nome;
    const m = markerDi(page, nome);
    await expect(m, nome).toHaveCount(1);
    await expect(m).toHaveText(String(num));
  }
  await shot(page, "TC-20-mappa");
});

test("TC-21 — dalla tappa al giorno", async ({ page, isMobile }) => {
  await apriMappa(page);
  const m = markerDi(page, "Parque Nacional Manuel Antonio");
  if (isMobile) {
    await m.tap();
    await expect(page.locator("#card-tappa")).toBeVisible();
    await expect(page).toHaveURL(/\/mappa/);
    await shot(page, "TC-21-card-mobile");
    await page.locator("#card-tappa").getByRole("link", { name: /Apri giorno 5/ }).tap();
    await expect(page).toHaveURL(/giorni\/2026-12-30/);
  } else {
    await m.click();
    await expect(page).toHaveURL(/giorni\/2026-12-30/);
  }
  await apriMappa(page);
  const link = page.getByRole("link", { name: /^Giorno 7, / });
  if (isMobile) await link.tap(); else await link.click();
  await expect(page).toHaveURL(/giorni\/2027-01-01/);
});

test("TC-22 — dal giorno alla mappa centrata", async ({ page }) => {
  await page.goto("/giorni/2027-01-02");
  await page.getByRole("link", { name: "Vedi sulla mappa" }).last().click();
  await expect(page).toHaveURL(/mappa\?tappa=curubande/);
  // Attende la fine dell'animazione di centratura (poll invece di un'attesa fissa: flaky su mobile).
  const mappa = page.getByRole("application", { name: "Mappa dell'itinerario" });
  const m = markerDi(page, "Curubandé / Rincón de la Vieja");
  const distanza = async (asse: "x" | "y") => {
    const [bm, bc] = await Promise.all([m.boundingBox(), mappa.boundingBox()]);
    const [dim, pos] = asse === "x" ? (["width", "x"] as const) : (["height", "y"] as const);
    return Math.abs(bm![pos] + bm![dim] / 2 - (bc![pos] + bc![dim] / 2));
  };
  await expect.poll(() => distanza("x"), { message: "distanza orizzontale dal centro", timeout: 10_000 }).toBeLessThan(40);
  await expect.poll(() => distanza("y"), { message: "distanza verticale dal centro", timeout: 10_000 }).toBeLessThan(40);
});

test("TC-23 / TC-29 — mappa senza rete", async ({ page, context }) => {
  await page.goto("/giorni");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  const nav = page.getByRole("navigation", { name: "Sezioni principali" }).filter({ visible: true });
  await nav.getByRole("link", { name: "Mappa" }).click();
  await expect(page).toHaveURL(/\/mappa$/);
  await expect(page.locator("main ol > li > article")).toHaveCount(16);
  await page.waitForTimeout(4000);
  const avviso = page.getByText("Mappa non disponibile senza connessione");
  test.info().annotations.push({ type: "avviso offline visibile", description: String(await avviso.isVisible()) });
  const marker = page.getByRole("button", { name: /mostra la scheda della tappa/ });
  test.info().annotations.push({ type: "marker offline", description: String(await marker.count()) });
  await shot(page, "TC-23-mappa-offline");
  await marker.first().focus();
  await expect(page.locator("#card-tappa")).toBeVisible();
  await expect(avviso).toBeVisible();
});

test("TC-23b — tile OSM irraggiungibili (rete presente)", async ({ page }) => {
  await page.route(/tile\.openstreetmap\.org/, (r) => r.abort("internetdisconnected"));
  await apriMappa(page);
  await page.waitForTimeout(3000);
  await shot(page, "TC-23b-tile-bloccate");
  await expect(page.getByText("Mappa non disponibile senza connessione")).toBeVisible();
});

test("TC-24 — La Fortuna: arrivo e partenza", async ({ page, isMobile }) => {
  await apriMappa(page);
  await apriMarker(page, "La Fortuna / Arenal", isMobile);
  const card = page.locator("#card-tappa");
  await expect(card).toBeVisible();
  const t = (await card.innerText()).replace(/\s+/g, " ");
  if (isMobile) expect(t).toMatch(/Arrivo lun 04\/01\/2027 Partenza mar 05\/01\/2027/);
  else expect(t).toContain("Arrivo lun 04/01/2027 · Partenza mar 05/01/2027");
  await expect(card.locator("article")).toContainText("Giorno 10 · lun 04/01/2027");
  await shot(page, "TC-24-card-la-fortuna");
});

test("TC-25 — SJO due soggiorni", async ({ page, isMobile }) => {
  await apriMappa(page);
  await apriMarker(page, "San José / Alajuela (aeroporto SJO)", isMobile);
  const card = page.locator("#card-tappa");
  await expect(card).toBeVisible();
  const t = (await card.innerText()).replace(/\s+/g, " ");
  expect(t).toMatch(/Arrivo sab 26\/12\/2026 (· )?Partenza dom 27\/12\/2026/);
  expect(t).toMatch(/Arrivo ven 08\/01\/2027 (· )?Partenza sab 09\/01\/2027/);
  await expect(card.getByRole("link", { name: /Apri giorno 1\b/ })).toHaveAttribute("href", "/giorni/2026-12-26");
  await expect(card.getByRole("link", { name: /Apri giorno 14/ })).toHaveAttribute("href", "/giorni/2027-01-08");
  await shot(page, "TC-25-card-sjo");
});

test("TC-26 — Sierpe di passaggio", async ({ page, isMobile }) => {
  await apriMappa(page);
  for (const [nome, atteso] of [
    ["Sierpe", "Di passaggio: dom 27/12/2026, mar 29/12/2026"],
    ["Puntarenas (traghetto)", "Di passaggio: gio 31/12/2026"],
  ]) {
    await apriMarker(page, nome, isMobile);
    const card = page.locator("#card-tappa");
    await expect(card).toHaveAttribute("aria-label", `Tappa ${nome}`);
    await expect(card).toContainText(atteso);
    await expect(card).not.toContainText("Arrivo");
    await expect(card).not.toContainText("Partenza");
    if (nome === "Sierpe") await shot(page, "TC-26-card-sierpe");
    await page.keyboard.press("Escape");
  }
});

test("TC-27 — marker su touch", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo mobile touch");
  await apriMappa(page);
  const vp = page.viewportSize()!;
  // Turrialba non è tappabile allo zoom iniziale su mobile: il marker di Irazú lo copre (vedi report 03/12, usabilità).
  for (const nome of ["Tamarindo", "Montezuma / Santa Teresa", "Curubandé / Rincón de la Vieja"]) {
    await apriMappa(page); // ripristina inquadratura: il pan della card sposta i marker
    const m = markerDi(page, nome);
    const bb = await m.boundingBox();
    // 43.99999 su iPhone 14: arrotondamento del device pixel ratio, non un target piccolo.
    expect(bb!.width).toBeGreaterThanOrEqual(43.5);
    expect(bb!.height).toBeGreaterThanOrEqual(43.5);
    await m.tap();
    await expect(page).toHaveURL(/\/mappa$/);
    const card = page.locator("#card-tappa");
    await expect(card).toHaveAttribute("aria-label", `Tappa ${nome}`);
    const cb = await card.boundingBox();
    expect(cb!.x).toBeGreaterThanOrEqual(0);
    expect(cb!.y).toBeGreaterThanOrEqual(0);
    expect(cb!.x + cb!.width).toBeLessThanOrEqual(vp.width);
    expect(cb!.y + cb!.height).toBeLessThanOrEqual(vp.height);
    const link = card.getByRole("link", { name: /Apri giorno/ }).first();
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
    const chiudi = card.getByRole("button", { name: "Chiudi scheda della tappa" });
    expect((await chiudi.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
    await chiudi.tap();
    await expect(card).toBeHidden();
  }
  await noScrollOrizzontale(page);
  await markerDi(page, "Tamarindo").tap();
  const href = await page.locator("#card-tappa").getByRole("link", { name: /Apri giorno/ }).first().getAttribute("href");
  await page.locator("#card-tappa").getByRole("link", { name: /Apri giorno/ }).first().tap();
  await expect(page).toHaveURL(new RegExp(href!));
});

test("TC-27b — card desktop dentro il viewport (marker vicino al bordo)", async ({ page, isMobile }) => {
  test.skip(isMobile, "solo desktop");
  await apriMappa(page);
  const vp = page.viewportSize()!;
  for (const nome of ["Turrialba", "Curubandé / Rincón de la Vieja", "Montezuma / Santa Teresa"]) {
    await apriMarker(page, nome, false);
    const card = page.locator("#card-tappa");
    await expect(card).toHaveAttribute("aria-label", `Tappa ${nome}`);
    const cb = await card.boundingBox();
    test.info().annotations.push({ type: `card ${nome}`, description: JSON.stringify(cb) });
    expect(cb!.x, nome).toBeGreaterThanOrEqual(0);
    expect(cb!.x + cb!.width, nome).toBeLessThanOrEqual(vp.width);
    expect(cb!.y, nome).toBeGreaterThanOrEqual(0);
    await page.mouse.move(5, 5);
    await expect(card).toBeHidden();
  }
  // Hover dal marker alla card: la card resta aperta e il link è cliccabile.
  await apriMarker(page, "Bajos del Toro", false);
  const link = page.locator("#card-tappa").getByRole("link", { name: /Apri giorno 11/ });
  await link.click();
  await expect(page).toHaveURL(/giorni\/2027-01-05/);
});

test("TC-28 — marker da tastiera", async ({ page, browserName, isMobile }) => {
  test.skip(isMobile, "tastiera: desktop");
  await apriMappa(page);
  let trovato = "";
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    trovato = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? "");
    if (/mostra la scheda della tappa/.test(trovato)) break;
  }
  expect(trovato).toMatch(/mostra la scheda della tappa/);
  const card = page.locator("#card-tappa");
  await expect(card).toBeVisible();
  await expect(page.locator(":focus")).toHaveAttribute("aria-expanded", "true");
  const data = itinerary.days.find((d) => d.numero === Number(trovato.match(/Giorno (\d+)/)![1]))!.data;
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(card).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`giorni/${data}`));
  void browserName;
});

test("TC-60 — nessuno scroll orizzontale nelle viste UC-04", async ({ page }) => {
  const rotti: string[] = [];
  for (const u of ["/giorni", "/giorni/2026-12-26", "/giorni/2026-12-30", "/giorni/2027-01-10", "/mappa"]) {
    await page.goto(u);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (extra > 0) {
      rotti.push(`${u}: +${extra}px`);
      await shot(page, `TC-60-scroll-orizzontale${u.replace(/\//g, "-")}`);
    }
  }
  test.info().annotations.push({ type: "scroll orizzontale", description: rotti.join(", ") || "nessuno" });
  expect(rotti).toEqual([]);
});

test("TC-61 — stati distinguibili senza colore nelle schede", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/giorni");
  await page.addStyleTag({ content: "html{filter:grayscale(1)}" });
  const a = scheda(page, 6);
  await expect(riga(a, "Attività").getByText(/da prenotare/)).toBeVisible();
  await expect(riga(a, "Attività").getByText(/da decidere/)).toBeVisible();
  // ogni badge ha icona
  for (const b of await riga(a, "Attività").locator("span", { hasText: /^\d+ da (prenotare|decidere)$/ }).all()) {
    await expect(b.locator("svg")).toHaveCount(1);
  }
  await a.scrollIntoViewIfNeeded();
  await shot(page, "TC-61-monocromatico");
});

test("TC-19b — offline: dettaglio non ancora visto nel viewport", async ({ page, context }) => {
  await page.goto("/giorni");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  // salto diretto con il selettore/URL del giorno 16 via link, senza scroll preventivo
  await page.evaluate(() => (document.querySelector('a[href="/giorni/2027-01-10"]') as HTMLAnchorElement).click());
  await page.waitForTimeout(3000);
  test.info().annotations.push({ type: "URL dopo clic offline su giorno 16", description: page.url() });
  await expect(page.locator("main article:has(> dl)").first()).toContainText("Giorno 16 di 16");
});

test("TC-19c — offline: dettaglio già visibile prima di perdere la rete", async ({ page, context }) => {
  await page.goto("/giorni");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500); // prefetch dei link in viewport
  await context.setOffline(true);
  await page.getByRole("link", { name: /^Giorno 1, / }).click();
  await expect(page).toHaveURL(/2026-12-26/);
  await expect(page.locator("main article:has(> dl)").first()).toContainText("Giorno 1 di 16");
});

test("TC-A8 — card dentro il viewport per tutti i marker (desktop)", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop");
  await apriMappa(page);
  const vp = page.viewportSize()!;
  const fuori: string[] = [];
  const marker = page.getByRole("button", { name: /mostra la scheda della tappa/ });
  for (let i = 0; i < (await marker.count()); i++) {
    const m = marker.nth(i);
    const nome = (await m.getAttribute("aria-label"))!.split(":")[0];
    await m.focus();
    const card = page.locator("#card-tappa");
    await expect(card).toBeVisible();
    const b = (await card.boundingBox())!;
    if (b.x < 0 || b.y < 0 || b.x + b.width > vp.width || b.y + b.height > vp.height) {
      if (!fuori.length) await shot(page, "TC-A8-card-fuori-viewport");
      fuori.push(`${nome} → bottom ${Math.round(b.y + b.height)} > viewport ${vp.height}`);
    }
    await page.keyboard.press("Escape");
  }
  test.info().annotations.push({ type: "card fuori viewport", description: fuori.join(" | ") || "nessuna" });
  expect(fuori).toEqual([]);
});
