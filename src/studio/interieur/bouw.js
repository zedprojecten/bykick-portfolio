import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const zijden = [-1, 1];
export const halfPi = Math.PI / 2;
const vector = (punt) => new T.Vector3(...punt);
const draai = (stand) => (stand.isQuaternion ? stand : new T.Quaternion().setFromEuler(new T.Euler(...stand)));
const plaats = (positie, stand) =>
  new T.Matrix4().makeRotationFromQuaternion(draai(stand)).setPosition(...positie);

// Alleen de omgezette kanten van een plaat krijgen extra segmenten.
function plaat([x, y, z], straal) {
  if (!straal) return new T.BoxGeometry(x, y, z);
  const r = Math.min(straal, x * 0.49, y * 0.49, z * 0.49);
  const rand = vector([x, y, z]).multiplyScalar(0.5).addScalar(-r);
  const vorm = new T.BoxGeometry(1, 1, 1, 3, 3, 3);
  const { position, normal, uv } = vorm.attributes;
  const hoek = new T.Vector3(),
    punt = new T.Vector3(),
    n = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    hoek.fromBufferAttribute(position, i);
    punt.set(Math.sign(hoek.x), Math.sign(hoek.y), Math.sign(hoek.z));
    n.copy(hoek)
      .addScaledVector(punt, -1 / 6)
      .normalize();
    punt.multiply(rand).addScaledVector(n, r);
    position.setXYZ(i, punt.x, punt.y, punt.z);
    const vlak = Math.floor(i / 16);
    uv.setXY(
      i,
      (vlak < 2 ? punt.z / z : punt.x / x) + 0.5,
      (vlak === 2 || vlak === 3 ? punt.z / z : punt.y / y) + 0.5,
    );
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  return vorm;
}

// Tijdelijke canvassen worden uitsluitend als materiaal gebruikt.
export function doek(w, h, teken) {
  const d = document.createElement("canvas");
  d.width = w;
  d.height = h;
  teken(d.getContext("2d"), w, h);
  const kaart = new T.CanvasTexture(d);
  kaart.colorSpace = T.SRGBColorSpace;
  kaart.anisotropy = 4;
  return kaart;
}

export function korrel(weefsel = false) {
  const kaart = doek(256, 256, (c, w, h) => {
    const beeld = c.createImageData(w, h);
    let zaad = 52895237;
    for (let i = 0; i < w * h; i++) {
      zaad = (Math.imul(1664525, zaad) + 1013904223) >>> 0;
      const v = weefsel ? 232 - 32 * ((i ^ (i >> 8)) & 1) - ((zaad >> 24) % 43) : 245 - ((zaad >> 24) % 42);
      beeld.data.set([v, v, v, 255], i * 4);
    }
    c.putImageData(beeld, 0, 0);
  });
  kaart.wrapS = kaart.wrapT = T.RepeatWrapping;
  kaart.repeat.set(3, 3);
  return kaart;
}

export function vlek(c, x, y, breed, diep, sterkte, hoek = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(hoek);
  c.scale(breed, diep);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, "rgba(0,0,0," + sterkte + ")");
  g.addColorStop(0.52, "rgba(0,0,0," + sterkte * 0.75 + ")");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Alle gelijke afwerkingen gaan per meubelset in één buffer. De kleuren
// en zachte contactschaduw zitten in de punten, ook voor kleine details.
export class Setbouw {
  constructor() {
    this.basis = new T.Matrix4();
    this.delen = new Map();
    const leer = korrel();
    this.materiaal = {
      staal: new T.MeshStandardMaterial({ metalness: 0.71, roughness: 0.31 }),
      chroom: new T.MeshStandardMaterial({ metalness: 0.94, roughness: 0.18 }),
      mat: new T.MeshStandardMaterial({ metalness: 0.1, roughness: 0.64 }),
      leer: new T.MeshStandardMaterial({ map: leer, bumpMap: leer, bumpScale: 0.0018, roughness: 0.46 }),
      licht: new T.MeshBasicMaterial(),
    };
  }
  lokaal(p, rot, maak) {
    const oud = this.basis;
    this.basis = oud.clone().multiply(plaats(p, rot));
    maak();
    this.basis = oud;
  }
  voeg(vorm, p, kleur, soort = "staal", rot = []) {
    const mat = this.materiaal[soort];
    if (!this.delen.has(mat)) this.delen.set(mat, []);
    const geometrie = vorm.applyMatrix4(this.basis.clone().multiply(plaats(p, rot)));
    const { position, normal, color, uv } = geometrie.attributes;
    const kleuren = new Float32Array(position.count * 3);
    const tint = kleur.isColor ? kleur : new T.Color(kleur);
    for (let i = 0; i < position.count; i++) {
      // Laat de nerf doorlopen over alle notenhouten deuren en stroken.
      if (soort === "noten") {
        const x = position.getX(i),
          y = position.getY(i),
          z = position.getZ(i);
        uv.setXY(i, y * 0.46 + z * 0.44, x * 0.52 + z * 0.47);
      }
      let waarde = 1;
      if (!mat.isMeshBasicMaterial) {
        const y = position.getY(i);
        waarde = (1 - 0.64 * Math.exp(-y * 10)) * (0.9 + 0.11 * normal.getY(i));
      }
      kleuren[i * 3] = tint.r * waarde * (color?.getX(i) ?? 1);
      kleuren[i * 3 + 1] = tint.g * waarde * (color?.getY(i) ?? 1);
      kleuren[i * 3 + 2] = tint.b * waarde * (color?.getZ(i) ?? 1);
    }
    geometrie.setAttribute("color", new T.BufferAttribute(kleuren, 3));
    this.delen.get(mat).push(geometrie);
  }
  blok(p, maat, kleur, r = 0, soort = "staal", rot = []) {
    this.voeg(plaat(maat, r), p, kleur, soort, rot);
  }
  vlak(p, maat, soort, rot = [], kleur = 0xffffff) {
    this.voeg(new T.PlaneGeometry(...maat), p, kleur, soort, rot);
  }
  contact(p, w, d, hoek = 0) {
    // Ook zichtbaar als de dynamische schaduwkaart buiten beeld valt.
    if (!this.materiaal.contact) {
      this.materiaal.contact = new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: doek(64, 64, (c) => vlek(c, 32, 32, 32, 32, 0.92)),
      });
    }
    this.vlak(p, [w, d], "contact", [-halfPi, 0, hoek]);
  }
  staaf(van, tot, r, kleur, soort = "staal", n = 12) {
    const punt = vector(van);
    const as = vector(tot).sub(punt);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), as.clone().normalize());
    this.voeg(
      new T.CylinderGeometry(r, r, as.length(), n),
      punt.addScaledVector(as, 0.5).toArray(),
      kleur,
      soort,
      q,
    );
  }
  // Omwentelingsprofiel in paren van straal en afstand langs de as.
  draaiwerk(p, profiel, kleur, soort = "staal", rot = [], n = 24) {
    this.voeg(
      new T.LatheGeometry(
        profiel.map((v) => new T.Vector2(...v)),
        n,
      ),
      p,
      kleur,
      soort,
      rot,
    );
  }
  kabel(punten, straal, kleur, soort = "mat", n = 18) {
    this.voeg(
      new T.TubeGeometry(new T.CatmullRomCurve3(punten.map(vector)), n, straal, 6, false),
      [0, 0, 0],
      kleur,
      soort,
    );
  }
  // Gebogen profiel in het YZ-vlak met een afgeschuinde doorsnede.
  koker(x, route, b, h, r, kleur, soort = "staal") {
    const punten = [],
      index = [],
      uv = [],
      doorsnede = [];
    const baan = route.map(([y, z]) => new T.Vector3(x, y, z));
    for (let i = 0; i < 4; i++) {
      const a = i * halfPi;
      const w = Math.sign(Math.cos(a + 0.5)) * (b / 2 - r),
        d = Math.sign(Math.sin(a + 0.5)) * (h / 2 - r);
      for (let j = 0; j <= 2; j++) {
        const hoek = a + (j * halfPi) / 2;
        doorsnede.push([w + r * Math.cos(hoek), d + r * Math.sin(hoek)]);
      }
    }
    const m = doorsnede.length;
    for (let i = 0; i < baan.length; i++) {
      const as = baan[Math.min(i + 1, baan.length - 1)]
        .clone()
        .sub(baan[Math.max(0, i - 1)])
        .normalize();
      for (let j = 0; j < m; j++) {
        const [u, v] = doorsnede[j];
        const punt = baan[i];
        punten.push(x + u, punt.y + as.z * v, punt.z - as.y * v);
        uv.push(j / m, i / (baan.length - 1));
        const l = i * m + j,
          k = i * m + ((j + 1) % m);
        if (i > 0) index.push(l - m, k - m, l, l, k - m, k);
      }
    }
    for (let i = 1; i < m - 1; i++) {
      const eind = punten.length / 3 - m;
      index.push(0, i + 1, i, eind, eind + i, eind + i + 1);
    }
    const vorm = new T.BufferGeometry();
    vorm.setAttribute("position", new T.Float32BufferAttribute(punten, 3));
    vorm.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    vorm.setIndex(index);
    vorm.computeVertexNormals();
    this.voeg(vorm, [0, 0, 0], kleur, soort);
  }
  klaar(naam) {
    const groep = new T.Group();
    groep.name = naam;
    for (const [mat, geometrie] of this.delen) {
      mat.vertexColors = true;
      const object = new T.Mesh(mergeGeometries(geometrie), mat);
      object.name = naam + " / " + Object.keys(this.materiaal).find((k) => this.materiaal[k] === mat);
      object.castShadow = !mat.isMeshBasicMaterial;
      object.receiveShadow = !mat.isMeshBasicMaterial;
      groep.add(object);
    }
    return groep;
  }
}
