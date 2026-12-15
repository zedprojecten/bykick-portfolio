import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

import { ingebouwdeMotor } from "../studio-bron/inbouw.mjs";
import { PerspectiveCamera } from "three";
import inhoud from "../src/studio/inhoud.js";
import { kijkpunten } from "../src/studio/besturing.js";
import { maakRoute, pad, eersteVak, vrij, wandelen } from "../src/studio/route.js";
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

test("Elk logo heeft een eigen volume en is vanaf de ingang bereikbaar", () => {
  const merken = inhoud.links.map(({vdb}) => vdb);
  for (const naam of ["linkedin", "bykick", "worktailored", "vonk", "haarlemwonen", "svdb", "laboetie", "loft", "nearme"]) {
    assert.ok(merken.includes(naam), naam);
  }
  assert.equal(new Set(merken).size, merken.length);
  for (const naam of merken) {
    assert.ok(statSync("public/warehouse/assets/images/volumes/" + naam + ".ktx2").size > 0);
  }
  const routepunten = pad(1.6, route);
  for (const [i, vak] of route.haltes.entries()) {
    const doel = routepunten[eersteVak + i].pos;
    assert.equal(doel.x, vak.x);
    assert.ok(vrij(doel) && wandelen(routepunten[1].pos, doel));
  }
});

test("De rij groeit in de breedte en de laatste capsule blijft apart van de terugkeer", () => {
  for (const aantal of [4, 9, 10, 12, 14]) {
    const { haltes, lengte, fase } = maakRoute(aantal);
    assert.equal(haltes.length, aantal);
    assert.equal(new Set(haltes.map(h => h.vak)).size, aantal);
    for (const aspect of [375 / 812, 768 / 1024, 16 / 9]) {
      const ingang = pad(aspect, maakRoute(aantal))[1];
      for (const h of haltes) {
        const half = Math.tan(ingang.fov * Math.PI / 360) * aspect * (ingang.pos.z - h.z);
        assert.ok(Math.abs(h.x) + 0.92 < half);
      }
    }
    for (let i = 1; i < aantal; i++) {
      assert.ok(haltes[i].x - haltes[i - 1].x >= 1.83);
      assert.ok(fase(haltes[i].rit) > fase(haltes[i - 1].rit));
    }
    assert.ok(lengte - 1.02 - haltes.at(-1).rit > 0.88);
  }
});

test("De aanraakpunten van de capsules blijven vrij bij een lange rij op mobiel", () => {
  for (const aantal of [9, 10, 11, 12, 13, 14]) {
    const rij = maakRoute(aantal);
    const knoppen = kijkpunten(inhoud.links.concat(Array(5).fill({ title: "Test" })), rij.haltes);
    const werken = knoppen.punten.filter(p => p.i >= eersteVak);
    assert.equal(werken.length, aantal);
    for (const [w, h] of [[320, 720], [375, 812], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
      const ingang = pad(w / h, rij)[1];
      const camera = new PerspectiveCamera(ingang.fov, w / h, 0.035, 90);
      camera.position.copy(ingang.pos);
      camera.rotation.x = ingang.helling;
      camera.updateMatrixWorld(true);
      knoppen.projecteer(camera, w, h);
      for (const [i, { scherm: p }] of werken.entries()) {
        assert.ok(p.x >= 22 && p.x <= w - 22 && p.y >= 85 && p.y <= h - 78);
        for (const { scherm: q } of werken.slice(0, i)) {
          assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 44, w + "px bij " + aantal + " werken");
        }
      }
    }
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
