// Gebruik na een build met bijvoorbeeld node scripts/studio-smoke.mjs http://localhost:5180/
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, devices } from "playwright";
import {
  traject,
  station,
  laatste,
  landing,
  route,
} from "../src/studio/traject.js";

const adres = new URL(process.argv[2] ?? "http://localhost:5180/");
const map = ".vite/controle/" + adres.hostname;
await mkdir(map, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const klein = width < height;
    const pagina = await browser.newPage({
      ...(klein ? devices["iPhone 13"] : {}),
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const fouten = [];
    pagina.on("pageerror", (e) => fouten.push(e.message));
    pagina.on("response", (r) => {
      if (r.status() >= 400) fouten.push([r.status(), r.url()]);
    });
    await pagina.goto(adres.href, { waitUntil: "domcontentloaded" });
    const rit = pagina.locator("[data-studioroute]");
    await rit.waitFor({ state: "attached" });
    await pagina.locator("[data-begin]").waitFor({ state: "visible" });
    const vlak = await rit.evaluateHandle((el) => {
      let ouder = el.parentElement;
      while (ouder && !/(auto|scroll)/.test(getComputedStyle(ouder).overflowY))
        ouder = ouder.parentElement;
      return ouder;
    });
    const ga = async (px) => {
      await vlak.evaluate(
        (el, y) => el.scrollTo({ top: y, behavior: "instant" }),
        px,
      );
    };
    const foto = async (naam) => {
      await pagina.waitForTimeout(900);
      await pagina.screenshot({
        path: map + "/" + width + "-" + naam + ".jpg",
        quality: 93,
      });
    };
    await pagina.waitForTimeout(3600);
    const boven = await rit.evaluate((el) => el.offsetTop);
    const baan = traject(boven, height, width);
    const geschiedenis = await pagina.evaluate(() => history.length);
    assert.equal(await pagina.locator("#selected-work article").count(), 23);
    assert.equal(await pagina.locator("#webgl").count(), 0);
    await ga(boven - 3.8 * height);
    await pagina
      .locator("#verkennen")
      .waitFor({ state: "attached", timeout: 45000 });
    await ga(boven - 0.78 * height);
    await foto("vlucht");
    await ga(baan.pixel(station));
    await pagina.locator(".studio-laag[data-interactie]").waitFor();
    await foto("station");
    await ga(baan.pixel(landing + route.stops[0]));
    await pagina.locator("#verkennen").waitFor({ state: "visible" });
    await foto("studio");
    await ga(baan.pixel(laatste));
    await foto("capsule");
    await ga(baan.pixel(laatste + 0.54));
    await foto("terug");
    // Een langzame uitloop schrijft meerdere frames dezelfde eindpositie.
    await vlak.evaluate(async (el) => {
      const bodem = el.scrollHeight - el.clientHeight;
      for (let frame = 0; frame < 20; frame++) {
        el.scrollTop = bodem;
        await new Promise(requestAnimationFrame);
      }
    });
    await pagina.waitForFunction((el) => el.scrollTop === 0, vlak, {
      timeout: 5400,
    });
    await foto("hello");
    assert.equal(await vlak.evaluate((el) => el.scrollTop), 0);
    assert.ok(
      await pagina
        .locator("[data-begin]")
        .evaluate(
          (el) =>
            Math.abs(el.getBoundingClientRect().top) < 1 &&
            !document.documentElement.hasAttribute("data-terug"),
        ),
    );
    assert.equal(await pagina.locator("#webgl").count(), 1);
    assert.equal(await pagina.evaluate(() => history.length), geschiedenis);
    await pagina.mouse.wheel(0, 330);
    await pagina.waitForFunction((el) => el.scrollTop > 120, vlak);
    assert.deepEqual(fouten, []);
    console.log(
      width + "x" + height,
      "Studio, terugkeer en opnieuw scrollen gelukt",
    );
    await pagina.close();
  }
} finally {
  await browser.close();
}
