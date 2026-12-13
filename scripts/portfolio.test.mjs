import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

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
  for (const pad of ["img/kick.webp", "klank.mp3", "model/hello.gltf", "model/cnt.gltf", "model/cursor.glb", "studio/projecten/worktailored/achtergrond.webp"]) {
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
