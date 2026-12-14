import { Box3, Vector3, MathUtils } from "three";
import { opname } from "./route.js";

const { clamp, radToDeg } = MathUtils;

// Bewaar de buitenste punten per klein volume. Bij het draaien hoeven we
// dan geen honderdduizenden hoekpunten opnieuw naar schermruimte te brengen.
export function meetVoertuig(model) {
  model.updateWorldMatrix(true, true);
  const doos = new Box3().setFromObject(model, true);
  const midden = doos.getCenter(new Vector3());
  const stap = doos.getSize(new Vector3()).length() / 35;
  const vakken = new Map(),
    p = new Vector3();
  model.traverse((deel) => {
    if (!deel.isMesh) return;
    const pos = deel.geometry.attributes.position;
    deel.geometry.computeBoundingBox();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(deel.matrixWorld).sub(midden);
      const vak =
        Math.round(p.x / stap) * 4096 +
        Math.round(p.y / stap) * 64 +
        Math.round(p.z / stap);
      const ander = vakken.get(vak);
      if (!ander) vakken.set(vak, p.clone());
      else if (p.lengthSq() > ander.lengthSq()) ander.copy(p);
    }
  });
  const links = midden.x < 0;
  return {
    model,
    doos,
    midden,
    profiel: [...vakken.values()],
    straal: links ? 4.85 : 3.18,
    begin: {
      hoek: links ? 0.92 : -0.33,
      hoogte: links ? 0.16 : 0.17,
      zoom: 1,
      focus: midden.clone(),
    },
  };
}

// De camera draait in de bestaande hal. Kort de baan vloeiend in aan
// de kant van de draagkolommen. De optische zoom verandert die baan niet.
export function detailopname(maat, blik, aspect) {
  const { midden, profiel, straal } = maat;
  const { hoek, hoogte, zoom, focus } = blik;
  const naarOog = new Vector3().setFromSphericalCoords(
    1,
    Math.PI / 2 - hoogte,
    hoek,
  );
  const uit = Math.max(0, naarOog.x * Math.sign(midden.x));
  const vrijeBreedte = 5.94 - Math.abs(midden.x);
  const afstand =
    straal / (1 + ((straal * uit) / vrijeBreedte) ** 8) ** (1 / 8);
  const oog = midden.clone().addScaledVector(naarOog, afstand);
  oog.y = Math.max(0.18, oog.y);
  const rechts = new Vector3(Math.cos(hoek), 0, -Math.sin(hoek));
  const boven = new Vector3().crossVectors(naarOog, rechts);
  let l = Infinity,
    r = -Infinity,
    b = -Infinity,
    o = Infinity;
  for (const p of profiel) {
    const d = afstand - p.dot(naarOog);
    const x = p.dot(rechts) / d,
      y = p.dot(boven) / d;
    l = Math.min(l, x);
    r = Math.max(r, x);
    o = Math.min(o, y);
    b = Math.max(b, y);
  }
  // Het midden van het silhouet verschuift in perspectief, vooral als
  // een voorwiel dichter bij de lens komt dan het achterwiel.
  const doel = midden
    .clone()
    .addScaledVector(
      rechts,
      afstand * Math.tan((Math.atan(l) + Math.atan(r)) * 0.5),
    )
    .addScaledVector(
      boven,
      afstand * Math.tan((Math.atan(o) + Math.atan(b)) * 0.5),
    );
  const vulling = clamp(0.81 + (0.9 - aspect) * 0.1, 0.75, 0.88);
  let lens = Math.max((r - l) / (2 * vulling * aspect), (b - o) / 1.46);
  // Bij een steile blik van boven draait de horizontale as mee tijdens
  // het centreren. Controleer de randen nogmaals in het uiteindelijke vlak.
  const as = oog.clone().sub(doel).normalize();
  rechts.set(as.z, 0, -as.x).normalize();
  boven.crossVectors(as, rechts);
  const afstandTotDoel = oog.distanceTo(doel);
  const verschil = midden.clone().sub(doel);
  const q = new Vector3();
  for (const p of profiel) {
    q.copy(p).add(verschil);
    const d = afstandTotDoel - q.dot(as);
    lens = Math.max(
      lens,
      Math.abs(q.dot(rechts)) / (d * aspect * 0.88),
      Math.abs(q.dot(boven)) / (d * 0.77),
    );
  }
  // Verplaats het richtpunt in hoekruimte. Ook een onderdeel op de
  // voorgrond blijft zichtbaar wanneer de lens sterk vergroot.
  if (zoom > 1) {
    const richting = focus.clone().sub(oog).setLength(afstandTotDoel);
    doel.lerp(richting.add(oog), 1 - zoom ** -1.6);
  }
  const beeld = opname(
    null,
    oog.x,
    oog.y,
    oog.z,
    doel.x,
    doel.y,
    doel.z,
    radToDeg(2 * Math.atan(lens / zoom)),
  );
  // Houd de bovenkant van het oorspronkelijke kader aan bij inzoomen.
  // Dit voorkomt omslaan recht boven een detail naast de middenas.
  beeld.boven = boven;
  return beeld;
}
