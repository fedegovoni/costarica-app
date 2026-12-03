import { test, expect, type Page, type Locator } from "@playwright/test";
import itinerary from "../../content/itinerary.json" with { type: "json" };

/**
 * UAT "Avvisi di pagamento" — TC-30…TC-39, TC-45, TC-46, TC-47.
 * Fixture (copie isolate dell'app, dati reali mai toccati):
 *   UAT_NOPRIV_URL  — build senza content/private/            (TC-46)
 *   UAT_FX36_URL    — lod-drake senza importo (unico con contanti) (TC-36)
 *   UAT_FX47_URL    — pagamento tolto a lod-drake (unico con contanti) (TC-47)
 * Screenshot di /info: solo la sezione "Contanti per i pernottamenti".
 */
const SHOT = "tests/uat/report/screens";
// /info con file privato: nessuno screenshot automatico (nemmeno on-failure). Solo scatti espliciti.
test.use({ screenshot: "off", trace: "off" });
const shot = (t: Page | Locator, nome: string) =>
  t.screenshot({ path: `${SHOT}/${nome}-${test.info().project.name}.png` });

const scheda = (page: Page, n: number) =>
  page.locator("main ol > li > article").filter({ hasText: new RegExp(`Giorno ${n} · `) }).first();
const riga = (a: Locator, etichetta: string) =>
  a.locator("dl > div").filter({ has: a.page().locator("dt", { hasText: etichetta }) }).locator("dd");
const intestazione = (page: Page) => page.locator("main article article").first();
const pern = (page: Page) => page.locator('section[aria-labelledby="h-pernottamento"]');
/** Primo elemento dopo l'h2 della sezione Pernottamento. */
const primoInPern = (page: Page) => pern(page).locator("h2 + *");
/** Promemoria in cima al dettaglio (blocco dopo la scheda d'intestazione). */
const promemoria = (page: Page) => page.locator("main article > div.space-y-2 > div.rounded-md");
const contanti = (page: Page) => page.locator('section[aria-labelledby="h-contanti"]');
const noScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

const lod = (id: string) => itinerary.lodgings.find((l) => l.id === id)!;
const usd = (n: number) =>
  `US$${new Intl.NumberFormat("it-IT", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n)}`;
const numero = (data: string) => itinerary.days.find((d) => d.data === data)!.numero;

// ---------------------------------------------------------------- TC-30
test("TC-30 — solo contanti a Drake", async ({ page, isMobile }) => {
  await page.goto("/giorni/2026-12-28");
  const av = primoInPern(page);
  // 28/12 è la seconda notte del soggiorno Drake (lod-drake: notti 27 e 28/12): l'avviso è nel dettaglio di ogni notte.
  await expect(av).toContainText("Pagamento solo in contanti: US$242,30");
  await expect(av).toContainText("A Drake non c'è bancomat: prelevare prima");
  await expect(av.locator("svg")).toHaveCount(1);
  expect((await av.innerText()).toLowerCase()).not.toMatch(/check-in|check-out/);
  await expect(intestazione(page)).not.toContainText(/contanti|Promemoria/i);
  await expect(promemoria(page)).toHaveCount(0);
  await noScroll(page);
  await av.scrollIntoViewIfNeeded();
  await shot(page, "TC-30-dettaglio-28-12");

  // Il chip della scheda compare solo al check-in (UC-04 RB-8): 27/12 sì, 28/12 no.
  await page.goto("/giorni");
  await expect(riga(scheda(page, 2), "Pernottamento")).toContainText("Solo contanti US$242,30");
  await expect(riga(scheda(page, 3), "Pernottamento")).not.toContainText(/contant/i);

  await page.goto("/mappa");
  await expect(page.getByRole("button", { name: /mostra la scheda della tappa/ }).first()).toBeAttached();
  await page.waitForTimeout(800);
  // elenco sotto la mappa
  await expect(riga(scheda(page, 2), "Pernottamento")).toContainText("Solo contanti US$242,30");
  // card del marker di Bahía Drake
  const m = page.getByRole("button", { name: /^Giorno \d+, Bahía Drake: mostra/ });
  const prova = () => (isMobile ? m.tap({ timeout: 4000 }) : m.hover({ timeout: 4000 }));
  try {
    await prova();
  } catch (e) {
    test.info().annotations.push({ type: "marker Bahía Drake", description: `non raggiungibile allo zoom iniziale: ${String(e).match(/<[^>]+> from <[^>]+>[^\n]*intercepts pointer events|[^\n]*intercepts pointer events/)?.[0] ?? "timeout"}` });
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: /Zoom in/i }).click();
      await page.waitForTimeout(700);
    }
    await prova().catch(async () => {
      test.info().annotations.push({ type: "marker Bahía Drake", description: "non raggiungibile nemmeno dopo 3 zoom: aperto via focus" });
      await m.focus();
    });
  }
  const card = page.locator("#card-tappa");
  await expect(card).toBeVisible();
  // la scheda nella card è quella del giorno di arrivo (27/12, giorno 2)
  const s2 = card.locator("article").filter({ hasText: /Giorno 2 · / });
  await expect(riga(s2, "Pernottamento")).toContainText("Solo contanti US$242,30");
  await shot(page, "TC-30-card-drake");
});

// ---------------------------------------------------------------- TC-31
// Nessun pernottamento ha più un deposito (lod-capodanno non ha `pagamento`): il testo
// "Deposito in contanti" resta coperto dagli unit test di src/lib/pagamento.ts.
test("TC-31 — capodanno senza avviso di pagamento", async ({ page }) => {
  expect(lod("lod-capodanno").pagamento).toBeUndefined();
  await page.goto("/giorni/2026-12-31");
  const blocco = primoInPern(page);
  await expect(blocco).toContainText("London Themed Cabin");
  await expect(blocco).not.toContainText(/contant|deposito|Solo carta/i);
  await expect(pern(page).locator("div.rounded-md")).toHaveCount(0);
  await expect(promemoria(page)).toHaveCount(0);
  await expect(intestazione(page)).not.toContainText(/contanti|Promemoria/i);
  await shot(page, "TC-31-dettaglio-31-12");
  await page.goto("/giorni");
  await expect(riga(scheda(page, 6), "Pernottamento")).not.toContainText(/contant|deposito/i);
  await expect(riga(scheda(page, 6), "Pernottamento")).toContainText("London Themed Cabin");
});

// ---------------------------------------------------------------- TC-32
test("TC-32 — ultima notte prima del rientro e confine 09/01-10/01", async ({ page }) => {
  await page.goto("/giorni/2027-01-08");
  const av = primoInPern(page);
  await expect(av).toContainText("Solo carta, niente contanti: US$151,36");
  await expect(av).toContainText("Online su Booking, prima dell'arrivo");
  await expect(intestazione(page)).not.toContainText(/contanti|PayPal|carta|Promemoria/i);
  await av.scrollIntoViewIfNeeded();
  await shot(page, "TC-32-dettaglio-08-01");
  for (const d of ["2027-01-09", "2027-01-10"]) {
    await page.goto(`/giorni/${d}`);
    await expect(page.locator("main")).not.toContainText(/contant|PayPal|Solo carta|Domani serve|Domani:/i);
    await expect(promemoria(page)).toHaveCount(0);
    await expect(pern(page)).toContainText("Nessun pernottamento");
  }
  await page.goto("/giorni");
  await expect(riga(scheda(page, 14), "Pernottamento")).not.toContainText(/contant|PayPal|carta/i);
  for (const n of [15, 16]) {
    const a = scheda(page, n);
    await expect(a).not.toContainText(/contant|PayPal|Promemoria/i);
    for (const dd of await a.locator("dd").all()) expect((await dd.innerText()).trim().length).toBeGreaterThan(0);
  }
});

// ---------------------------------------------------------------- TC-33
test("TC-33 — promemoria il giorno prima", async ({ page }) => {
  // Unico check-in con contanti: lod-drake, il 27/12 → promemoria il 26/12.
  const casi = [
    ["2026-12-26", "Domani serve contante: US$242,30 per Cabañas Tico Gringo", "A Drake non c'è bancomat", "Domani: contanti US$242,30"],
  ] as const;
  for (const [d, testo, nota] of casi) {
    await page.goto(`/giorni/${d}`);
    const p = promemoria(page);
    await expect(p).toHaveCount(1);
    await expect(p).toContainText(testo);
    if (nota) await expect(p).toContainText(nota);
    await expect(p.locator("svg.lucide-calendar-clock")).toHaveCount(1);
    // una sola volta: la scheda in testa non lo ripete
    await expect(page.locator("main")).toContainText(/Domani/);
    expect((await page.locator("main").innerText()).match(/Domani/g)?.length, `${d}: occorrenze di "Domani"`).toBe(1);
    await expect(intestazione(page)).not.toContainText(/Promemoria|contanti/i);
    await shot(page, `TC-33-promemoria-${d}`);
  }
  await page.goto("/giorni");
  for (const [d, , , chip] of casi) {
    const a = scheda(page, numero(d));
    const pr = riga(a, "Promemoria");
    await expect(pr).toContainText(chip);
    await expect(riga(a, "Pernottamento")).not.toContainText("Domani");
  }
  await scheda(page, 2).scrollIntoViewIfNeeded();
  await shot(page, "TC-33-scheda-27-12");
});

// ---------------------------------------------------------------- TC-34
test("TC-34 — seconda notte dello stesso soggiorno", async ({ page }) => {
  await page.goto("/giorni/2026-12-28");
  await expect(primoInPern(page)).toContainText("Pagamento solo in contanti: US$242,30");
  await expect(promemoria(page)).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("Domani");
  await page.goto("/giorni");
  await expect(scheda(page, 3)).not.toContainText(/contant|Promemoria/i);
});

// ---------------------------------------------------------------- TC-35
test("TC-35 — solo carta e casi senza avviso", async ({ page }) => {
  // Giorni il cui pernottamento è "solo carta" in itinerary.json: 26/12, 29/12, 30/12, 04/01, 08/01.
  const carta = itinerary.days
    .filter((d) => d.lodgingId && lod(d.lodgingId).pagamento?.tipo === "solo_carta")
    .map((d) => [d.data, d.lodgingId!] as const);
  expect(carta.map(([d]) => d)).toEqual(["2026-12-26", "2026-12-29", "2026-12-30", "2027-01-04", "2027-01-08"]);
  for (const [d, id] of carta) {
    await page.goto(`/giorni/${d}`);
    const av = primoInPern(page);
    await expect(av).toContainText(`Solo carta, niente contanti: ${usd(lod(id).pagamento!.importo!)}`);
    await expect(av.locator("svg.lucide-credit-card")).toHaveCount(1);
    await expect(intestazione(page)).not.toContainText(/carta/i);
  }
  // 26/12: promemoria Drake (domani) e solo carta Hilton (stanotte) convivono senza confondersi
  await page.goto("/giorni/2026-12-26");
  await expect(promemoria(page)).toContainText("Cabañas Tico Gringo");
  await expect(promemoria(page)).not.toContainText(/Solo carta|Hilton/);
  await expect(promemoria(page).locator("svg.lucide-calendar-clock")).toHaveCount(1);
  await expect(primoInPern(page).locator("svg.lucide-credit-card")).toHaveCount(1);
  await expect(primoInPern(page)).not.toContainText(/Tico Gringo|Domani/);
  await shot(page, "TC-35-26-12");
  // 02/01 (Airbnb a Curubandé, senza `pagamento`): nessun avviso
  await page.goto("/giorni/2027-01-02");
  // nessun avviso né promemoria (la nota del lodging "carta o contanti" è dato, non avviso)
  await expect(pern(page).locator("div.rounded-md")).toHaveCount(0);
  await expect(promemoria(page)).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/Solo carta, niente|Pagamento solo|Domani/);
  // 26/12: tre voli invariati
  await page.goto("/giorni/2026-12-26");
  const voli = itinerary.days[0].activities.filter((a) => a.tipo === "volo");
  expect(voli).toHaveLength(3);
  for (const v of voli) await expect(page.locator("main").getByText(v.titolo).first()).toBeAttached();
  await page.goto("/giorni");
  for (const [d] of carta) await expect(scheda(page, numero(d))).not.toContainText(/carta/i);
});

// ---------------------------------------------------------------- TC-37
test("TC-37 — avvisi offline", async ({ page, context, isMobile }) => {
  test.setTimeout(90_000); // networkidle su /mappa aspetta le tile OSM
  const pagine = ["/giorni/2026-12-26", "/giorni/2026-12-27", "/giorni/2026-12-28", "/giorni", "/mappa"];
  const online: Record<string, string> = {};
  for (const u of pagine) {
    await page.goto(u);
    await page.waitForTimeout(u === "/mappa" ? 1500 : 200);
    online[u] = await page.locator("main").innerText();
  }
  const esiti: string[] = [];
  // A) pagina già caricata, poi rete tolta: contenuto invariato
  for (const u of pagine) {
    await page.goto(u);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await page.waitForTimeout(u === "/mappa" ? 2500 : 300);
    const t = await page.locator("main").innerText();
    const ok = u === "/mappa" ? t.includes("Solo contanti US$242,30") : t === online[u];
    esiti.push(`A ${u}: ${ok ? "ok" : "DIVERSO"}`);
    expect.soft(ok, `A ${u}`).toBe(true);
    await context.setOffline(false);
  }
  // B) navigazione client offline dalla home
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  const nav = page.getByRole("navigation", { name: "Sezioni principali" }).filter({ visible: true });
  await nav.getByRole("link", { name: "Giorni" }).click();
  await page.waitForTimeout(1500);
  const giorniOk = page.url().endsWith("/giorni") && (await page.locator("main").innerText()) === online["/giorni"];
  esiti.push(`B /giorni: ${giorniOk ? "ok" : page.url()}`);
  expect.soft(giorniOk, "B /giorni offline").toBe(true);
  for (const [n, d] of [[1, "2026-12-26"], [2, "2026-12-27"], [3, "2026-12-28"]] as const) {
    if (!page.url().endsWith("/giorni")) break;
    await page.getByRole("link", { name: new RegExp(`^Giorno ${n}, `) }).click();
    await page.waitForTimeout(1500);
    const ok = page.url().includes(d) && (await page.locator("main").innerText().catch(() => "")) === online[`/giorni/${d}`];
    esiti.push(`B /giorni/${d}: ${ok ? "ok" : page.url()}`);
    expect.soft(ok, `B /giorni/${d} offline`).toBe(true);
    await page.goBack();
    await page.waitForTimeout(800);
  }
  if (page.url().endsWith("/giorni")) {
    await nav.getByRole("link", { name: "Mappa" }).click();
    await page.waitForTimeout(3000);
    const t = await page.locator("main").innerText().catch(() => "");
    const ok = page.url().endsWith("/mappa") && t.includes("Solo contanti US$242,30");
    esiti.push(`B /mappa: ${ok ? "ok" : page.url()}`);
    expect.soft(ok, "B /mappa offline").toBe(true);
    if (ok) {
      const m = page.getByRole("button", { name: /^Giorno \d+, Bahía Drake: mostra/ });
      if (await m.count()) {
        await m.focus();
        await expect.soft(page.locator("#card-tappa")).toContainText("Solo contanti US$242,30");
      }
      await shot(page, "TC-37-mappa-offline");
    }
  }
  test.info().annotations.push({ type: "esiti offline", description: esiti.join(" | ") });
});

// ---------------------------------------------------------------- TC-38
test.describe(() => {
test("TC-38 — avvisi senza dati sensibili (solo asserzioni)", async ({ page }) => {
  const rif = itinerary.lodgings.map((l) => l.riferimentoPrenotazione).filter(Boolean) as string[];
  const nomi = ["Balboni", "Govoni", "Bretta", "Sambri", "Nicola", "Federico", "Valeria", "Giulia"];
  const vietati = [...rif, ...rif.map((r) => r.replace(/\D/g, "")).filter(Boolean), ...nomi];
  const controlla = async (loc: Locator, dove: string) => {
    for (const t of await loc.allInnerTexts()) for (const v of vietati) expect(t, `${dove}: ${v}`).not.toContain(v);
  };
  for (const d of ["2026-12-26", "2026-12-27", "2026-12-28", "2026-12-31", "2027-01-08"]) {
    await page.goto(`/giorni/${d}`);
    await controlla(promemoria(page), `${d} promemoria`);
    await controlla(pern(page).locator("h2 + div.rounded-md"), `${d} avviso`);
    await controlla(intestazione(page), `${d} scheda`);
    // il riferimento resta nel blocco pernottamento
    const r = lod(itinerary.days.find((x) => x.data === d)!.lodgingId!).riferimentoPrenotazione;
    if (r && d !== "2026-12-27") await expect(pern(page).locator("code")).toHaveText(r);
  }
  await page.goto("/giorni");
  await controlla(page.locator("main ol > li > article"), "/giorni schede");
  await page.goto("/info");
  await expect(contanti(page)).toBeVisible();
  await controlla(contanti(page), "/info contanti");
});
});

// ---------------------------------------------------------------- TC-39
test("TC-39 — leggibile senza colore (grayscale + forced-colors)", async ({ page }) => {
  const attesi: Record<string, { sel: (p: Page) => Locator; testo: RegExp; icona: string }[]> = {
    "2026-12-26": [
      { sel: promemoria, testo: /^Domani serve contante/, icona: "calendar-clock" },
      { sel: primoInPern, testo: /^Solo carta, niente contanti/, icona: "credit-card" },
    ],
    "2026-12-27": [{ sel: primoInPern, testo: /^Pagamento solo in contanti/, icona: "banknote" }],
    "2026-12-28": [{ sel: primoInPern, testo: /^Pagamento solo in contanti/, icona: "banknote" }],
    "2027-01-08": [{ sel: primoInPern, testo: /^Solo carta, niente contanti/, icona: "credit-card" }],
  };
  for (const fc of ["none", "active"] as const) {
    await page.emulateMedia({ forcedColors: fc });
    for (const [d, lista] of Object.entries(attesi)) {
      await page.goto(`/giorni/${d}`);
      await page.addStyleTag({ content: "html{filter:grayscale(1)}" });
      for (const a of lista) {
        const el = a.sel(page);
        await expect(el).toBeVisible();
        expect((await el.locator("p").first().innerText()).trim()).toMatch(a.testo);
        await expect(el.locator(`svg.lucide-${a.icona}`)).toHaveCount(1);
        if (fc === "active") {
          const bw = await el.evaluate((e) => getComputedStyle(e).borderTopWidth);
          expect(bw, `${d} bordo in forced-colors`).not.toBe("0px");
        }
      }
      // lo stato di prenotazione resta un badge separato, con testo proprio
      const badge = pern(page).locator("div.rounded-lg span.rounded-full").first();
      if (await badge.count()) expect(await badge.innerText()).toMatch(/Confermato|Da prenotare|Prenotato|Proposta/);
      await primoInPern(page).scrollIntoViewIfNeeded();
      await shot(page, `TC-39-${fc === "active" ? "forced" : "mono"}-${d}`);
    }
  }
  // scheda: chip contanti vs badge stato
  await page.emulateMedia({ forcedColors: "none" });
  await page.goto("/giorni");
  await page.addStyleTag({ content: "html{filter:grayscale(1)}" });
  const p2 = riga(scheda(page, 2), "Pernottamento");
  await expect(p2.locator("svg.lucide-banknote")).toHaveCount(1);
  await expect(p2).toContainText("Confermato");
  await scheda(page, 2).scrollIntoViewIfNeeded();
  await shot(page, "TC-39-mono-scheda-27-12");
});

// ---------------------------------------------------------------- TC-45
const verificaContanti = async (page: Page) => {
  const s = contanti(page);
  await expect(s).toBeVisible();
  const t = (await s.innerText()).replace(/\s+/g, " ");
  // Unico pernottamento con contanti: lod-drake (US$242,30, check-in 27/12). Nessun deposito né PayPal.
  expect(t).toContain("Totale contanti US$242,30");
  expect(t).not.toContain("di cui");
  const righe = await s.locator("li").allInnerTexts();
  expect(righe.map((r) => r.replace(/\s+/g, " ").trim())).toEqual([
    "dom 27/12/2026 Cabañas Tico Gringo US$242,30 solo contanti",
  ]);
  // nessuna struttura "solo carta" o senza pagamento
  for (const l of itinerary.lodgings.filter((x) => !x.pagamento || x.pagamento.tipo === "solo_carta"))
    expect(t).not.toContain(l.nome);
  // ultima sezione della pagina
  const ultimo = await page.locator("main section").last().getAttribute("aria-labelledby");
  expect(ultimo).toBe("h-contanti");
};

test.describe(() => {
test("TC-45 — totale contanti per i pernottamenti", async ({ page }) => {
  await page.goto("/info");
  await verificaContanti(page);
  await noScroll(page);
  await shot(contanti(page), "TC-45-info-contanti");
});
});

// ---------------------------------------------------------------- TC-46
test.describe(() => {
test("TC-46a — totale contanti offline (con file privato)", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await page.getByRole("navigation", { name: "Sezioni principali" }).filter({ visible: true }).getByRole("link", { name: /Info/ }).click();
  await expect(page).toHaveURL(/\/info$/);
  await verificaContanti(page);
});
});

test.describe("TC-46b — senza content/private/", () => {
  const base = process.env.UAT_NOPRIV_URL;
  test.skip(!base, "fixture senza file privato non disponibile");
  test("blocco contanti completo online e offline", async ({ page, context }) => {
    await page.goto(`${base}/info`);
    await verificaContanti(page);
    await shot(contanti(page), "TC-46-info-contanti-senza-privati");
    await page.goto(`${base}/`);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await page.getByRole("navigation", { name: "Sezioni principali" }).filter({ visible: true }).getByRole("link", { name: /Info/ }).click();
    await expect(page).toHaveURL(/\/info$/);
    await verificaContanti(page);
  });
});

// ---------------------------------------------------------------- TC-36
test.describe("TC-36 — importo mancante (fixture)", () => {
  const base = process.env.UAT_FX36_URL;
  test.skip(!base, "fixture TC-36 non disponibile");
  test("importo da confermare ovunque, nessun importo inventato", async ({ page }) => {
    // Fixture: copia dell'app con `importo` tolto da lod-drake.pagamento (unico con contanti).
    // Testi attesi derivati da src/lib/pagamento.ts (testoPromemoria/testoAvviso/testoChip*).
    await page.goto(`${base}/giorni/2026-12-26`);
    await expect(promemoria(page)).toContainText("Domani serve contante per Cabañas Tico Gringo: importo da confermare");
    await page.goto(`${base}/giorni/2026-12-27`);
    await expect(primoInPern(page)).toContainText("Pagamento solo in contanti: importo da confermare");
    await shot(page, "TC-36-27-12");
    await page.goto(`${base}/giorni`);
    await expect(riga(scheda(page, 2), "Pernottamento")).toContainText("Solo contanti — importo da confermare");
    await expect(riga(scheda(page, 1), "Promemoria")).toContainText("importo da confermare");
    await expect(page.locator("main")).not.toContainText(/US\$242/);
    await page.goto(`${base}/info`);
    const s = contanti(page);
    const t = (await s.innerText()).replace(/\s+/g, " ");
    expect(t).toContain("1 importo da confermare");
    expect(t).not.toContain("di cui");
    await expect(s.locator("li").filter({ hasText: "Cabañas Tico Gringo" })).toContainText("importo da confermare");
    expect(t).not.toMatch(/US\$242/);
    await shot(s, "TC-36-info-contanti");
  });
});

// ---------------------------------------------------------------- TC-47
test.describe("TC-47 — nessun pernottamento con contanti (fixture)", () => {
  const base = process.env.UAT_FX47_URL;
  test.skip(!base, "fixture TC-47 non disponibile");
  test("blocco vuoto esplicito", async ({ page }) => {
    await page.goto(`${base}/info`);
    const s = contanti(page);
    await expect(s).toContainText("Nessun pernottamento richiede contanti.");
    await expect(s).not.toContainText(/Totale|US\$0/);
    await shot(s, "TC-47-info-contanti-vuoto");
  });
});

// ---------------------------------------------------------------- regressione token ambra-600
test.describe(() => {
test("REG — contrasto testo ambra-600 (nuovo #8a5700) ≥ 4.5:1 ovunque", async ({ page }) => {
  const rilevati: string[] = [];
  for (const u of ["/giorni", "/giorni/2026-12-27", "/giorni/2026-12-28", "/giorni/2026-12-31", "/mappa", "/info"]) {
    await page.goto(u);
    await page.waitForTimeout(u === "/mappa" ? 1500 : 200);
    const r = await page.evaluate(() => {
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const parse = (c: string) => {
        cv.clearRect(0, 0, 1, 1);
        cv.fillStyle = c;
        cv.fillRect(0, 0, 1, 1);
        const d = cv.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const lum = ([r, g, b]: number[]) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const bg = (el: Element | null): number[] => {
        const strati: number[][] = [];
        for (let e = el; e; e = e.parentElement) {
          const c = parse(getComputedStyle(e).backgroundColor);
          const a = c[3];
          if (a > 0) strati.push([c[0], c[1], c[2], a]);
          if (a === 1) break;
        }
        let base = [255, 255, 255];
        for (const [r, g, b, a] of strati.reverse()) base = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b * a + base[2] * (1 - a)];
        return base;
      };
      const out: { testo: string; colore: string; ratio: number }[] = [];
      for (const el of Array.from(document.querySelectorAll("main *"))) {
        const col = getComputedStyle(el).color;
        const c = parse(col);
        const vecchio = c[0] === 168 && c[1] === 107 && c[2] === 0;
        const nuovo = c[0] === 138 && c[1] === 87 && c[2] === 0;
        if (!vecchio && !nuovo) continue;
        if (!Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
        const L1 = lum(c), L2 = lum(bg(el));
        out.push({ testo: el.textContent!.trim().slice(0, 40), colore: vecchio ? "VECCHIO #a86b00" : "#8a5700", ratio: (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05) });
      }
      return out;
    });
    for (const x of r) {
      // su /info i testi possono venire dal file privato: nei messaggi solo pagina e rapporto
      const etichetta = u === "/info" ? `${u} (testo omesso)` : `${u} "${x.testo}"`;
      rilevati.push(`${etichetta} ${x.colore} ${x.ratio.toFixed(2)}`);
      expect.soft(x.colore, etichetta).toBe("#8a5700");
      expect.soft(x.ratio, etichetta).toBeGreaterThanOrEqual(4.5);
    }
  }
  test.info().annotations.push({ type: "testi ambra", description: `${rilevati.length} elementi; min ${Math.min(...rilevati.map((s) => Number(s.split(" ").pop())))}` });
});
});

// ---------------------------------------------------------------- mobile 360px
test("TC-60 — avvisi a 360px: nessuno scroll orizzontale, chip su una riga", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const u of ["/giorni/2026-12-27", "/giorni/2026-12-28", "/giorni/2026-12-30", "/giorni/2027-01-08", "/giorni", "/info"]) {
    await page.goto(u);
    await noScroll(page);
  }
  await page.goto("/giorni");
  for (const [n, etichetta, testo] of [
    [2, "Pernottamento", "Solo contanti US$242,30"],
    [1, "Promemoria", "Domani: contanti US$242,30"],
  ] as const) {
    const chip = riga(scheda(page, n), etichetta).locator("span.rounded-full", { hasText: testo });
    const h = await chip.evaluate((e) => e.getBoundingClientRect().height);
    expect(h, `chip '${testo}' su una riga`).toBeLessThan(30);
  }
});
