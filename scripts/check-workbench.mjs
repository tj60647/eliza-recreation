// Pass another v2 workbench URL to reuse just the frame checks.
// Without an argument, test ELIZA's production build and script viewer.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import next from "next";
import { chromium } from "playwright";

async function checkFrame(page, width, height) {
  await page.setViewportSize({ width, height });
  const bounds = await page.evaluate(async () => {
    await document.fonts.ready;
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const split = rect(".ds-split");
    const header = rect(".ds-topbar");
    const footer = rect(".ds-statusbar");
    const first = rect(".ds-split > :first-child");
    const last = rect(".ds-split > :last-child");
    const root = document.documentElement;
    return {
      tool: root.dataset.dsPage, width: root.scrollWidth, height: root.scrollHeight,
      left: first.left, right: last.right, top: header.top, bottom: footer.bottom,
      gapAbove: split.top - header.bottom, gapBelow: footer.top - split.bottom,
    };
  });
  assert.deepEqual(bounds, {
    tool: "tool", width, height, left: 0, right: width, top: 0, bottom: height,
    gapAbove: 0, gapBelow: 0,
  }, `The workbench must fill the window at ${width} × ${height}`);
  console.log(`Full workbench at ${width} × ${height}`);
}

async function checkEliza(page) {
  // A full-width wrapper can still hide a centered reading column inside.
  const geometry = await page.evaluate(() => {
    const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ds-margin"));
    const intro = document.querySelector("#introduction");
    return {
      margin, left: document.querySelector("h1").getBoundingClientRect().left,
      right: document.querySelector(".workspace > .fold").getBoundingClientRect().left
        - document.querySelector(".entry").getBoundingClientRect().right,
      introOverflow: intro.scrollHeight - intro.clientHeight,
    };
  });
  assert.ok(geometry.left <= geometry.margin && geometry.right <= geometry.margin, JSON.stringify(geometry));
  assert.equal(geometry.introOverflow, 0);
}

async function checkNotesSwitch(page) {
  const setting = page.getByRole("switch", { name: "Show reasoning and references" });
  const input = page.locator("#message");
  const notes = page.locator(".notes");
  const prompt = page.locator("article .human p").first();
  const response = page.locator("article samp").first();
  assert.equal(await setting.isChecked(), false);
  assert.equal(await notes.first().isVisible(), false);
  assert.equal(await prompt.textContent(), "Computers make me nervous.");
  assert.equal(await response.textContent(), "DO COMPUTERS WORRY YOU");
  await setting.click();
  assert.equal(await setting.isChecked(), true);
  await page.getByRole("button", { name: "Try “Computers make me happy.”" }).click();
  assert.equal(await prompt.textContent(), "Computers make me happy.");
  assert.equal(await response.textContent(), "DO COMPUTERS WORRY YOU");
  await page.getByRole("button", { name: "Restore the original line" }).click();
  assert.equal(await prompt.textContent(), "Computers make me nervous.");
  await page.locator(".references > summary").first().click();
  await input.fill("I remember my first day.");
  await page.locator("#show-notes-label").click();
  assert.equal(await setting.isChecked(), false);
  assert.equal(await notes.first().isVisible(), false);
  assert.equal(await input.inputValue(), "I remember my first day.");
  await input.press("Enter");
  assert.equal(await page.locator("article samp").last().textContent(), "DO YOU OFTEN THINK OF YOUR FIRST DAY");
  assert.equal(await notes.last().isVisible(), false);
  await setting.press("Space");
  assert.equal(await page.locator(".references ol").first().isVisible(), true);
  assert.equal(await notes.last().isVisible(), true);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator("#restart").click();
  assert.equal(await setting.isChecked(), true);
  assert.equal(await page.locator("article").count(), 0);
  await page.locator("#sample-picker").selectOption({ label: "Computers make me nervous." });
  assert.equal(await input.inputValue(), "Computers make me nervous.");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.reload();
  assert.equal(await setting.isChecked(), false);
  assert.equal(await notes.first().isVisible(), false);
  console.log("Reasoning and references switch passed");
}

async function checkStrip(button, name, frame) {
  const strip = await button.boundingBox();
  assert.equal(await button.locator("span:visible").textContent(), name);
  assert.equal(strip.y, frame.y);
  assert.equal(strip.height, frame.height);
  assert.ok(strip.width >= 24 && strip.width <= 32);
  return strip;
}

async function checkScript(page) {
  assert.equal(await page.locator(".ds-topbar .fold, .ds-statusbar .fold, .ds-statusbar a").count(), 0);
  const divider = page.getByRole("separator");
  const intro = page.locator("#introduction");
  const before = await intro.boundingBox();
  await page.waitForFunction(() => document.querySelector(".ds-split").style.gridTemplateColumns);
  await divider.press("ArrowRight");
  const resized = await intro.boundingBox();
  assert.ok(resized.width > before.width);
  const foldIntro = page.getByRole("button", { name: "Fold ELIZA introduction" });
  const restoreIntro = page.getByRole("button", { name: "Open ELIZA introduction" });
  const chat = page.locator(".chat");
  const frame = await page.locator(".ds-split").boundingBox();
  assert.equal(await intro.locator(".intro-heading .fold").innerText(), "Fold");
  assert.ok(await foldIntro.locator("svg:first-child").isVisible());
  const toggle = page.getByRole("button", { name: "Open DOCTOR script" });
  const right = await checkStrip(toggle, "DOCTOR script", frame);
  assert.equal(right.x + right.width, frame.width);
  await foldIntro.click();
  const left = await checkStrip(restoreIntro, "ELIZA", frame);
  assert.equal(left.x, 0);
  assert.equal(await divider.isVisible(), false);
  assert.equal((await chat.boundingBox()).width, frame.width - left.width - right.width);
  assert.equal(await page.locator("#sample-picker").isVisible(), true);
  await restoreIntro.click();
  assert.equal((await intro.boundingBox()).width, resized.width);
  await divider.press("ArrowLeft");

  const input = page.locator("#message");
  const current = page.locator("#doctor-script [aria-current]");
  await input.fill("An unfinished line");
  await toggle.click();
  const foldScript = page.getByRole("button", { name: "Fold DOCTOR script" });
  assert.equal(await page.locator("#doctor-script .ds-drawer-head .fold").innerText(), "Fold");
  assert.ok(await foldScript.locator("svg:last-child").isVisible());
  const file = readFileSync(new URL("../public/DOCTOR.txt", import.meta.url), "utf8");
  assert.equal((await page.locator("#doctor-script pre").textContent()).trimEnd(), file.trimEnd());
  assert.equal((await current.textContent()).trim(), "(DO COMPUTERS WORRY YOU)");
  await page.getByLabel("Jump to a rule").selectOption({ label: "ALIKE" });
  assert.match(await current.textContent(), /ALIKE 10/);
  const combined = await chat.boundingBox();
  await foldIntro.click();
  assert.ok((await chat.boundingBox()).width > combined.width);
  assert.equal(await current.isVisible(), true);
  const listing = page.locator("#doctor-script pre");
  const scroll = await listing.evaluate(element => (element.scrollTop = 275));
  await foldScript.click();
  assert.equal((await chat.boundingBox()).width, frame.width - left.width - right.width);
  await toggle.click();
  assert.equal(await listing.evaluate(element => element.scrollTop), scroll);
  assert.match(await current.textContent(), /ALIKE 10/);
  await restoreIntro.click();
  await listing.focus();
  await page.keyboard.press("Escape");
  assert.equal(await input.inputValue(), "An unfinished line");
  await page.getByRole("button", { name: "About ELIZA" }).click();
  const about = page.getByRole("dialog");
  const version = about.locator("details");
  assert.equal(await version.evaluate(detail => detail.open), false);
  await about.getByText("Which version is this?").click();
  const interpreter = about.getByRole("link", { name: "JavaScript interpreter" });
  assert.match(await interpreter.getAttribute("href"), /\/eliza-recreation\/blob\/.+\/lib\/eliza\.mjs$/);
  const transcription = about.getByRole("link", { name: /Anthony Hay/ });
  assert.match(await transcription.getAttribute("href"), /\/anthay\/ELIZA\/.+DOCTOR.+\.txt$/);
  const rule = about.getByRole("link", { name: "rule for “computers”" });
  assert.equal(await rule.getAttribute("href"), `${await transcription.getAttribute("href")}#L150-L161`);
  const restored = about.getByRole("link", { name: "restored ELIZA program" });
  assert.equal(await restored.getAttribute("href"), "https://github.com/rupertl/eliza-ctss");
  await about.getByRole("button", { name: "View DOCTOR script" }).click();
  assert.equal(await about.isVisible(), false);
  assert.equal((await page.locator("#doctor-script pre").textContent()).trimEnd(), file.trimEnd());
  await page.keyboard.press("Escape");
  assert.equal(await input.inputValue(), "An unfinished line");
  await input.fill("I remember my first day.");
  await toggle.click();
  await input.press("Enter");
  await page.locator('#doctor-script [aria-current][data-number="54"]').waitFor();
  assert.match(await current.textContent(), /DO YOU OFTEN THINK OF 4/);
  await foldScript.click();
  await page.getByRole("switch", { name: "Show reasoning and references" }).click();
  await page.locator(".reasoning > summary").last().click();
  await page.locator(".trace > summary").last().click();
  await page.getByRole("button", { name: "View line 52", exact: true }).click();
  await page.locator('#doctor-script [aria-current][data-number="52"]').waitFor();
  assert.match(await current.textContent(), /REMEMBER 5/);
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await foldIntro.innerText(), "Fold");
  await foldIntro.click();
  assert.equal(await restoreIntro.innerText(), "Open");
  assert.equal(await intro.evaluate(el => el.scrollHeight - el.clientHeight), 0);
  assert.equal(await page.locator(".terminal").isVisible(), false);
  await restoreIntro.click();
  assert.equal(await page.locator(".terminal").isVisible(), true);
  await toggle.click();
  assert.equal(await input.isVisible(), false);
  await foldScript.click();
  assert.equal(await input.isVisible(), true);
  assert.equal(await page.locator("article").count(), 2);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  console.log("Divider, script navigation, reply tracking, draft and phone checks passed");
}

const external = process.argv[2];
const app = external ? null : next({ dev: false });
let server, browser;
try {
  let url = external;
  if (app) {
    await app.prepare();
    server = createServer(app.getRequestHandler());
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    url = `http://127.0.0.1:${server.address().port}/`;
  }
  browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  const page = await browser.newPage();
  await page.goto(url);
  for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080]]) {
    await checkFrame(page, width, height);
    if (app) await checkEliza(page);
  }
  if (app) {
    await checkNotesSwitch(page);
    await checkScript(page);
  }
} finally {
  await browser?.close();
  server?.close();
  await app?.close();
}
