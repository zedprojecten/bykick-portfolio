import * as T from "three";
import { constructie, kaart } from "./bureau/vormen.js";
import {
  portret,
  schetsen,
  bordMidden,
  bordHoek,
  bordBreedte,
} from "./portret.js";
import { venster } from "./venster.js";

const antraciet = 0x23252a,
  messing = 0xb08a5b,
  noten = 0xc38d66;
const metaal = new T.MeshStandardMaterial({
  name: "Deurbeslag",
  vertexColors: true,
  metalness: 0.71,
  roughness: 0.29,
});
const mat = new T.MeshStandardMaterial({
  name: "Atelier",
  vertexColors: true,
  roughness: 0.78,
});
const licht = new T.MeshBasicMaterial({
  name: "Indirect licht",
  vertexColors: true,
  color: new T.Color(2.2, 1.73, 1.31),
});

function pui({ blok, staaf }) {
  for (const kant of [-1, 1]) {
    blok(metaal, antraciet, 2.067 * kant, 2.09, 0, 0.079, 4.18, 0.19);
    blok(metaal, antraciet, 0.881 * kant, 2.09, 0, 0.038, 4.18, 0.085, 0.003);
    blok(metaal, messing, 0.884 * kant, 2.09, 0.044, 0.008, 4.18, 0.006);
    // Scharnieren en doorlopende beugel op de rechter taatsdeur.
    const x = kant === -1 ? 1.013 : 1.961;
    for (const y of [0.65, 2.515]) {
      blok(metaal, antraciet, x, y, 0, 0.108, 0.07, 0.07, 0.007);
      staaf(metaal, messing, [x, y, 0.03], [x, y, 0.037], 0.014);
    }
    for (const y of [1.01, 2.05]) {
      staaf(
        metaal,
        messing,
        [0.988, y, 0],
        [0.988, y, 0.083 * kant],
        0.014,
        16,
      );
      staaf(
        metaal,
        antraciet,
        [0.988, y, 0],
        [0.988, y, 0.012 * kant],
        0.027,
        16,
      );
    }
    staaf(
      metaal,
      messing,
      [0.988, 0.91, 0.082 * kant],
      [0.988, 2.15, 0.082 * kant],
      0.014,
      18,
    );
    blok(metaal, antraciet, kant * 1.46, 2.906, -0.06, 1.14, 0.043, 0.09);
  }
  for (const y of [0.429, 2.904, 4.135])
    blok(metaal, antraciet, 0, y, 0, 4.12, 0.054, 0.096);
  blok(metaal, antraciet, 0, 0.196, 0, 4.11, 0.392, 0.136);
}

function boeken() {
  // Alle boekruggen delen een kaart. De kleur komt uit het omslag zelf.
  return new T.MeshStandardMaterial({
    name: "Ontwerpbibliotheek",
    vertexColors: true,
    roughness: 0.7,
    map: kaart(1024, 512, (c) => {
      c.fillStyle = "#fff";
      c.fillRect(0, 0, 1024, 512);
      c.fillStyle = "#51453c";
      for (const [i, titel] of [
        "FORM",
        "Grid systems",
        "Studio   III",
        "Colour",
        "Typography",
        "PROCESS",
        "Studio   I",
        "Werk",
      ].entries()) {
        c.save();
        c.translate(i * 128 + 48, 24);
        c.rotate(Math.PI * 0.5);
        c.font = i % 2 ? "38px Georgia" : "bold 35px sans-serif";
        c.fillText(titel, 0, 0);
        c.fillRect(383, -58, 6, 74);
        c.font = "bold 23px sans-serif";
        c.fillText("0" + (i + 1), 414, -12);
        c.restore();
      }
    }),
  });
}

function atelier(v, hout) {
  const { blok, staaf, plaats, deel, draaiwerk } = v;
  blok(hout, noten, 0, 0.205, -2.14, 4.16, 0.41, 4.26);
  for (let i = 0; i < 2; i++) {
    blok(
      hout,
      noten,
      1.46,
      0.068 * (2 - i),
      0.18 + 0.148 * i,
      1.076,
      0.136 * (2 - i),
      0.34 + i * 0.297,
    );
    blok(
      metaal,
      messing,
      1.46,
      0.136 * (2 - i) - 0.014,
      0.355 + 0.297 * i,
      1.073,
      0.012,
      0.008,
    );
  }
  blok(mat, 0x443d38, 0, 2.32, -4.28, 4.12, 3.83, 0.14);
  blok(mat, antraciet, 0, 4.197, -1.84, 4.21, 0.145, 4.86);
  for (const s of [-1, 1]) {
    blok(mat, 0x535055, 2.104 * s, 2.27, -2.16, 0.122, 3.74, 4.3);
    blok(licht, 0xffd69a, 2.032 * s, 3.88, -2.16, 0.015, 0.017, 4.16);
    for (let i = 0; i < 29; i++)
      blok(hout, noten, 2.012 * s, 2.27, -0.63 - 0.125 * i, 0.06, 3.68, 0.056);
    blok(licht, 0xffca93, 1.981 * s, 2.31, -0.283, 0.017, 3.57, 0.013);
    for (const z of [-1.03, -3.015]) {
      staaf(metaal, antraciet, [0.73 * s, 3.31, z], [0.73 * s, 4.16, z], 0.005);
      blok(metaal, antraciet, 0, 3.31, z, 2.06, 0.051, 0.056);
      blok(licht, 0xfff1de, 0, 3.28, z, 2.043, 0.013, 0.047);
    }
  }

  // De kast en de achterwand staan nog twee meter achter de tekentafel.
  for (let i = 0; i < 16; i++)
    blok(hout, noten, -1.93 + 0.126 * i, 2.31, -4.16, 0.075, 3.76, 0.068);
  blok(hout, 0x96765e, 0.923, 0.764, -3.899, 2.05, 0.71, 0.575);
  const rug = boeken();
  for (let j = 0; j < 5; j++) {
    const y = 1.148 + 0.504 * j;
    blok(hout, noten, 0.946, y, -3.94, 2.09, 0.055, 0.51, 0.006);
    blok(licht, 0xffcc98, 0.946, y - 0.034, -3.8, 2.023, 0.014, 0.024);
    if (j === 4) break;
    const kleuren = [
      0x93806d, 0x26262c, 0xccccbd, 0x6a788a, 0xb45828, 0x383432,
    ];
    for (let i = 0; i < 7 + j; i++) {
      const x = 0.413 + 0.059 * i + 0.87 * (j % 2),
        h = 0.204 + 0.17 * Math.abs(Math.sin(j * 23 + i * 39));
      blok(
        mat,
        kleuren[(j + i) % kleuren.length],
        x,
        y + 0.028 + h * 0.5,
        -3.9,
        0.054,
        h,
        0.257,
        0.003,
      );
      const strook = v.vlak(
        rug,
        kleuren[(j + i) % kleuren.length],
        [x, y + 0.028 + h * 0.5, -3.771],
        0.054,
        h,
      );
      const uv = strook.attributes.uv;
      for (let k = 0; k < uv.count; k++)
        uv.setX(k, (uv.getX(k) + ((j * 3 + i) % 8)) / 8);
    }
    for (let i = 0; i < 3; i++)
      blok(
        mat,
        kleuren[j + i],
        1.698 - 1.383 * (j % 2),
        y + 0.061 + i * 0.062,
        -3.86,
        0.367,
        0.061,
        0.266,
        0.004,
        [0, 0.15 * i, 0],
      );
    if (j === 1)
      deel(
        new T.TorusKnotGeometry(0.111, 0.032, 72, 8),
        metaal,
        messing,
        [1.01, y + 0.227, -3.89],
        [0.24, j, 0],
      );
  }
  // Het statief, de stiften en de tekening draaien om hetzelfde middelpunt.
  plaats(bordMidden, [0, bordHoek, 0], () => {
    const half = bordBreedte / 2,
      onder = -half / 2;
    const voet = 0.45 - bordMidden[1];
    blok(
      metaal,
      antraciet,
      0,
      0,
      -0.035,
      bordBreedte + 0.042,
      half + 0.042,
      0.064,
      0.012,
    );
    for (const kant of [-1, 1]) {
      const x = kant * half * 0.84;
      blok(
        metaal,
        0x93918d,
        0,
        kant * (half / 2 + 0.011),
        0.001,
        bordBreedte + 0.024,
        0.006,
        0.003,
      );
      blok(
        metaal,
        antraciet,
        x,
        (voet + onder) / 2,
        -0.057,
        0.042,
        onder - voet,
        0.056,
        0.005,
      );
      blok(metaal, antraciet, x, voet, -0.057, 0.068, 0.04, 0.405, 0.009);
      for (const z of [-0.21, 0.096])
        staaf(
          mat,
          0x151519,
          [x - 0.02, voet - 0.016, z],
          [x + 0.02, voet - 0.016, z],
          0.024,
          14,
        );
    }
    blok(metaal, 0x757374, 0, onder - 0.021, 0.016, 1.41, 0.02, 0.108, 0.004);
    for (let i = 0; i < 3; i++) {
      const x = -0.488 + 0.172 * i;
      staaf(
        mat,
        0xd1cbc3,
        [x, onder, 0.046],
        [x + 0.135, onder, 0.046],
        0.009,
        16,
      );
      staaf(
        mat,
        [0x852d18, 0x191a1d, 0x23418b][i],
        [x, onder, 0.046],
        [x + 0.034, onder, 0.046],
        0.011,
        16,
      );
    }
    blok(mat, 0x252326, 0.37, onder + 0.004, 0.05, 0.118, 0.032, 0.058, 0.006);
  });
  // Van opzij zie je onder het portret langs de rand van de ladekast.
  for (const s of [-1, 1]) {
    const x = 0.217 + 0.095 * s;
    draaiwerk(
      mat,
      0x15151c,
      [x, 0.456, -1.621],
      [
        [0.069, 0],
        [0.074, 0.042],
        [0.065, 0.079],
        [0.085, 0.33],
        [0.082, 0.424],
        [0.105, 0.68],
        [0.114, 0.824],
        [0.102, 0.909],
      ],
    );
    blok(
      mat,
      0x17181b,
      x,
      0.465,
      -1.58,
      0.133,
      0.107,
      0.253,
      0.046,
      [0, -0.28, 0],
    );
    blok(
      mat,
      0x343135,
      x,
      0.43,
      -1.58,
      0.134,
      0.037,
      0.254,
      0.015,
      [0, -0.28, 0],
    );
  }
  // Een hoge ladekast met monsters, roltekeningen en een pot met stiften.
  blok(metaal, antraciet, 0.552, 0.491, -0.732, 2.074, 0.167, 0.554);
  blok(hout, 0x8c644c, 0.552, 1.015, -0.732, 2.11, 0.91, 0.621, 0.006);
  for (let i = 0; i < 4; i++) {
    blok(
      hout,
      noten,
      0.552,
      0.675 + i * 0.222,
      -0.416,
      2.09,
      0.214,
      0.027,
      0.003,
    );
    blok(
      metaal,
      antraciet,
      0.552,
      0.718 + i * 0.222,
      -0.383,
      0.751,
      0.022,
      0.042,
      0.005,
    );
  }
  blok(mat, 0x606063, 0.552, 1.48, -0.732, 2.221, 0.043, 0.722, 0.009);
  for (let i = 0; i < 6; i++)
    blok(
      mat,
      i % 3 ? 0xb7b2aa : antraciet,
      0.113,
      1.508 + 0.008 * i,
      -0.716,
      0.411,
      0.008,
      0.272,
      0.002,
      [0, 0.055 * i, 0],
    );
  for (let i = 0; i < 3; i++) {
    const y = 1.538 + (i === 2 ? 0.061 : 0),
      z = -0.732 + (i - 1) * 0.075;
    staaf(mat, 0xd2c8bc, [1.11, y, z], [1.592, y, z], 0.036, 24);
    staaf(mat, 0x473b32, [1.59, y, z], [1.593, y, z], 0.025, 24);
  }
  draaiwerk(
    metaal,
    antraciet,
    [0.799, 1.502, -0.692],
    [
      [0, 0],
      [0.05, 0],
      [0.05, 0.135],
      [0.046, 0.135],
      [0.046, 0.02],
      [0, 0.02],
    ],
  );
  for (let i = 0; i < 9; i++) {
    const x = Math.cos(2.4 * i),
      z = Math.sin(2.4 * i);
    staaf(
      mat,
      i % 4 ? 0x292a2d : 0xc2a787,
      [0.799, 1.512, -0.692],
      [0.799 + 0.05 * x, 1.723 + 0.028 * x, -0.692 + 0.056 * z],
      0.007,
    );
  }
}

export async function schetskamer() {
  const lader = new T.TextureLoader();
  const [beeld, nerf, tekening, brief] = await Promise.all([
    lader.loadAsync("/warehouse/loods/schetskamer.webp"),
    lader.loadAsync("/warehouse/loods/hout.webp"),
    lader.loadAsync("/warehouse/loods/bord.webp"),
    lader.loadAsync("/warehouse/loods/brief.webp"),
  ]);
  for (const t of [beeld, nerf, tekening, brief]) {
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
  }
  const hout = new T.MeshStandardMaterial({
    name: "Notenhout",
    map: nerf,
    vertexColors: true,
    roughness: 0.46,
  });
  const v = constructie();
  pui(v);
  atelier(v, hout);
  const groep = v.bundel();
  groep.name = "Schetskamer achter glas";
  const bord = schetsen(tekening, brief);
  const sleutel = new T.PointLight(0xffc798, 4.9, 5);
  sleutel.position.set(0.56, 2.96, -2.22);
  const leeslicht = new T.PointLight(0xffe6bd, 1.25, 2.25);
  leeslicht.position.set(-0.2, 3.24, -0.91);
  groep.add(portret(beeld), bord, sleutel, leeslicht, venster());
  return groep;
}
