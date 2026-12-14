import * as T from "three";
import { kaart } from "./vormen.js";

const plat = [-Math.PI / 2, 0, 0];
const ebben = 0x1e1b19;
const chroom = 0xbeb9b1;
const goud = 0xd4a067;

function toetsdop(breedte) {
  const hx = breedte * 0.5 - 0.00125,
    hz = 0.0097;
  const profiel = new T.Shape();
  const r = 0.0023;
  profiel.moveTo(-hx + r, -hz);
  for (const [px, pz] of [
    [hx - r, -hz],
    [hx, -hz + r],
    [hx, hz - r],
    [hx - r, hz],
    [-hx + r, hz],
    [-hx, hz - r],
    [-hx, -hz + r],
  ])
    profiel.lineTo(px, pz);
  profiel.closePath();
  const dop = new T.ExtrudeGeometry(profiel, { bevelEnabled: false, depth: 0.004 });
  const pos = dop.attributes.position;
  for (let i = 0; i < pos.count; i++)
    if (pos.getZ(i) > 0.002) {
      pos.setX(i, pos.getX(i) * (1 - 0.0008 / hx));
      pos.setY(i, pos.getY(i) * 0.911);
    }
  dop.computeVertexNormals();
  return dop;
}

function toetsenbord(v, m) {
  const { blok, deel, vlak } = v;
  const { zilver, lak, rubber, contact } = m;
  const b = 0.546,
    d = 0.143;
  vlak(contact, 0xffffff, [0, 0.0007, 0], 0.78, 0.24, plat);
  blok(rubber, 0x151515, 0, 0.002, 0, b - 0.005, 0.004, d - 0.005, 0.002);
  blok(zilver, 0xeae6df, 0, 0.007, 0, b, 0.008, d, 0.004, undefined, 2);

  // Maak de taps toelopende vorm maar één keer per toetsbreedte.
  const doppen = new Map();
  const letters = kaart(2048, 536, (c) => {
    c.scale(c.canvas.width / b, c.canvas.height / d);
    c.translate(b / 2, d / 2);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#ece7df";

    // Aparte secties voor de functietoetsen, pijlen en het nummerblok.
    function rij(x, y, regel) {
      const stap = 0.023;
      let links = x;
      for (const token of regel.split(" ")) {
        const [naam, span = 1] = token.split(":");
        const breedte = stap * span;
        const cx = (links - 11.5) * stap + breedte * 0.5;
        const cz = (y - 2.5) * 0.022;
        if (naam !== "_") {
          if (!doppen.has(breedte)) doppen.set(breedte, toetsdop(breedte));
          deel(doppen.get(breedte).clone(), lak, 0x19191b, [cx, 0.0109, cz], plat);
          c.font = "500 " + (naam.length > 1 ? 12 : 19) + "px Arial";
          c.save();
          c.translate(cx, cz);
          c.scale(0.000265, 0.000265);
          c.fillText(naam, 0, 0, (breedte - 0.004) / 0.000265);
          c.restore();
        }
        links += Number(span);
      }
    }
    const indeling = [
      "esc:1.5 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 fn:1.5",
      "~ 1 2 3 4 5 6 7 8 9 0 - = delete:2",
      "tab:1.5 Q W E R T Y U I O P [ ] |:1.5",
      "caps:1.75 A S D F G H J K L ; ' return:2.25",
      "shift:2.25 Z X C V B N M , . / shift:2.75",
      "ctrl:1.25 opt:1.25 cmd:1.5 :7 cmd:1.5 opt:1.25 ctrl:1.25",
    ];
    indeling.forEach((s, i) => rij(0, i, s));
    ["F13 F14 F15", "help home pgup", "del end pgdn", "_ _ _", "_ ^ _", "< v >"].forEach((s, i) =>
      rij(15.5, i, s),
    );
    ["F16 F17 F18 F19", "clr = / *", "7 8 9 -", "4 5 6 +", "1 2 3 ent", "0:2 . ent"].forEach((s, i) =>
      rij(19, i, s),
    );
  });
  const opdruk = new T.MeshBasicMaterial({
    name: "Toetsopdruk",
    map: letters,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  vlak(opdruk, 0xffffff, [0, 0.01505, 0], b, d, plat);

  vlak(contact, 0xffffff, [0.412, 0.0006, 0], 0.292, 0.229, plat);
  blok(rubber, 0x151515, 0.412, 0.002, 0, 0.155, 0.004, 0.138, 0.002);
  blok(zilver, 0xcac6c1, 0.412, 0.006, 0, 0.162, 0.008, 0.143, 0.004, undefined, 2);
  blok(lak, 0x62615e, 0.412, 0.011, 0, 0.16, 0.003, 0.141, 0.0014);
}

function schrift(v, m) {
  const { blok, vlak, staaf, plaats } = v;
  const { lak, mat, staal, messing, rubber, contact } = m;
  vlak(contact, 0xffffff, [0, 0.0007, 0], 0.326, 0.372, plat);
  for (const h of [0.002, 0.023]) blok(mat, ebben, 0, h, 0, 0.174, 0.004, 0.23, 0.0016);
  blok(lak, 0xc6b18f, 0, 0.0125, 0, 0.167, 0.017, 0.222, 0.003);
  blok(mat, 0x221b18, -0.086, 0.012, 0, 0.009, 0.025, 0.23, 0.004);
  blok(rubber, 0x0e0e0f, 0.058, 0.013, 0, 0.008, 0.026, 0.232, 0.001);
  blok(mat, 0x3b2111, -0.068, 0.005, 0.12, 0.005, 0.002, 0.023, 0.0007);
  plaats([-0.004, 0.03, 0], [0, -0.435, 0], () => {
    staaf(staal, chroom, [0, 0, -0.07], [0, 0, 0.058], 0.0048, 16);
    staaf(messing, goud, [0, 0, 0.058], [0, 0, 0.073], 0.0048, 12, 0.0006);
    staaf(staal, 0x595757, [0, 0, -0.074], [0, 0, -0.023], 0.0053, 16);
    staaf(messing, goud, [0, 0, -0.025], [0, 0, -0.022], 0.0056, 16);
    blok(staal, chroom, 0, 0.006, -0.048, 0.002, 0.002, 0.042, 0.0007);
  });
}

function luisterplek(v, m) {
  const { plaats, vlak, staaf, snoer, draaiwerk, ellips } = v;
  const { lak, mat, staal, zilver, messing, contact } = m;
  vlak(contact, 0xffffff, [0, 0.0007, 0], 0.29, 0.29, plat);
  draaiwerk(
    lak,
    0x262524,
    [0, 0, 0],
    [
      [0, 0],
      [0.09, 0],
      [0.09, 0.013],
      [0.087, 0.016],
      [0, 0.016],
    ],
  );
  staaf(staal, 0x8e8781, [0, 0.016, 0], [0, 0.287, 0], 0.009, 16);
  staaf(lak, 0x191918, [0, 0.281, 0], [0, 0.289, 0], 0.044, 18);
  // Een gelaagde beugel boven op de standaard, flexibele kussens onderaan.
  const band = [
    [-0.091, 0.192, 0],
    [-0.086, 0.251, 0],
    [-0.057, 0.288, 0],
    [0, 0.301, 0],
    [0.057, 0.288, 0],
    [0.086, 0.251, 0],
    [0.091, 0.192, 0],
  ];
  for (const z of [-0.011, 0, 0.011]) {
    snoer(
      mat,
      ebben,
      band.map(([x, y]) => [x, y, z]),
      0.0108,
      24,
      8,
    );
  }
  snoer(
    lak,
    0x373636,
    band.map(([x, y]) => [x * 1.1, y + 0.009, 0]),
    0.005,
    24,
    8,
  );
  for (const s of [-1, 1]) {
    staaf(staal, chroom, [s * 0.095, 0.186, 0], [s * 0.095, 0.213, 0], 0.008, 12);
    staaf(messing, goud, [s * 0.095, 0.21, 0], [s * 0.095, 0.216, 0], 0.011, 12);
    plaats([s * 0.086, 0.141, 0], [0, 0, -s * 1.725], () => {
      draaiwerk(
        mat,
        0x242323,
        [0, 0, 0],
        [
          [0, -0.019],
          [0.026, -0.019],
          [0.031, -0.032],
          [0.039, -0.035],
          [0.047, -0.031],
          [0.05, -0.023],
          [0.049, -0.009],
          [0.046, -0.005],
          [0, -0.005],
        ],
        undefined,
        28,
      );
      draaiwerk(
        lak,
        0x2d2d2d,
        [0, 0, 0],
        [
          [0.045, -0.007],
          [0.051, -0.002],
          [0.051, 0.012],
          [0.049, 0.016],
          [0.045, 0.019],
          [0, 0.019],
        ],
        undefined,
        28,
      );
      draaiwerk(
        staal,
        chroom,
        [0, 0, 0],
        [
          [0.0515, 0.002],
          [0.0515, 0.007],
          [0.05, 0.008],
        ],
        undefined,
        28,
      );
      ellips(zilver, 0xa29d94, [0, 0.017, 0], [0.043, 0.009, 0.043], undefined, 24);
    });
  }
}

function potloden(v, m) {
  const { staaf, draaiwerk, vlak } = v;
  const { messing, staal, contact, lak } = m;
  for (const [x, h] of [
    [0, 0.159],
    [0.128, 0.104],
  ]) {
    vlak(contact, 0xffffff, [x, 0.0006, 0], 0.234, 0.23, plat);
    draaiwerk(
      messing,
      0xcc965c,
      [x, 0, 0],
      [
        [0.051, 0],
        [0.057, 0.004],
        [0.057, h - 0.003],
        [0.055, h],
        [0.051, h],
        [0.051, 0.008],
        [0, 0.008],
      ],
    );
    if (x) {
      staaf(messing, 0xb88144, [x, h - 0.007, 0], [x, h, 0], 0.054, 30);
      staaf(staal, 0x795b41, [x, h, 0], [x, h + 0.013, 0], 0.009);
      staaf(messing, goud, [x, h + 0.011, 0], [x, h + 0.023, 0], 0.013);
    }
  }
  for (const [x, y, z, kleur] of [
    [-0.055, 0.216, 0.013, ebben],
    [-0.032, 0.201, 0.026, ebben],
    [-0.027, 0.221, -0.018, ebben],
    [0.05, 0.203, -0.027, goud],
    [0.04, 0.218, 0.019, goud],
  ]) {
    staaf(lak, kleur, [-x * 0.25, 0.015, 0], [x, y, z], 0.0052, 6);
    staaf(messing, 0xb7966c, [x, y, z], [x * 1.056, y + 0.012, z * 1.047], 0.0052, 6, 0.001);
  }
}

function vaas(v, m) {
  const { draaiwerk, vlak, snoer, staaf, deel } = v;
  const { staal, messing, contact, lak } = m;
  vlak(contact, 0xffffff, [0, 0.0006, 0], 0.335, 0.32, plat);
  draaiwerk(
    staal,
    0x7e5437,
    [0, 0, 0],
    [
      [0.064, 0],
      [0.074, 0.004],
      [0.077, 0.026],
      [0.077, 0.208],
      [0.074, 0.226],
      [0.062, 0.241],
      [0.037, 0.25],
      [0.032, 0.259],
      [0.032, 0.297],
      [0.027, 0.297],
      [0.027, 0.265],
      [0, 0.25],
    ],
  );
  for (const h of [0.018, 0.294])
    staaf(messing, 0x9c6636, [0, h, 0], [0, h + 0.004, 0], h > 0.2 ? 0.04 : 0.078, 32);
  let korrel = 3811;
  function lot() {
    korrel = (korrel * 48271) % 2147483647;
    return korrel / 2147483647;
  }
  // Droogbloemen in wisselende tinten aan een waaier van gebogen takjes.
  for (let i = 0; i < 12; i++) {
    const hoek = i * 2.4;
    const r = 0.087 + 0.174 * lot();
    const x = r * Math.cos(hoek),
      z = r * Math.sin(hoek);
    const y = 0.63 + 0.154 * lot() - 0.157 * r;
    const basis = [x * 0.34, 0.445, z * 0.34],
      top = [x, y, z];
    snoer(lak, 0x6a4621, [[0, 0.289, 0], [x * 0.16, 0.37, z * 0.16], basis, top], 0.0017, 8, 4);
    for (let j = 0; j < 7; j++) {
      const a = j / 7;
      const p = [basis[0] * (1 - a) + x * a, 0.445 * (1 - a) + y * a, basis[2] * (1 - a) + z * a];
      const q = [p[0] + (lot() - 0.5) * 0.135, p[1] + 0.049 + 0.04 * lot(), p[2] + (lot() - 0.5) * 0.145];
      staaf(lak, 0x785127, p, q, 0.0013, 4, 0.0008);
      for (let k = 0; k < 4; k++) {
        const knop = new T.OctahedronGeometry(0.0038 + lot() * 0.0033).scale(0.82, 1.12, 0.77);
        deel(
          knop,
          lak,
          [0xf19b45, 0xc97729, 0xfaaf51, 0xae5620][k],
          [q[0] + 0.019 * (lot() - 0.5), q[1] - 0.016 * lot(), q[2] + 0.019 * (lot() - 0.5)],
          [hoek, j, i * k],
        );
      }
    }
  }
}

export function accessoires(v, m) {
  v.plaats([0, 0.76, 0], [0, 0, 0], () => {
    v.blok(m.mat, 0x181616, 0, 0.0025, 0.375, 1.546, 0.005, 0.322, 0.0025);
    v.blok(m.mat, 0x181617, 0, 0.005, 0.375, 1.532, 0.001, 0.31, 0.0004);
    v.plaats([0, 0.0055, 0.374], [0, 0, 0], () => toetsenbord(v, m));
    v.plaats([-0.566, 0.0055, 0.372], [0, -0.076, 0], () => schrift(v, m));
    v.plaats([1.241, 0, 0.213], [0, -0.017, 0], () => luisterplek(v, m));
    v.plaats([1.579, 0, 0.053], [0, -0.03, 0], () => potloden(v, m));
    v.plaats([-1.411, 0, 0.114], [0, 0, 0], () => vaas(v, m));
  });
}
