// npm install --prefix /tmp/rivalword-web-qa playwright @axe-core/playwright
// Serve with python3 -m http.server 4173, then:
// NODE_PATH=/tmp/rivalword-web-qa/node_modules node tests/smoke.cjs
// Uses installed Chrome by default; set BROWSER_CHANNEL=chromium for Playwright Chromium.
const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
const assert = require("node:assert/strict");
const SITE = process.env.SITE_URL || "http://127.0.0.1:4173";
const PORTADAS = ["/", "/en/learn-languages/", "/de/sprachen-lernen/", "/fr/apprendre-une-langue/", "/bg/nauchi-ezik/"];
(async () => {
  const browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL || "chrome" });
  const page = await (await browser.newContext()).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  for (const ruta of PORTADAS) {
    await page.goto(SITE + ruta);
    assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow in ${ruta} at ${width}`);
    }
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.getElementById(a.getAttribute("href").slice(1))).map((a) => a.outerHTML),
    );
    assert.deepEqual(broken, []);
    for (const img of await page.locator("img[loading=lazy]").all()) await img.scrollIntoViewIfNeeded();
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      assert.deepEqual(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), [], `accessibility in ${ruta}, ${colorScheme}`);
    }
  }

  // Four cards and a four-question exam. The right answer depends on the pair shown, so it is read from the page data.
  await page.goto(SITE);
  await page.getByRole("button", { name: "Francés", exact: true }).click();
  for (let i = 0; i < 4; i++) {
    await page.locator("#demo .naipe").click();
    await page.locator("#demo .mando-si:enabled").click();
    await page.waitForFunction((n) => document.querySelector("#demo .fin") || document.querySelector("#demo .paso").textContent.includes(String(n)), i + 2);
  }
  await page.getByRole("button", { name: "Hacer el miniexamen" }).click();
  for (let i = 0; i < 4; i++) {
    const buena = await page.evaluate(() => {
      const datos = JSON.parse(document.querySelector("#demo-datos").textContent);
      const palabra = document.querySelector("#demo .naipe strong").textContent;
      return datos.palabras.find((p) => p.fr === palabra).es === document.querySelector("#demo .otra-palabra").textContent;
    });
    await page.locator(buena ? "#demo .mando-si" : "#demo .mando-no").click();
  }
  assert.match(await page.locator("#demo").innerText(), /Cadena completa/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await page.locator("#menu").getByRole("link", { name: "Pro", exact: true }).click();
  assert.equal(await page.locator("#menu").evaluate((m) => m.matches(":popover-open")), false);
  assert.match(page.url(), /#pro$/);
  assert.deepEqual(errors, []);

  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await plain.goto(SITE);
  assert.equal(await plain.getByRole("heading", { level: 1 }).isVisible(), true);
  assert.equal(await plain.locator(".hero-store").isVisible(), true);
  await browser.close();
  console.log("PASS: 5 front pages, 6 widths, accessibility in both themes, links, images, demo, menu, no-JS and console.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
