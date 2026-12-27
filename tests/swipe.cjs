// Same setup as smoke.cjs; tests the real pointer gesture: right, «I knew it»; left, «I didn't». Nothing else.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.goto(process.env.SITE_URL || "http://127.0.0.1:4173");
  await page.getByRole("button", { name: "Francés", exact: true }).click();
  const card = page.locator("#demo .naipe");
  const word = () => page.locator("#demo .naipe strong").innerText();
  const paso = (n) => page.waitForFunction((x) => document.querySelector("#demo .paso").textContent.includes(`${x} de 4`), n);
  const arrastra = async (dx, dy = 5) => {
    const box = await card.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 8 });
    return box;
  };
  await card.scrollIntoViewIfNeeded();
  const primera = await word();

  // Before turning the card over there is nothing to answer.
  await arrastra(150);
  await page.mouse.up();
  assert.equal(await word(), primera);
  assert.equal(await page.locator("#demo .mando-si").isDisabled(), true);

  await card.click();
  await page.locator("#demo .mando-si:enabled").waitFor();
  const antes = await arrastra(120);
  assert.ok((await card.boundingBox()).x > antes.x + 60, "Card must follow the pointer before release");
  assert.match(await page.locator("#demo .sello-si").innerText(), /Lo sabía/);
  await page.mouse.up();
  await paso(2);

  // A short drag, or an upward one, springs back without answering.
  const segunda = await word();
  await card.click();
  await page.locator("#demo .mando-no:enabled").waitFor();
  for (const [dx, dy] of [[25, 0], [0, -160], [0, 160]]) {
    await arrastra(dx, dy);
    await page.mouse.up();
    assert.equal(await word(), segunda);
  }
  await arrastra(-120);
  await page.mouse.up();
  await paso(3);

  await card.focus();
  await page.keyboard.press("Enter");
  await page.locator("#demo .mando-si:enabled").waitFor();
  await page.keyboard.press("ArrowLeft");
  await paso(4);

  // With reduced motion the card changes at once.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Hacer el miniexamen" }).waitFor();
  await browser.close();
  console.log("PASS: tracking, release, cancel, 2 directions, keyboard and reduced motion.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
