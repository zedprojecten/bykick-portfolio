import * as T from "three";
import { dieptelicht } from "./schaduw.js";
import { maakVoertuigen } from "./autos.js";
import { bureau } from "./bureau/index.js";
import { galerij } from "./galerij.js";
import { reflecteer } from "./venster.js";
import { schetskamer } from "./schetskamer.js";
import { gym, lounge } from "./interieur/index.js";
import { maakHal } from "./hal.js";
import { maakRoute, vakken, uitbouw } from "./route.js";
import { besturing } from "./besturing.js";

// Het ophalen loopt parallel aan de preloader van de drie werelden.
export const inrichting = Promise.all([
  maakVoertuigen(),
  bureau(),
  schetskamer(),
  gym(),
  lounge(),
]);

export async function rondgang(
  ruimte,
  motor,
  renderer,
  tijd,
  links,
  plaatsGlas,
) {
  // De renderer van de ruimte (r165) verwacht de oude optionele materiaalhook.
  const koppel = (groep) =>
    groep.traverse(({ material, geometry }) => {
      if (material) material.onBuild ??= () => {};
      for (const veld of Object.values(geometry?.attributes ?? {})) {
        (veld.data ?? veld)._updateRange ??= { offset: 0, count: -1 };
      }
    });
  const groep = new T.Group();
  groep.name = "Waarderpolder";
  ruimte.add(groep);
  const route = maakRoute(links.length);
  const { stops, lengte, haltes } = route;
  ruimte.height = lengte - 1;
  ruimte.initialScrollAutocenter = stops[0] / lengte;
  const toon = plaatsGlas(vakken);
  const bediening = besturing(ruimte, motor, route, links);
  const beweegVakken = await galerij(ruimte, bediening, haltes, links);
  ruimte.finalScrollAutocenter = stops.at(-1) / lengte;
  ruimte.autoCenter = (motor) => {
    const rit = ruimte.progress * lengte;
    const halte = stops.reduce((a, b) =>
      Math.abs(a - rit) < Math.abs(b - rit) ? a : b,
    );
    if (Math.abs(rit - halte) > 0.01)
      motor.centerScroll(motor.scroll.y + halte - rit, 1.65);
  };
  const stappen = [];
  let ruit;
  dieptelicht(ruimte);
  const hal = maakHal(groep, ruimte, renderer);
  koppel(groep);
  function zet(deel, x, z, hoek = 0) {
    koppel(deel);
    deel.position.set(x, 0, z);
    deel.rotation.y = hoek;
    groep.add(deel);
    deel.updateMatrixWorld(true);
    if (deel.userData.beweeg) stappen.push(deel.userData.beweeg);
    hal.gewijzigd();
  }
  let voortgang;
  ruimte.beforeRenderCbs.unshift(() => {
    tijd.value = performance.now() * 0.001;
    voortgang = ruimte.progress;
    const rit = voortgang * lengte;
    bediening.beweeg(rit, tijd.value);
    beweegVakken(rit, tijd.value);
    for (const stap of stappen) stap(tijd.value);
    groep.updateMatrixWorld(true);
    // Alleen de callbacks van de bestaande deeltjesmotor, audio en pijlen
    // lezen de korte fase. De camera en scrollbesturing volgen de hele rit.
    ruimte.progress = route.fase(rit);
  });
  ruimte.beforeRenderCbs.push(() => {
    ruimte.progress = voortgang;
    ruimte.___composerPass.material.uniforms.uRingProximity.value = 0;
    ruimte.___composerPass.material.uniforms.galerij.value =
      T.MathUtils.smoothstep(ruimte.progress * lengte, 5.85, haltes[0].rit);
    toon(haltes[ruimte.containerparticles.currentLink].vak);
    ruit?.(ruimte.camera, tijd.value);
    hal.teken(ruimte.camera, tijd.value);
  });
  const [[roadster, tiger], werkplek, kamer, sport, zit] = await inrichting;
  zet(roadster, -3.38, 4.87, -1.4);
  zet(tiger, 3.38, 4.87, -0.99);
  bediening.voertuigen(roadster, tiger);
  zet(werkplek, 0, -4.3);
  zet(kamer, 0, -6.03);
  const spiegel = new T.Scene();
  spiegel.matrixWorldAutoUpdate = false;
  spiegel.background = ruimte.background;
  spiegel.environment = ruimte.environment;
  spiegel.fog = ruimte.fog;
  spiegel.children = [groep];
  ruit = reflecteer(ruimte, spiegel, renderer, kamer);
  zet(sport, 8.65 + uitbouw, 1.3, -Math.PI / 2);
  zet(zit, -8.65 - uitbouw, 1.3, Math.PI / 2);

  await bereidBeeldenVoor(renderer, ruimte, spiegel, kamer);
  if (!ruimte.isSceneVisible) {
    const doel = renderer.getRenderTarget();
    ruimte.composer.render();
    renderer.setRenderTarget(doel);
  }
}

// De ruit ziet de hal zonder de schetskamer, de vloer ook de kamer.
// Allebei tekenen ze zonder slagschaduw. Laat de grafische kaart voor
// die twee lichtstanden en voor het hoofdbeeld vooraf de shaders bouwen.
async function bereidBeeldenVoor(renderer, ruimte, spiegel, kamer) {
  function compileer(beeld, metKamer) {
    const doel = renderer.getRenderTarget();
    const schaduw = renderer.shadowMap.enabled;
    const zichtbaar = kamer.visible;
    try {
      renderer.setRenderTarget(ruimte.composer.readBuffer);
      renderer.shadowMap.enabled = beeld === ruimte;
      kamer.visible = metKamer;
      return renderer.compileAsync(beeld, ruimte.camera);
    } finally {
      renderer.setRenderTarget(doel);
      renderer.shadowMap.enabled = schaduw;
      kamer.visible = zichtbaar;
    }
  }
  await compileer(spiegel, false);
  await compileer(spiegel, true);
  await compileer(ruimte, true);

  // Verdeel de eerste overdracht van materiaaltexturen over meerdere
  // beelden zodat de bezoeker ondertussen kan blijven scrollen.
  const kaarten = new Set();
  spiegel.traverse(({ material }) => {
    for (const waarde of Object.values(material ?? {})) {
      if (waarde?.isTexture && waarde.image && !waarde.isRenderTargetTexture)
        kaarten.add(waarde);
    }
  });
  let start = performance.now();
  for (const kaart of kaarten) {
    renderer.initTexture(kaart);
    if (performance.now() - start > 6) {
      await new Promise(requestAnimationFrame);
      start = performance.now();
    }
  }
  await new Promise(requestAnimationFrame);
}
