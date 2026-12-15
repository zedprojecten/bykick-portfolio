import { Vector3, MathUtils } from "three";
import inhoud from "./inhoud.js";

// Eén vaste plaats per werk. De hartafstand houdt ook de brede voeten
// vrij van elkaar. De opening van de schetskamer blijft op de middenas.
export const stap = 2.04;
export const eersteAs = 3.09;
function verdeel(aantal) {
  const links = Math.floor(aantal / 2);
  return Array.from({ length: aantal }, (_, i) => ({
    x:
      i < links
        ? -eersteAs - stap * (links - i - 1)
        : eersteAs + stap * (i - links),
    y: 1.48,
    z: -5.3,
    schaal: 2.64,
  }));
}
export const vakken = verdeel(inhoud.links.length);
export const uitbouw = stap * Math.max(0, Math.ceil(vakken.length / 2) - 2);

const aanloop = [1.1, 2.4, 3.8, 5.1];
export const eersteVak = aanloop.length + 1;
const { lerp, clamp, smoothstep } = MathUtils;

export function maakRoute(aantal) {
  let honderdsten = 652;
  const haltes = verdeel(aantal).map((plek, vak) => {
    // De camera steekt het bureau één keer over, in dezelfde richting.
    if (vak) honderdsten += vak === Math.floor(aantal / 2) ? 108 : 52;
    return { ...plek, vak, rit: honderdsten / 100 };
  });
  const stops = [...aanloop, ...haltes.map((v) => v.rit)];
  const lengte = (honderdsten + 192) / 100;
  const begin = haltes[0].rit,
    einde = haltes.at(-1).rit;
  // De originele galerij verwacht de eerste en laatste keuze op vaste
  // momenten. Verleng alleen dit stuk, zonder de eerdere scènes te rekken.
  function fase(positie) {
    if (positie <= begin) return positie / 10;
    if (positie >= einde) return 1 - (lengte - positie) / 10;
    return lerp(0.652, 0.808, (positie - begin) / (einde - begin));
  }
  return { haltes, stops, lengte, fase };
}

export function opname(rit, x, y, z, tx, ty, tz, fov) {
  const pos = new Vector3(x, y, z);
  const blik = new Vector3(tx, ty, tz).sub(pos).normalize();
  return {
    rit,
    pos,
    hoek: Math.atan2(-blik.x, -blik.z),
    helling: Math.asin(blik.y),
    fov,
  };
}

export function pad(aspect, { haltes, lengte } = maakRoute(vakken.length)) {
  const breed = aspect > 1.86;
  const t = clamp((1.36 - aspect) / 0.88, 0, 1);
  // Richt op het logo. Laat bij staand beeld ruimte voor beide pijlen
  // en bij liggend beeld voor de twee lichtkragen en de titel onderaan.
  const afstand = 3.8;
  const glas = Math.max(
    40,
    (Math.atan(0.94 / (afstand * aspect)) * 360) / Math.PI,
  );
  const closeUp = ({ rit, x, y, z }) =>
    opname(rit, x, y - 0.03, z + afstand, x, lerp(1.38, 1.42, t), z, glas);
  const laatste = haltes.at(-1);
  // Houd de buitenste vitrines en hun aanraakvlakken binnen de uitsnede.
  const breedteRij = Math.max(-haltes[0].x, laatste.x) + 1.52;
  const entree = 12.18 + 0.86 * t;
  const kijkhoek = Math.max(
    lerp(0.78, 0.67, t),
    breedteRij / (entree - laatste.z),
  );
  return [
    opname(0, 0, 6.65, 13.69, 0, 1.1, -0.2, 68),
    opname(
      1.1,
      0,
      1.49,
      entree,
      0,
      2.18,
      -4,
      Math.max(
        lerp(breed ? 52 : 56, 88, t),
        (Math.atan(kijkhoek / aspect) * 360) / Math.PI,
      ),
    ),
    opname(
      2.4,
      -0.46 + t * 0.46,
      1.11,
      7.79 + t * 1.86,
      -3.23 + 0.1 * t,
      0.761,
      5.57 + 0.08 * t,
      Math.max(lerp(49, 78, t), (Math.atan(0.554 / aspect) * 360) / Math.PI),
    ),
    opname(
      3.8,
      0,
      lerp(1.17, 1.52, t),
      lerp(-2.2, -1.23, t),
      0,
      1.12,
      -4.35,
      lerp(52, 68, t),
    ),
    // De blik trekt over de monitoren, langs de deurstijl naar het bord.
    opname(
      5.1,
      0.64,
      2.13,
      -2.53,
      -0.42,
      1.96,
      -7.55,
      Math.max(16.7, (Math.atan(0.225 / aspect) * 360) / Math.PI),
    ),
    ...haltes.map(closeUp),
    // Trek door de lichtkraag van de laatste capsule naar het glas van Hello.
    opname(
      lengte - 1,
      laatste.x,
      laatste.y + 0.86,
      laatste.z + 1.17,
      laatste.x,
      laatste.y + 1.23,
      laatste.z,
      glas * 0.88,
    ),
  ];
}

export function draai(a, b) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}
export function meng(a, b, t) {
  return {
    pos: a.pos.clone().lerp(b.pos, t),
    hoek: a.hoek + draai(a.hoek, b.hoek) * t,
    helling: lerp(a.helling, b.helling, t),
    fov: lerp(a.fov, b.fov, t),
  };
}
export function cameraOp(rit, route) {
  const stap = route.findIndex((k) => k.rit >= rit);
  const i = stap < 0 ? route.length - 1 : Math.max(stap, 1);
  const a = route[i - 1],
    b = route[i];
  const u = clamp((rit - a.rit) / (b.rit - a.rit), 0, 1);
  const t = smoothstep(u, 0, 1);
  const camera = meng(a, b, t);
  // Houd de vlucht vrij van de carrosserieën en de hanglamp van de studio.
  const boog = Math.sin(t * Math.PI);
  if (i === 2) camera.pos.x += 0.55 * boog;
  if (i === 3) camera.pos.x -= 0.35 * boog;
  if (i === 4) {
    camera.pos.z += 0.32 * boog;
    camera.pos.x -= 0.76 * boog;
    camera.hoek -= 0.136 * boog;
    camera.helling += 0.083 * boog;
  }
  if (i === eersteVak) {
    camera.pos.z += 0.78 * boog;
    camera.helling -= 0.135 * boog;
    camera.hoek += 0.24 * boog;
    camera.fov += 11 * boog;
  }
  if (i > eersteVak && i < route.length - 1) {
    const breed = Math.abs(b.pos.x - a.pos.x) > 3;
    camera.pos.z += (breed ? 1.02 : 0.42) * boog;
    camera.pos.y += (breed ? 0.43 : 0.15) * boog;
    camera.helling -= (breed ? 0.052 : 0.025) * boog;
    camera.hoek -= 0.07 * Math.sin(t * Math.PI * 2);
  }
  return camera;
}

// Plattegrond in meters, inclusief ruimte voor de kijker. Dezelfde
// obstakels gelden voor lopen, een klik op de vloer en een gekozen halte.
const obstakels = [
  [-5.37, -1.41, 2.26, 7.53],
  [2.07, 4.69, 3.51, 6.23],
  [-2.32, 2.32, -5.12, -3.45],
  [1, 2.28, -3.67, -2.49],
  ...vakken.map(({ x, z }) => [x - 1.11, x + 1.11, -7, z + 1.14]),
  [-5.7 - uitbouw, 5.7 + uitbouw, -8, -7.11],
  [-2.32, 2.32, -7.11, -5.64],
  [0.73, 2.32, -5.64, -5.12],
  ...[-1, 1].flatMap((s) =>
    [-5.65, -0.65, 4.35, 9.35].map((z) => [
      s * (6.47 + uitbouw) - 0.6,
      s * (6.47 + uitbouw) + 0.6,
      z - 0.6,
      z + 0.6,
    ]),
  ),
  ...[-1, 1].map((s) => [
    s * (8.605 + uitbouw) - 2.095,
    s * (8.605 + uitbouw) + 2.095,
    -2.5,
    5.25,
  ]),
  [-10.7 - uitbouw, -5.24 - uitbouw, -6, -5.5],
  [5.24 + uitbouw, 10.7 + uitbouw, -6, -5.5],
];
const grens = {
  links: -10.44 - uitbouw,
  rechts: 10.44 + uitbouw,
  achter: -5.94,
  voor: 13.12,
};
export function vrij({ x, z }) {
  return (
    x >= grens.links &&
    x <= grens.rechts &&
    z >= grens.achter &&
    z <= grens.voor &&
    !obstakels.some(([l, r, a, v]) => l < x && x < r && a < z && z < v)
  );
}
function doorgang(a, b) {
  // Snijd het lijnstuk met de X- en Z-intervallen van ieder obstakel.
  // Ook als een hoek maar enkele millimeters in het pad steekt telt die mee.
  const dx = b.x - a.x,
    dz = b.z - a.z;
  for (const [links, rechts, achter, voor] of obstakels) {
    if (dx === 0 && (a.x <= links || a.x >= rechts)) continue;
    if (dz === 0 && (a.z <= achter || a.z >= voor)) continue;
    const x1 = dx ? (links - a.x) / dx : 0,
      x2 = dx ? (rechts - a.x) / dx : 1;
    const z1 = dz ? (achter - a.z) / dz : 0,
      z2 = dz ? (voor - a.z) / dz : 1;
    if (
      Math.max(0, Math.min(x1, x2), Math.min(z1, z2)) <
      Math.min(1, Math.max(x1, x2), Math.max(z1, z2))
    )
      return false;
  }
  return true;
}
const hoeken = obstakels
  .flatMap(([l, r, a, v]) =>
    [l - 0.026, r + 0.026].flatMap((x) =>
      [a - 0.026, v + 0.026].map((z) => new Vector3(x, 1.5, z)),
    ),
  )
  .filter(vrij);

// Kortste zichtlijn via de hoeken, zodat ook een klik aan de andere
// kant van de voertuigen om beide modellen heen loopt.
export function wandelen(a, b) {
  if (doorgang(a, b)) return [a, b];
  const punten = [a, ...hoeken, b];
  const afstanden = punten.map(() => Infinity),
    via = [],
    gehad = new Set();
  afstanden[0] = 0;
  for (;;) {
    let sterkste = Infinity,
      k = -1;
    for (let i = 0; i < punten.length; i++)
      if (!gehad.has(i) && afstanden[i] < sterkste) {
        sterkste = afstanden[i];
        k = i;
      }
    if (k < 0) return null;
    if (k === punten.length - 1) break;
    gehad.add(k);
    for (let i = 1; i < punten.length; i++) {
      if (gehad.has(i)) continue;
      const d = sterkste + punten[k].distanceTo(punten[i]);
      if (d < afstanden[i] && doorgang(punten[k], punten[i])) {
        afstanden[i] = d;
        via[i] = k;
      }
    }
  }
  const route = [];
  for (let i = punten.length - 1; i !== undefined; i = via[i])
    route.unshift(punten[i]);
  return route;
}
