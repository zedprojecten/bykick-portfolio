import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

import { ingebouwdeMotor } from "../studio-bron/inbouw.mjs";
import { maakRoute } from "../src/studio/route.js";
import { traject, station, laatste, einde, route, kristallen, landing } from "../src/studio/traject.js";

const lees = bestand => readFileSync(bestand, "utf8");
const projecten = JSON.parse(lees("src/projecten.json"));
const verhalen = JSON.parse(lees("src/artikelen/verhalen.json"));

test("Het portfolio staat op de domeinroot met het geselecteerde portret en de eigen navigatie", () => {
  const html = lees("index.html");
  assert.match(html, /<title>by Kick \| Kick Zürlohe<\/title>/);
  assert.match(html, /content="noindex,nofollow"/);
  assert.match(lees("src/scene.js"), /imageUrl: "\/img\/kick\.webp"/);
  assert.match(lees("src/artikelen/index.jsx"), /href="\/"\s+data-pad="\/"/);
  for (const bestand of ["index.html", "src/route.jsx", "src/werk.jsx", "src/scene.js", "src/artikelen/index.jsx", "src/thema.js"]) {
    assert.doesNotMatch(lees(bestand), /concept-portfolio-blue/);
  }
  for (const pad of ["img/kick.webp", "klank.mp3", "model/hello.gltf", "model/cursor.glb", "studio/projecten/worktailored/achtergrond.webp"]) {
    assert.ok(statSync("public/" + pad).size > 0, pad);
  }
});

test("WorkTailored staat vooraan en alle 23 projecten hebben een eigen route en lokale beelden", () => {
  assert.equal(projecten[0].slug, "worktailored");
  assert.equal(projecten[0].label, "Spotlight");
  assert.equal(projecten.length, 23);
  assert.equal(new Set(projecten.map(p => p.slug)).size, projecten.length);
  for (const { slug, id, url } of projecten) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.equal(new URL(url).protocol, "https:");
    assert.ok(verhalen[id]?.sections.length >= 2, id);
    for (const scherm of ["laptop", "tablet", "telefoon"]) {
      assert.ok(statSync("public/studio/projecten/" + id + "/" + scherm + ".webp").size > 0, id);
    }
    const kaart = "public/work/" + id;
    assert.ok(!readFileSync(kaart + ".webp").equals(readFileSync(kaart + "-hover.webp")), id);
  }
});

test("Eén homepage bedient het sterrenveld, de Studio en de terugkeer", () => {
  const bron = lees("src/scene.js");
  assert.doesNotMatch(bron, /cnt\.gltf|Something Extraordinary/);
  const bestanden = ingebouwdeMotor();
  const motor = bestanden.get("/warehouse/assets/wereld.js");
  assert.ok(motor.includes("webgl_switch_scene"));
  assert.ok(!motor.includes("await f.ready,f.start()"));
  assert.ok(!bestanden.get("/warehouse/assets/start.js").includes('document.createElement("style")'));
  assert.deepEqual(kristallen, ["apps", "websites", "studio"]);
  assert.ok(lees("src/contact.js").includes("mailto:hi@bykick.nl"));
});

test("De laatste capsule blijft apart van de terugkeer, ook bij meer projecten", () => {
  for (const aantal of [4, 9, 10, 12, 14]) {
    const { haltes, lengte, fase } = maakRoute(aantal);
    assert.equal(haltes.length, aantal);
    for (let i = 1; i < aantal; i++) {
      assert.notEqual(haltes[i].vak, haltes[i - 1].vak);
      assert.ok(fase(haltes[i].rit) > fase(haltes[i - 1].rit));
    }
    assert.ok(lengte - 1.02 - haltes.at(-1).rit > 0.88);
  }
});

test("Alle schermformaten kunnen stoppen, omkeren en het echte einde bereiken", () => {
  for (const [breed, hoog] of [[1920,1080], [1676,1284], [1440,900], [1366,768],
    [1024,768], [768,1024], [430,932], [390,844], [375,812], [844,390]]) {
    const boven = hoog * 18;
    const baan = traject(boven, hoog, breed);
    const op = (y) => baan.stand(baan.pixel(y));
    assert.equal(baan.stand(boven - 1.5 * hoog).nadering, 0);
    assert.equal(op(station).nadering, 1);
    for (const y of [station, 2.35, 3.35, landing, ...route.stops.map(r => landing + r), einde]) {
      assert.ok(Math.abs(y - baan.positie(Math.round(baan.pixel(y)))) < 0.001);
    }
    assert.equal(op(laatste).vertrek, 0);
    assert.equal(op(laatste).terug, 0);
    assert.equal(op(einde).terug, 1);
    const maximaal = boven + baan.hoogte - hoog;
    assert.ok(maximaal >= baan.pixel(einde) && maximaal < baan.pixel(einde) + 1);
    assert.ok(baan.positie(maximaal) < landing + route.lengte - 1);
  }
});
