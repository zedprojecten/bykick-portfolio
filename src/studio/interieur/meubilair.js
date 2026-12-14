import * as T from "three";
import { doek, halfPi, korrel, vlek, zijden } from "./bouw.js";

const antraciet = 0x1d1b19,
  ebben = 0x282522;
const zitting = 0x43332a,
  rug = 0x362a23;
const bankX = -1.18,
  tafel = [-0.89, 0, -0.27];

// Druk in de leren bekleding, afrol bij de naden en vouwen in de hoeken.
function kussen(maat, r, zaad, los) {
  const [x, y, z] = maat;
  const vorm = new T.BoxGeometry(2, 2, 2, 16, 10, 14);
  const steun = new T.Vector3(x * 0.5 - r, y * 0.5 - r, z * 0.5 - r);
  const { position, normal } = vorm.attributes;
  const kleuren = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
  const p = new T.Vector3(),
    q = new T.Vector3(),
    n = new T.Vector3();
  const ruw = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).multiplyScalar(1.38);
    q.copy(p).clampScalar(-1, 1);
    n.subVectors(p, q).normalize();
    const u = q.x,
      v = q.z;
    const rand = Math.max(Math.abs(u), Math.abs(v));
    const bolling = (1 - u * u) * (1 - v * v);
    const plooi = Math.sin((u + v * 0.39) * 26 + 1.23 * zaad) * Math.cos(14 * v + 3 * zaad + u * 5);
    const indruk = los ? 0.023 * bolling : 0.027 * bolling - 0.009 * Math.exp(-8 * (u * u + v * v));
    const randvouw = (los ? 0.004 : 0.0021) * Math.pow(rand, 4) * plooi;
    ruw
      .copy(q)
      .multiply(steun)
      .addScaledVector(n, r + randvouw);
    ruw.y += n.y * indruk;
    ruw.z += n.z * (0.0028 * plooi + 0.012 * (1 - q.y * q.y));
    if (!los) {
      // De zoom trekt aan het leer vlak voor de afgerolde rand.
      ruw.addScaledVector(n, -0.004 * Math.exp(-62 * (Math.abs(q.y) - 0.83) ** 2));
    }
    if (los) {
      ruw.x += q.z * q.y * 0.025;
      ruw.y += 0.003 * Math.sin(u * 9 + v * 5 + zaad);
      ruw.z += q.x * q.y * 0.028;
    }
    position.setXYZ(i, ruw.x, ruw.y, ruw.z);
    normal.setXYZ(i, n.x, n.y, n.z);
    const schaduw = 1 - 0.49 * Math.max(0, -p.y) * 0.71;
    kleuren.setXYZ(i, schaduw, schaduw, schaduw);
  }
  vorm.setAttribute("color", kleuren);
  // Maak de binnenkant van de vlakken gevoelig voor plooien, laat de
  // normaal op gedeelde buitenranden gelijk voor ononderbroken highlights.
  const norm = normal.clone();
  vorm.computeVertexNormals();
  for (let i = 0; i < normal.count; i++) {
    n.fromBufferAttribute(norm, i);
    if (Math.max(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)) < 0.999) {
      normal.setXYZ(i, n.x, n.y, n.z);
    }
  }
  return vorm;
}

function vloerkleed(b) {
  const w = 4.88,
    d = 2.924,
    cx = -1.04,
    cz = 0.335;
  const kaart = doek(1280, 768, (c, a, h) => {
    const data = c.createImageData(a, h);
    let zaad = 714047;
    for (let i = 0; i < a * h; i++) {
      zaad = (Math.imul(1664525, zaad) + 1013904223) >>> 0;
      const x = i % a,
        y = Math.floor(i / a);
      const zoom = Math.min(x, a - x, y, h - y);
      const v = 63 + (zaad >>> 27) + 10 * (x % 3 === 0) + 4 * (y % 2) + (zoom < 13 ? -20 : zoom < 15 ? 18 : 0);
      data.data[i * 4] = v;
      data.data[i * 4 + 1] = v - 5;
      data.data[i * 4 + 2] = v - 9;
      data.data[i * 4 + 3] = 255;
    }
    c.putImageData(data, 0, 0);
    c.scale(a / w, h / d);
    c.translate(w / 2 - cx, d / 2 - cz);
    for (const [x, z, r, l] of [
      [tafel[0], tafel[2], 0.66, 0.66],
      [-2.42, -0.01, 0.71, 0.99],
      [-2.37, 1.19, 0.77, 0.74],
      [0.06, 1.21, 0.77, 0.72],
      [bankX, 1.24, 2.4, 0.74],
    ]) {
      vlek(c, x + 0.07, z + 0.13, r * 1.36, l * 1.35, 0.49);
      vlek(c, x, z, r, l, 0.95);
    }
  });
  const draad = korrel(true);
  draad.repeat.set(8, 5);
  b.materiaal.kleed = new T.MeshStandardMaterial({
    map: kaart,
    bumpMap: draad,
    bumpScale: 0.0018,
    roughness: 0.97,
    envMapIntensity: 0.47,
  });
  b.blok([cx, 0.007, cz], [w, 0.014, d], ebben, 0.006, "mat");
  b.vlak([cx, 0.015, cz], [w, d], "kleed", [-halfPi]);
}

function bank(b) {
  function module(x, z, hoek, breed, rugleuning) {
    b.lokaal([x, 0.015, z], [0, hoek, 0], () => {
      b.contact([0, 0.002, 0], breed * 1.62, 1.35);
      for (const s of zijden) b.blok([s * (breed * 0.5 - 0.13), 0.04, 0], [0.052, 0.08, 0.72], antraciet, 0.01);
      b.blok([0, 0.09, 0], [breed - 0.085, 0.087, 0.96], antraciet, 0.032);
      b.blok([0, 0.17, 0], [breed - 0.011, 0.155, 1.086], 0x201c1a, 0.046, "leer");
      b.voeg(kussen([breed - 0.026, 0.198, 0.866], 0.075, x * 3 + z, false), [0, 0.316, -0.111], zitting, "leer");
      if (rugleuning) {
        b.voeg(
          kussen([breed - 0.026, 0.47, 0.246], 0.097, x + z, false),
          [0, 0.397, 0.418],
          rug,
          "leer",
          [0.075],
        );
        b.voeg(
          kussen([breed - 0.074, 0.221, 0.313], 0.094, x * z, false),
          [0, 0.556, 0.223],
          zitting,
          "leer",
          [1.812],
        );
      }
    });
  }
  module(-2.427, 1.215, 0, 1.224, true);
  module(bankX, 1.215, 0, 1.26, true);
  module(0.068, 1.215, 0, 1.224, true);
  module(-2.5, 0.046, -halfPi, 1.227, true);
  b.voeg(kussen([0.94, 0.412, 0.303], 0.086, 64, false), [-2.886, 0.42, 1.122], rug, "leer", [0, -halfPi]);
  for (const [x, y, z, hoek, kleur] of [
    [-2.455, 0.645, 0.832, -1.02, 0x765540],
    [-2.131, 0.637, 1.221, 0.17, 0x403633],
    [0.223, 0.644, 1.219, -0.29, 0x625246],
  ]) {
    b.lokaal([x, y, z], [0, hoek, 0], () => {
      b.voeg(kussen([0.554, 0.181, 0.456], 0.074, x * 3, true), [0, 0, 0], kleur, "stof", [
        2.138,
        0.054,
        x * 0.12,
      ]);
    });
  }
}

function plaid(b) {
  // De stof plooit van het zitvlak over de neus van het rechter kussen.
  const vorm = new T.PlaneGeometry(1, 1, 24, 29);
  const { position, uv } = vorm.attributes;
  const kleuren = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
  const tint = new T.Color();
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) - 0.5,
      v = uv.getY(i);
    const lengte = v * 0.886;
    const rimpel = 0.007 * Math.sin(29 * u + v * 1.37) + 0.003 * Math.cos(56 * u - v * 2);
    const x = 0.358 + 0.382 * u + 0.053 * v;
    const r = 0.092 + rimpel;
    const bocht = T.MathUtils.clamp((lengte - 0.195) / 0.145, 0, 1) * halfPi;
    const y =
      0.365 +
      r * Math.sin(bocht) +
      Math.min(0, lengte - 0.195) +
      0.018 * Math.sin(Math.max(0, lengte - 0.34) * 5);
    const z = 0.716 - r * Math.cos(bocht) + Math.max(0, lengte - 0.34);
    position.setXYZ(i, x, y, z);
    tint.setHex(v < 0.034 || (v > 0.105 && v < 0.178) ? 0x453531 : 0xb8a290);
    tint.multiplyScalar(0.94 - 0.41 * uv.getY(i));
    kleuren.setXYZ(i, tint.r, tint.g, tint.b);
  }
  vorm.setAttribute("color", kleuren);
  vorm.computeVertexNormals();
  b.voeg(vorm, [0, 0, 0], 0xffffff, "stof");
}

function boeken(b) {
  const titel = doek(512, 512, (c, w, h) => {
    c.fillStyle = "#c6bdab";
    c.fillRect(0, 0, w, h);
    c.font = "bold 60px sans-serif";
    c.fillStyle = "#141313";
    c.fillText("FORMA", 27, 71);
    for (let j = 0; j < 20; j++) {
      c.beginPath();
      c.ellipse(255, 268, 69 + j * 6, 151, 1.21 + j * 0.033, 0, Math.PI * 2);
      c.lineWidth = 4;
      c.stroke();
    }
    c.fillStyle = "#141313";
    c.font = "20px monospace";
    c.fillText("BYKICK   /   HAARLEM", 31, 482);
    c.fillText("VOL. 01", 390, 482);
  });
  b.materiaal.omslag = new T.MeshStandardMaterial({ map: titel, roughness: 0.61 });
  for (let i = 0; i < 2; i++) {
    b.lokaal([-0.136, 0.375 + 0.045 * i, 0.039], [0, -0.163 + i * 0.221, 0], () => {
      const kleur = i === 0 ? 0x453731 : 0xc9bfab;
      const w = i ? 0.229 : 0.267,
        d = i ? 0.292 : 0.336;
      b.blok([0, 0.021, 0], [w - 0.006, 0.039, d - 0.005], 0xd0c8b7, 0.003, "mat");
      b.blok([-w * 0.5, 0.022, 0], [0.006, 0.044, d], kleur, 0.002, "mat");
      for (const s of zijden) b.blok([0, 0.022 + s * 0.021, 0], [w, 0.004, d], kleur, 0.001, "mat");
      if (i) b.vlak([0, 0.045, 0], [w, d], "omslag", [-halfPi]);
    });
  }
}

export function espresso(b, x, y, z, schaaltje = true) {
  b.lokaal([x, y, z], [0, 0.62, 0], () => {
    const k = 0xd6c6b3;
    if (schaaltje)
      b.draaiwerk(
        [0, 0, 0],
        [
          [0, 0.003],
          [0.034, 0.003],
          [0.06, 0.009],
          [0.065, 0.014],
          [0.064, 0.016],
          [0.053, 0.014],
          [0.033, 0.008],
          [0, 0.008],
        ],
        k,
        "mat",
      );
    const voet = schaaltje ? 0.008 : 0;
    b.draaiwerk(
      [0, voet, 0],
      [
        [0, 0],
        [0.02, 0],
        [0.023, 0.008],
        [0.032, 0.03],
        [0.033, 0.059],
        [0.032, 0.061],
        [0.03, 0.061],
        [0.029, 0.056],
        [0.027, 0.023],
        [0, 0.012],
      ],
      k,
      "mat",
    );
    b.kabel(
      [
        [0.032, voet + 0.048, 0],
        [0.048, voet + 0.048, 0],
        [0.051, voet + 0.031, 0],
        [0.043, voet + 0.022, 0],
        [0.029, voet + 0.019, 0],
      ],
      0.004,
      k,
      "mat",
      12,
    );
    if (schaaltje) b.staaf([0, 0.05, 0], [0, 0.058, 0], 0.0299, 0x562b10, "mat", 24);
  });
}

function tafelblad(b) {
  b.lokaal(tafel, [], () => {
    b.contact([0, 0.0165, 0], 0.839, 0.839);
    b.contact([-0.136, 0.375, 0.047], 0.425, 0.493, -0.15);
    b.contact([0.103, 0.375, 0.205], 0.212, 0.212);
    b.contact([0.326, 0.375, -0.098], 0.114, 0.219, 0.23);
    b.draaiwerk(
      [0, 0.015, 0],
      [
        [0.16, 0],
        [0.224, 0.007],
        [0.23, 0.021],
        [0.214, 0.303],
        [0.199, 0.319],
      ],
      ebben,
      "staal",
      [],
      48,
    );
    b.staaf([0, 0.323, 0], [0, 0.335, 0], 0.224, 0x947855, "chroom", 36);
    b.draaiwerk(
      [0, 0.335, 0],
      [
        [0, 0],
        [0.494, 0],
        [0.538, 0.018],
        [0.543, 0.026],
        [0.542, 0.033],
        [0.535, 0.039],
        [0, 0.039],
      ],
      0x262522,
      "mat",
      [],
      64,
    );
    boeken(b);
    espresso(b, 0.103, 0.374, 0.205);
    b.lokaal([0.326, 0.374, -0.098], [0, 0.236, 0], () => {
      b.blok([0, 0.008, 0], [0.048, 0.016, 0.149], 0x433d37, 0.005);
      b.blok([0, 0.016, 0], [0.046, 0.003, 0.146], 0x09090b, 0.001, "mat");
      b.staaf([0, 0.017, -0.043], [0, 0.019, -0.043], 0.019, 0x645f5b);
      for (let j = 0; j < 3; j++)
        for (const s of zijden)
          b.blok([s * 0.01, 0.018, -0.003 + j * 0.022], [0.014, 0.003, 0.015], 0x3e3b37, 0.001, "mat");
    });
  });
}

export function zitgroep(b) {
  const linnen = korrel(true);
  b.materiaal.stof = new T.MeshStandardMaterial({
    map: linnen,
    bumpMap: linnen,
    bumpScale: 0.0026,
    roughness: 0.88,
    side: T.DoubleSide,
  });
  vloerkleed(b);
  b.lokaal([0, 0, -0.055], [], () => {
    bank(b);
    plaid(b);
  });
  tafelblad(b);
}
