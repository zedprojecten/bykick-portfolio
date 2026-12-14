import { vitrine } from "./vitrine.js";
import inhoud from "../inhoud.js";

function verwijderDecor(ruimte) {
  // De tijdlijn wijzigt visible opnieuw tijdens iedere scroll. Ontkoppel
  // alleen de modellen. De tijd en geluiden van de motor blijven beschikbaar.
  for (const naam of [
    "rings",
    "tunnel",
    "plasma",
    "ringforcefield",
    "smoketrail",
    "snowparticles",
    "floor",
    "roomring",
    "lightroom",
    "groundsmoke",
    "ceilingsmoke",
    "textcylinder",
    "ambientparticles",
  ]) {
    for (const [sleutel, deel] of Object.entries(ruimte[naam])) {
      if (/^mesh\d*$/.test(sleutel)) deel.removeFromParent();
    }
    for (const deel of ruimte[naam].meshes ?? []) deel.removeFromParent?.();
  }
  const m = ruimte.___composerPass.material;
  m.fragmentShader = m.fragmentShader.replace(
    "sceneColor += diagonalGradient",
    "sceneColor += .016 * diagonalGradient",
  );
  m.needsUpdate = true;
}

export async function poort(controller, grafisch, rondgang) {
  await controller.ready;
  const ruimte = controller.scrollComposers
    .map((laag) => laag.passes[0].scene)
    .find((scene) => scene.containerparticles);
  verwijderDecor(ruimte);
  const tijd = { value: 0 };
  // De originele galerij blijft op het heldere deel van de tijdlijn.
  ruimte.timeline.pause().progress(0.76);
  ruimte.timeline.progress = () => ruimte.timeline;
  return rondgang(
    ruimte,
    controller,
    grafisch.renderer,
    tijd,
    inhoud.links,
    (vakken) => vitrine(ruimte, grafisch, tijd, vakken),
  );
}
