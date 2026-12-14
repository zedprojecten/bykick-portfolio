import {
  hoogte,
  normaal,
  richting,
  draai,
  geleiding,
  bediening,
  lichtbanen,
} from "./omloop.js";
export { hoogte, normaal, schuif } from "./omloop.js";
export { daling } from "./meteoriet.js";
import { meteorieten } from "./meteoriet.js";
import { poort } from "./poort.js";
export const geometrie = (pad) =>
  /^(apps|websites|studio|cubes\/(lens|prisma|cel))\.drc$/.test(pad)
    ? "../../../warehouse/assets/geometries/" + pad
    : pad;
export const textuur = (pad, basis) =>
  (/^(ui\/logo-datatexture|volumes\/|(?:cubes\/)?(?:apps|websites|studio|lens|prisma|cel)_)/.test(
    pad,
  )
    ? "/warehouse"
    : basis) +
  "/assets/images/" +
  pad;
const { sin, cos, PI } = Math;

export function modules(Geometrie, Attribuut) {
  const delen = [],
    lijnen = [],
    kooi = [],
    frame = [];
  const uitlijnen = (punt) => {
    const { x, y, z } = richting(...punt);
    return [x, y + hoogte, z];
  };
  let zaad = 18271;
  const rand = () =>
    (zaad = (Math.imul(1664525, zaad) + 1013904223) >>> 0) / 4294967296;
  function deel(centrum, ontwerp, rail, rotor) {
    const pos = [],
      lokaal = [],
      uv = [],
      lak = [],
      licht = [],
      indices = [];
    const midden = uitlijnen(centrum);
    const willekeur = [rand(), rand(), rand()];
    // Quads met eigen UV-kaart voor de naden, ribbels, koelplaten en zonnecellen.
    function vlak(a, b, c, d, metaal, gloed = 0, patroon = 0) {
      const i = pos.length / 3;
      for (const punt of [a, b, c, d]) {
        pos.push(...uitlijnen(punt));
        lokaal.push(...punt);
        licht.push(gloed);
        lak.push(metaal, patroon);
      }
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    function doos(x, y, z, w, h, d, m, e = 0, p = 0, hoek = 0) {
      const v = (a, b, c) => [
        ...draai(x + a * w * 0.5, y + b * h * 0.5, hoek),
        z + c * d * 0.5,
      ];
      const a = v(-1, -1, 1),
        b = v(1, -1, 1),
        c = v(1, 1, 1),
        f = v(-1, 1, 1),
        g = v(-1, -1, -1),
        h1 = v(1, -1, -1),
        i = v(1, 1, -1),
        j = v(-1, 1, -1);
      vlak(a, b, c, f, m, e, p);
      vlak(h1, g, j, i, m, e, p);
      vlak(g, a, f, j, m * 0.72, e);
      vlak(b, h1, i, c, m * 0.72, e);
      vlak(f, c, i, j, m * 0.83, e);
      vlak(g, h1, b, a, m * 0.62, e);
    }
    // Gedraaide doorsnede met afgeschuinde binnen- en buitenrand.
    function boog(binnen, buiten, z, d, begin, eind, m, e = 0, p = 0) {
      const b = Math.min(0.034, d * 0.21, (buiten - binnen) * 0.22),
        f = z + d * 0.5,
        r = z - d * 0.5;
      const profiel = [
        [binnen + b, f],
        [buiten - b, f],
        [buiten, f - b],
        [buiten, r + b],
        [buiten - b, r],
        [binnen + b, r],
        [binnen, r + b],
        [binnen, f - b],
      ];
      const n = Math.max(1, Math.ceil((eind - begin) * 12));
      const punt = ([s, h], a) => [s * cos(a), s * sin(a), h];
      for (let j = 0; j < n; j++) {
        const a = begin + ((eind - begin) * j) / n,
          b = begin + ((eind - begin) * (j + 1)) / n;
        for (let k = 0; k < 8; k++) {
          const l = profiel[k],
            v = profiel[(k + 1) % 8];
          vlak(
            punt(l, a),
            punt(v, a),
            punt(v, b),
            punt(l, b),
            m * [1, 1, 0.69, 0.75, 0.66, 0.55, 0.42, 0.8][k],
            e,
            k === 0 ? p : 0,
          );
        }
      }
      for (const hoek of [begin, eind]) {
        const q = profiel.map((s) => punt(s, hoek));
        if (hoek === begin) q.reverse();
        vlak(q[0], q[1], q[4], q[5], m * 0.5, e);
        vlak(q[1], q[2], q[3], q[4], m * 0.5, e);
        vlak(q[5], q[6], q[7], q[0], m * 0.5, e);
      }
    }
    ontwerp(boog, doos, vlak);
    const geo = new Geometrie();
    const zet = (naam, x, n) =>
      geo.setAttribute(naam, new Attribuut(Float32Array.from(x), n));
    zet("position", pos, 3);
    zet("dok", lokaal, 3);
    zet("uv", uv, 2);
    zet("lak", lak, 2);
    zet("emission", licht, 1);
    zet("centr", midden, 3);
    zet("rand", willekeur, 3);
    geo.userData.rail = rail;
    geo.userData.rotor = rotor;
    geo.setIndex(indices);
    geo.computeVertexNormals();
    delen.push(geo);
  }
  const tau = PI * 2;
  function omloop(aantal, straal, z, ontwerp) {
    const buiten = straal > 2;
    const stap = tau / aantal;
    for (let i = 0; i < aantal; i++) {
      const hoek = i * stap;
      const antenne = buiten && (i === aantal / 4 || i === (3 * aantal) / 4);
      const vak = (boog, doos, vlak) => {
        const segment = (r, R, h, d, m, e = 0, p = 0, v = 0.97) =>
          boog(
            r,
            R,
            h,
            d,
            hoek - stap * 0.5 * v,
            hoek + stap * 0.5 * v,
            m,
            e,
            p,
          );
        const blok = (x, y, z, w, h, d, m, e = 0, p = 0) =>
          doos(x, y, z, w, h, d, m, e, p, hoek);
        const paneel = (punten, m, e = 0, p = 0) =>
          vlak(
            ...punten.map(([x, y, z]) => [...draai(x, y, hoek), z]),
            m,
            e,
            p,
          );
        ontwerp(segment, blok, i, paneel, antenne);
        if (buiten) {
          for (const r of [2.27, 2.84]) {
            const lijn = (o, t) => [r * cos(o), r * sin(o), t];
            lijnen.push(
              uitlijnen(lijn(hoek - stap / 2, z + 0.23)),
              uitlijnen(lijn(hoek + stap / 2, z + 0.23)),
            );
            if (i % 2 === 0)
              lijnen.push(
                uitlijnen(lijn(hoek - stap / 2, z - 0.2)),
                uitlijnen(lijn(hoek - stap / 2, z + 0.23)),
              );
          }
        }
      };
      if (!straal) frame.push(vak);
      else
        deel(
          [straal * cos(hoek), straal * sin(hoek), z],
          vak,
          geleiding(hoek, buiten, antenne),
        );
    }
  }
  // Vaste ruggengraat. Twee terugliggende lichtbanen en een zwarte glasstrook
  // komen tussen de bewegende schalen tevoorschijn.
  frame.push((boog, blok) => {
    const band = (r, R, z, d, m, e = 0, p = 0) =>
      boog(r, R, z, d, 0, tau, m, e, p);
    band(2.19, 2.77, -0.067, 0.31, 0.29);
    band(2.28, 2.68, 0.105, 0.05, 0.22, 0.38, 2);
    band(2.24, 2.33, 0.142, 0.065, 0.37, 1);
    band(2.365, 2.4, 0.134, 0.05, 0.36, 0.83);
    band(2.458, 2.577, 0.14, 0.05, 0.22, 0.07, 2);
    band(2.639, 2.726, 0.142, 0.064, 0.37, 1);
    band(2.18, 2.21, -0.076, 0.035, 0.15, 0.98);
    band(2.74, 2.775, -0.076, 0.04, 0.16, 0.96);
    band(1.742, 1.81, -0.245, 0.071, 0.42, 0.68);

    // Gelaagd dok met afgeschuinde neus, vizier en verzonken koppeling.
    band(0.004, 0.853, -0.079, 1.08, 0.27, 0, 2);
    band(0.833, 1.085, -0.33, 0.451, 0.49, 0, 2);
    band(0.867, 1.131, -0.236, 0.115, 0.47, 0, 1);
    band(0.841, 0.878, 0.29, 0.12, 0.4, 0.85);
    band(0.007, 0.766, 0.54, 0.32, 0.54, 0, 2);
    band(0.595, 0.757, 0.698, 0.05, 0.22, 0.92);
    band(0.005, 0.637, 0.749, 0.203, 0.22, 0, 4);
    band(0.487, 0.636, 0.858, 0.038, 0.72);
    band(0.571, 0.601, 0.884, 0.023, 0.24, 0.98);
    band(0.49, 0.519, 0.886, 0.042, 0.41, 0, 1);
    band(0.515, 0.56, 0.873, 0.034, 0.2, 0.29, 2);
    // Doorlopend donker glas, een verlichte vatting en een verzonken beeldmerk.
    band(0.0001, 0.491, 0.86, 0.036, 0.16, 0, 6);
    band(0.466, 0.483, 0.88, 0.015, 0.42, 0.76);
    band(0.003, 0.638, -0.744, 0.39, 0.39, 0, 1);
    band(0.43, 0.64, -0.97, 0.086, 0.34, 0.62);
    for (let i = 0; i < 24; i++) {
      blok(
        0.542,
        0,
        0.892,
        0.029,
        0.022,
        0.02,
        i % 3 === 0 ? 0.89 : 0.5,
        i % 6 === 0 ? 0.82 : 0,
        0,
        (i * tau) / 24,
      );
      blok(0.796, 0, 0.422, 0.046, 0.026, 0.204, 0.42, 0.51, 0, (i * tau) / 24);
    }
    for (let i = 0; i < 8; i++) {
      const hoek = (i * tau) / 8;
      blok(2.862, 0, -0.045, 0.312, 0.18, 0.251, 0.68, 0, 2, hoek);
      blok(3.018, 0, -0.05, 0.044, 0.126, 0.136, 0.14, 0.91, 0, hoek);
      blok(2.902, 0, 0.089, 0.13, 0.177, 0.024, 0.91, 0, 0, hoek);
    }
  });
  // Het monogram zit los boven het zwarte glas. De drie gefreesde delen
  // hebben een blauwe voet, donkere zijwanden en een geslepen bovenrand.
  frame.push((_, __, vlak) => {
    function frees(punten) {
      const cx = punten.reduce((som, p) => som + p[0], 0) / 4;
      const cy = punten.reduce((som, p) => som + p[1], 0) / 4;
      const rand = (z, schaal = 1) =>
        punten.map(([x, y]) => [
          ...draai(
            cx + schaal * (x - cx) + y * 0.046,
            cy + schaal * (y - cy),
            0.34,
          ),
          z,
        ]);
      const voet = rand(0.878),
        randje = rand(0.899),
        wand = rand(0.956),
        kop = rand(0.972, 0.91);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        vlak(voet[i], voet[j], randje[j], randje[i], 0.2, 0.78, 8);
        vlak(randje[i], randje[j], wand[j], wand[i], 0.59, 0, 8);
        vlak(wand[i], wand[j], kop[j], kop[i], 0.97, 0, 8);
      }
      vlak(...kop, 1, 0, 7);
    }
    frees([
      [-0.276, -0.314],
      [-0.1, -0.314],
      [-0.1, 0.314],
      [-0.276, 0.314],
    ]);
    frees([
      [-0.086, 0.009],
      [0.106, 0.314],
      [0.311, 0.314],
      [0.068, 0.009],
    ]);
    frees([
      [-0.086, -0.009],
      [0.068, -0.009],
      [0.328, -0.314],
      [0.11, -0.314],
    ]);
  });
  // Twee contraroterende kransen. De schoepen liggen boven de spaken,
  // de buitenste loopring draait vrij tussen de sloten en de schalen.
  deel(
    [0, 0, 0],
    (boog, _, vlak) => {
      boog(1.235, 1.302, -0.024, 0.063, 0, tau, 0.8);
      boog(1.269, 1.292, 0.013, 0.014, 0, tau, 0.23, 0.95);
      boog(1.562, 1.631, -0.038, 0.061, 0, tau, 0.64);
      for (let i = 0; i < 36; i++) {
        const a = (i * tau) / 36;
        const punt = (r, h, z) => [r * cos(a + h), r * sin(a + h), z];
        const schoep = (van, tot, lak, licht) =>
          vlak(
            punt(1.27, van, 0.016),
            punt(1.596, van + 0.16, 0.072),
            punt(1.596, tot + 0.16, 0.007),
            punt(1.27, tot, 0.012),
            lak,
            licht,
          );
        schoep(0.013, 0.143, i % 3 === 0 ? 0.8 : 0.45, 0);
        schoep(0, 0.013, 0.92, i % 6 === 0 ? 0.95 : 0.21);
      }
    },
    null,
    { hoek: 0, snelheid: -1 },
  );
  deel(
    [0, 0, 0],
    (boog, blok) => {
      boog(1.835, 1.923, 0.186, 0.069, 0, tau, 0.64, 0, 2);
      boog(1.84, 1.863, 0.224, 0.019, 0, tau, 0.18, 0.92);
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6;
        boog(1.725, 1.98, 0.247, 0.094, a, a + 0.397, 0.85, 0, 1);
        boog(1.76, 1.932, 0.299, 0.014, a + 0.055, a + 0.37, 0.26, 0, 2);
        boog(1.947, 1.995, 0.226, 0.05, a + 0.41, a + 0.95, 0.86);
        boog(1.94, 1.961, 0.257, 0.022, a + 0.41, a + 0.82, 0.36, 0.96);
        for (let j = 0; j < 5; j++)
          blok(
            1.843,
            0,
            0.311,
            0.118,
            0.036,
            0.017,
            0.72,
            j === 0 ? 0.99 : 0.56,
            0,
            a + 0.105 + j * 0.05,
          );
      }
    },
    null,
    { hoek: 0, snelheid: 0.64 },
  );
  // De omloop combineert witte keramiek met verzonken vensters en
  // getrapte koelelementen. De punten lopen in de draairichting mee.
  omloop(32, 2.5, 0.338, (boog, blok, i, paneel, antenne) => {
    boog(2.145, 2.845, 0.241, 0.096, 0.39, 0.055, 2, 0.92);
    boog(2.16, 2.833, 0.298, 0.035, 0.28, 0.94, 0, 0.96);
    boog(2.175, 2.82, 0.389, 0.166, 0.95 + 0.045 * rand(), 0, 1, 0.904);
    boog(2.33, 2.569, 0.473, 0.039, 0.043, 0.01, 4, 0.906);
    boog(2.351, 2.365, 0.493, 0.018, 0.34, 0.51, 0, 0.884);
    boog(2.424, 2.52, 0.495, 0.012, 0.22, i % 4 === 0 ? 0.96 : 0.59, 5, 0.79);
    boog(2.815, 2.874, 0.282, 0.131, 0.66, 0.01, 0, 0.96);
    boog(2.113, 2.159, 0.277, 0.15, 0.61, 0.09);
    boog(2.055, 2.084, 0.316, 0.082, 0.66, 0.81);
    boog(2.074, 2.118, 0.315, 0.043, 0.4, 0.4, 0, 0.71);
    if (i % 4 === 0) {
      boog(2.562, 2.872, 0.467, 0.185, 0.36, 0, 2, 0.83);
      boog(2.59, 2.861, 0.55, 0.09, 0.86, 0, 1, 0.68);
      blok(2.708, 0, 0.599, 0.162, 0.242, 0.011, 0.19);
      for (let k = -2; k <= 2; k++)
        blok(
          2.708,
          0.046 * k,
          0.608,
          0.136,
          0.019,
          0.013,
          0.64,
          k === 2 ? 0.82 : 0,
        );
    } else {
      const top = i % 2 === 0 ? 0.526 : 0.596;
      const a = [2.609, -0.212, 0.48],
        b = [2.808, -0.218, 0.48];
      const c = [2.802, 0.198, top],
        d = [2.587, 0.135, top];
      const e = [2.802, 0.198, 0.463],
        f = [2.587, 0.135, 0.463];
      const lip = [c[0], c[1], top - 0.022],
        hak = [d[0], d[1], top - 0.022];
      paneel([a, b, c, d], 0.97, 0, 1);
      paneel([hak, lip, e, f], 0.28);
      paneel([a, d, f, [a[0], a[1], 0.463]], 0.62);
      paneel([b, [b[0], b[1], 0.463], e, c], 0.53);
      paneel([d, c, lip, hak], 0.47, 0.89);
    }
    boog(2.174, 2.275, 0.477, 0.053, 0.82, 0, 2, 0.72);
    boog(2.158, 2.18, 0.475, 0.043, 0.41, i % 2 === 0 ? 0.98 : 0.51, 0, 0.79);
    for (const s of [-1, 1]) {
      blok(2.683, 0.169 * s, 0.471, 0.147, 0.009, 0.011, 0.26);
      blok(2.234, 0.163 * s, 0.471, 0.023, 0.026, 0.01, 0.27);
    }
    // De antenne rust op haar eigen kap en kantelt mee met de voet.
    if (antenne) {
      blok(2.95, 0, 0.282, 0.18, 0.148, 0.106, 0.64, 0, 2);
      blok(3.094, 0, 0.282, 0.133, 0.071, 0.071, 0.91);
      blok(3.429, 0, 0.282, 0.557, 0.019, 0.027, 0.91);
      blok(3.715, 0, 0.282, 0.04, 0.043, 0.048, 0.79, 1);
      for (let k = 0; k < 4; k++)
        blok(3.13 + k * 0.061, 0, 0.282, 0.02, 0.45 - k * 0.086, 0.036, 0.88);
    }
  });
  // Acht doorlopende spaken landen op een vaste kraag onder de naafkappen.
  omloop(16, 0, 0, (boog, blok, i) => {
    boog(1.743, 1.876, -0.267, 0.128, 0.78, 0.1, 1);
    boog(1.717, 1.743, -0.231, 0.04, 0.17, 0.74);
    boog(1.658, 1.68, -0.27, 0.063, 0.45, 0.44);
    if (i % 2 === 0) {
      blok(1.66, 0, -0.235, 1.075, 0.21, 0.186, 0.39, 0, 2);
      for (const s of [-1, 1]) {
        blok(1.66, s * 0.116, -0.133, 1.088, 0.022, 0.04, 0.78, 0.54);
        blok(1.48, s * 0.081, -0.126, 0.7, 0.018, 0.042, 0.22, 0.82);
      }
      blok(1.47, 0, -0.122, 0.7, 0.102, 0.069, 0.85, 0, 1);
      blok(1.91, 0, -0.011, 0.236, 0.34, 0.281, 0.83, 0, 1);
      blok(1.91, 0, 0.132, 0.153, 0.213, 0.023, 0.23, 0, 2);
    }
  });
  omloop(12, 0.963, 0.325, (boog, blok, i) => {
    boog(0.9, 1.05, 0.103, 0.313, 0.74, 0.1, 2, 0.957);
    boog(0.9, 1.115, 0.075, 0.245, 0.31, 0.04, 2, 0.96);
    boog(0.9, 1.052, 0.199, 0.037, 0.27, 0.87, 0, 0.95);
    boog(0.9, 1.013, 0.31, 0.148, 0.91, 0, 1, 0.919);
    boog(0.881, 0.933, 0.441, 0.16, 0.84, 0, 1, 0.925);
    boog(0.842, 0.896, 0.533, 0.049, 0.12, 0.06, 4, 0.922);
    boog(0.785, 0.891, 0.604, 0.102, 0.95, 0, 1, 0.93);
    boog(0.778, 0.816, 0.681, 0.09, 0.978, 0, 1, 0.943);
    boog(0.659, 0.815, 0.769, 0.079, 0.978, 0, 1, 0.943);
    boog(0.66, 0.743, 0.821, 0.034, 0.16, i % 3 === 0 ? 0.81 : 0.02, 0, 0.85);
    blok(0.946, 0, 0.389, 0.042, 0.158, 0.018, 0.13, 0, 2);
  });
  // De vleugels en spaken vormen één stijf draagframe.
  for (const s of [-1, 1]) {
    frame.push((_, blok) => {
      blok(s * 3.819, 0, -0.19, 1.788, 0.135, 0.153, 0.42);
      blok(s * 3.809, 0, -0.104, 1.698, 0.071, 0.02, 0.88);
      blok(s * 3.829, 0, -0.09, 1.638, 0.013, 0.012, 0.34, 0.78);
      for (let j = 0; j < 4; j++)
        blok(s * (3.015 + j * 0.116), 0, -0.15, 0.044, 0.185, 0.235, 0.89);
      blok(s * 3.461, 0, -0.116, 0.13, 0.245, 0.21, 0.65, 0, 2);
      blok(s * 3.461, 0, -0.003, 0.094, 0.108, 0.023, 0.24, 0.89);
      for (const k of [-1, 1]) {
        blok(s * 3.474, k * 0.608, -0.16, 0.037, 1.19, 0.081, 0.87);
        blok(s * 3.474, k * 1.215, -0.15, 0.069, 0.086, 0.091, 0.66, 0.97);
        blok(s * 4.678, k * 0.604, -0.16, 0.04, 1.218, 0.072, 0.77);
        for (let i = 0; i < 3; i++) {
          const x = s * (3.686 + i * 0.395),
            y = k * 0.63;
          blok(x, y, -0.156, 0.39, 1.104, 0.057, 0.59);
          blok(x, y, -0.12, 0.364, 1.071, 0.019, 0.19, 0, 3);
          blok(x, k * 1.19, -0.141, 0.387, 0.019, 0.067, 0.72);
          blok(x, k * 0.63, -0.105, 0.368, 0.012, 0.014, 0.58);
          for (const rand of [-1, 1])
            blok(x + rand * 0.187, y, -0.113, 0.008, 1.083, 0.014, 0.73);
          if (i === 2)
            blok(s * 4.68, k * 1.19, -0.115, 0.043, 0.038, 0.071, 0.79, 0.78);
        }
      }
    });
  }
  deel([0, 0, 0], (boog, blok, vlak) => {
    for (const bouw of frame) bouw(boog, blok, vlak);
  });
  // Referentierooster voor de openingssequentie.
  for (let x = -8; x <= 8; x += 1.6)
    for (let y = -8; y <= 8; y += 1.6) {
      const a = uitlijnen([x, y, -0.4]);
      for (const [dx, dy] of [
        [1.6, 0],
        [0, 1.6],
        [1.6, 1.6],
      ]) {
        if (rand() > 0.16) kooi.push(a, uitlijnen([x + dx, y + dy, -0.4]));
      }
    }
  function draad(punten) {
    const g = new Geometrie(),
      kleur = [];
    for (let j = 0; j < punten.length; j += 2) {
      let r = rand();
      kleur.push(r, r, r, r, r, r);
    }
    g.setAttribute(
      "position",
      new Attribuut(new Float32Array(punten.flat()), 3),
    );
    g.setAttribute("centr", g.attributes.position.clone());
    g.setAttribute("color", new Attribuut(new Float32Array(kleur), 3));
    return g;
  }
  contour = draad(lijnen);
  raster = draad(kooi);
  return delen;
}
let contour, raster;

const metaal = `
 vec2 co=abs(vUv-.5);
 vec3 n=normalize(vNormaal);
 vec3 blik=normalize(cameraPosition-vPos);
 if(dot(n,blik)<0.)n*=-1.;
 vec3 zon=normalize(vec3(-.72,.66,-.24));
 vec3 spiegel=reflect(-blik,n);
 float zonsopkomst=smoothstep(-3.,2.8,vDok.x*.48+vDok.y);
 float licht=max(0.,dot(n,zon))*(.43+.52*zonsopkomst);
 float fresnel=pow(max(0.,1.-abs(dot(n,blik))),3.);
 float glans=pow(max(0.,dot(spiegel,zon)),48.);
 float horizonlicht=exp(-abs(spiegel.y+.27)*12.);
 float r=length(vDok.xy);
 float hoek=atan(vDok.y,vDok.x);
 float randlicht=smoothstep(.454,.5,max(co.x,co.y));
 float korrel=texture2D(tNoise,vUv*2.).x;
 float openheid=smoothstep(.035,.76,vDisplacement);
 float golf=.5+.5*cos(time*1.25-2.*hoek);
 vec3 ijs=vec3(.23,.54,1.);
 vec3 staal=mix(vec3(.58,.73,1.),vec3(.99,.994,1.),licht);
 float diepte=mix(.59,1.,smoothstep(-.2,.36,vDok.z));
 vec3 kleur=staal*(.203+.958*licht+.037*korrel)*pow(vLak.x,1.65)*diepte;
 kleur+=vec3(.14,.19,.25)*fresnel+vec3(.79,.8,.82)*glans;
 kleur+=vec3(.12,.18,.27)*horizonlicht;
 float lamp=pow(vEmission,3.8);
 if(vLak.y>7.5){
    kleur+=ijs*(.1+.2*uVeld)+vec3(.39,.5,.68)*smoothstep(.72,.96,vLak.x);
 }else if(vLak.y>6.5){
    // Smalle lichtval op de voorzijde van het geborstelde monogram.
    float glimp=exp(-19.*abs(vDok.x+vDok.y*.44-.78*sin(time*1.35)));
    kleur=mix(vec3(.36,.57,.82),vec3(.98,.995,1.),smoothstep(-.31,.04,vDok.y));
    kleur+=.32*glimp+.035*korrel;
 }else if(vLak.y>5.5){
    vec2 p=vDok.xy;
    kleur=vec3(.002,.006,.02)+vec3(.006,.019,.05)*smoothstep(.26,.477,r);
    float streep=p.y-p.x*.24+.59*dot(p,p)-.416+.09*blik.z;
    kleur+=vec3(.05,.13,.235)*smoothstep(.01,.18,streep);
    kleur+=vec3(.21,.46,.88)*exp(-59.*abs(streep))*.32;
    kleur+=ijs*(.08+.36*uVeld)*exp(-21.*abs(r-.46));
 }else if(vLak.y>4.5){
    float cel=abs(fract(hoek*40.7437+.5)-.5);
    kleur=vec3(.036,.054,.084)+.17*glans;
    lamp*=1.-smoothstep(.26,.37,cel);
 }else if(vLak.y>3.5){
    float rand=exp(-abs(r-.275)*29.);
    float lens=1.-smoothstep(0.,.39,r);
    kleur=vec3(.011,.026,.046)+vec3(.065,.124,.234)*(horizonlicht+fresnel+.55*rand);
    kleur+=vec3(.052,.15,.25)*lens*(.5+.5*sin(vDok.x*12.+vDok.y*4.));
    kleur+=.6*glans;
    if(r<.31){
       vec2 bol=vDok.xy/.31;
       float reflectie=bol.y-.19*bol.x+.52*dot(bol,bol)-.28+.07*blik.z;
       kleur+=vec3(.1,.24,.42)*smoothstep(.0,.44,reflectie);
       kleur+=vec3(.49,.74,.98)*exp(-27.*abs(reflectie))*.53;
       kleur+=vec3(.57,.84,1.)*pow(max(0.,1.-length(bol-vec2(.34,.26))),21.);
    }
 }else if(vLak.y>2.5){
    vec2 cel=fract(vUv*vec2(4.,14.));
    kleur=vec3(.031,.085,.24)+vec3(.075,.132,.21)*horizonlicht+.34*glans;
    kleur+=vec3(.19,.28,.37)*(1.-smoothstep(.018,.083+fwidth(vUv.y)*4.,min(cel.x,cel.y)));
    float zonrand=vDok.y-.33*vDok.x+.76+.14*blik.x;
    kleur+=vec3(.125,.197,.306)*exp(-abs(zonrand)*1.48);
    kleur+=vec3(.037,.068,.12)*(.5+.5*sin(6.*vDok.x+2.7*vDok.y));
 }else if(vLak.y>1.5){
    kleur*=.68+.32*smoothstep(.12,.34,fract(vUv.x*10.));
 }else if(vLak.y>.5){
    kleur*=.885+.115*smoothstep(.04,.12,fract(vUv.y*2.));
 }
 kleur+=randlicht*vec3(.027,.047,.067);
 float sector=hoek/6.28318530718;
 float naad=abs(fract(sector*32.+.5)-.5);
 float kap=smoothstep(2.17,2.3,r)*(1.-smoothstep(2.76,2.875,r));
 // De randen vangen strooilicht op. Alleen de kopse kanten zijn zelf een lichtbron.
 float lek=kap*pow(smoothstep(.20,.46,naad),2.)*(.10+.035*openheid+.09*golf);
 float spleet=smoothstep(.413,.455,naad)*smoothstep(2.174,2.214,r)*(1.-smoothstep(2.76,2.82,r));
 lek+=spleet*(.46+.33*golf)*(1.-.84*openheid)*smoothstep(.085,.29,vDok.z);
 lek+=exp(-abs(r-.837)*18.)*smoothstep(.36,.48,abs(fract(sector*12.+.5)-.5))*(.24+.30*openheid);
 float loop=pow(.5+.5*cos(3.*hoek-time*(r>2.?1.9:-1.6)),9.);
 float energie=loop*(.61+uVeld*2.35)+uVeld*.86;
 vec3 gloren=ijs*(1.44+.5*golf+openheid*.42+energie*.78);
 kleur+=gloren*(lek+lamp);
 if(r>1.17&&r<2.08){
    kleur+=ijs*(.08+.68*energie)*exp(-abs(r-1.833)*14.);
    kleur+=ijs*(.06+.33*energie)*exp(-abs(r-1.28)*9.);
 }
 if(r>2.16&&r<2.85&&vDok.z<.18){
    kleur+=ijs*(.18+.41*energie)*exp(-7.*abs(r-2.37));
    kleur+=vec3(.43,.64,.92)*loop*lamp;
 }
 kleur+=vec3(.26,.5,.88)*pow(fresnel,2.)*(.46+.47*openheid);
 if(vLak.y>0.5 && vLak.y<1.5 && r>2.16){
   kleur+=ijs*.09*(1.-smoothstep(.0,.11,abs(r-2.46)));
 }
 float docking=1.-smoothstep(.68,.9,r);
 kleur+=ijs*docking*(.12*exp(-abs(r-.52)*21.)+.055*exp(-abs(r-.32)*42.));
 if(r>.52&&r<.61&&vDok.z>.875){
    float wijzer=pow(.5+.5*cos(hoek*2.+time*2.7),15.);
    kleur+=ijs*(.32+uVeld)*wijzer;
 }
 vec3 color=kleur;
 vec3 exploded=kleur+ijs*(.035+.15*fresnel+.105*vBounce);
`;

const horizon = `
uniform sampler2D tGlobe,tNacht,tWolken;
uniform float uReis, uNadering;

float korrel(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float sterren(vec2 uv, float k){
 vec2 p=uv*k;
 float r=korrel(floor(p));
 float d=length(fract(p)-.5);
 return pow(r,52.)*(1.-smoothstep(.0,.13,d))*(.8+.2*sin(time+r*888.));
}
void main() {
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.);
 float reis=smoothstep(.5,.97,uReis);
 float intro=smoothstep(0.,1.,uProgress);
 float r=1.42+.5*reis;
 float hoogte=-.11+reis*.69+(1.-intro)*.31-.53*(1.-smoothstep(.19,1.,uNadering));
 float a=.19+.08*reis;
 vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
 q.y+=r-hoogte;
 q/=r;
 float horizon=length(q)-1.;
 vec2 st=p+vec2(time*.001,uReis*.35);
 vec3 heelal=mix(vec3(.073,.092,.146),vec3(.186,.22,.3),1.-smoothstep(.0,.76,p.y+.13));
 heelal+=vec3(.61,.8,1.)*(sterren(st,74.)+.53*sterren(st+31.,123.));
 // Elke omloop een korte lichtstreep, achter het station en boven de horizon.
 float periode=floor((time+1.)/10.);
 float fase=mod(time+1.,10.);
 if(fase<1.38 && horizon>0.){
   float zijde=mod(periode,2.)<.5?1.:-1.;
   vec2 richting=normalize(vec2(.92*zijde,-.45));
   vec2 begin=vec2(-zijde*min(.52,aspect*.39),.406-.055*korrel(vec2(periode,7.)));
   vec2 pad=p-begin;
   float t=dot(pad,richting);
   float dist=abs(dot(pad,vec2(-richting.y,richting.x)));
   float kop=fase*min(.54,aspect*.68)-t;
   float breedte=max(.00062, .68/resolution.y);
   float staart=exp(-dist/breedte)*exp(-abs(kop)*13.)*smoothstep(-.001,.003,kop);
   float vonk=exp(-length(vec2(kop,dist))*305.);
   float zichtbaar=smoothstep(0.,.21,fase)*(1.-smoothstep(.65,1.38,fase));
   heelal+=vec3(.58,.8,1.)*zichtbaar*(.78*staart+1.23*vonk+.092*exp(-dist*132.-abs(kop)*11.));
 }
 float licht=exp(-abs(horizon)*65.)*.55+.33*exp(-abs(horizon)*11.);
 vec3 land=heelal;
 if(horizon<0.){
   vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));
   float nadering=smoothstep(.72,1.,reis);
   float breedte=mix(-.27+reis*.59,.14188534,nadering);
   float lat=asin(clamp(n.y*cos(breedte)+n.z*sin(breedte),-1.,1.));
   float lon=mix(.10+.085*sin(time*.075),.08121402,nadering)+atan(n.x,n.z*cos(breedte)-n.y*sin(breedte));
   vec2 atlas=vec2(lon/6.28318530718+.5,lat/3.14159265+.5);
   vec3 grond=texture2D(tGlobe,atlas).rgb;
   vec3 nacht=texture2D(tNacht,atlas).rgb;
   vec2 drift=vec2(time*.0003,0.);
   float damp=texture2D(tWolken,atlas+drift).r;
   float schaduw=texture2D(tWolken,atlas+drift+.001*vec2(-1.,1.)).r;
   float dag=smoothstep(-.42,.4,dot(n,vec3(.94,.21,-.19)));
   vec3 bodem=mix(grond,vec3(dot(grond,vec3(.299,.587,.114))),.66)*vec3(.52,.64,.92);
   bodem*=1.-.55*schaduw;
   bodem=mix(bodem,vec3(.95,.969,1.),clamp(damp*1.27,0.,1.));
   land=mix(vec3(.025,.046,.082)+nacht*vec3(.6,.65,.79),bodem*bodem+.033,dag);
   land+=vec3(.126,.218,.36)*pow(1.-n.z,2.)*(.44+dag);
 }
 vec3 scene=land+vec3(.43,.64,1.)*licht*(1.15+.63*p.x);
 vec2 zon=p-vec2(min(.58,aspect*.465),.018+reis*.7-.7*(1.-uNadering));
 scene+=vec3(.93,.93,1.)*(.043/(.06+length(zon))+.43*exp(-length(zon)*22.));
 scene=mix(scene,vec3(.46,.51,.63),.14*reis);
 scene*=1.-.72*smoothstep(.19,.42,p.y)*smoothstep(.0,.32,p.x)*reis;
 gl_FragColor=vec4(mix(uIntroColor,scene,intro),1.);
}`;

// Houd de tijdlijn, uitwijking, projectie, belichting en overgangen in de bronengine.
export function opening(scene, lader, grafisch) {
  // De vlucht kan beginnen terwijl de inrichting nog wordt opgehaald.
  scene.controller.richtIn = (rondgang) => poort(scene.controller, grafisch, rondgang);
  scene.controller.ready.then(() => {
    kaderGalerij(scene.controller);
    meteorieten(scene.controller);
  });
  scene.domeoutline.mesh.geometry = contour;
  scene.domecage.mesh.geometry = raster;
  const m = scene.dome.mesh.material;
  m.uniforms.uVeld = { value: 0 };
  m.uniforms.uAs = { value: normaal };
  bediening(scene);
  lichtbanen(scene, grafisch);
  m.fragmentShader = m.fragmentShader.replace(
    "3.95, -0.4, 1.5",
    "4.8, -2.5, 1.5",
  );
  m.side = 2;
  m.vertexShader =
    "uniform vec3 uAs;uniform float uVeld;attribute vec3 dok;attribute vec2 lak;varying vec2 vLak;varying vec3 vNormaal;varying vec3 vDok;\n" +
    m.vertexShader.replace(
      "vPos = pos;",
      `if(lak.y>6.5) pos+=uAs*.077*uVeld*smoothstep(.899,.956,dok.z);
      vPos = pos; vLak=lak; vDok=dok; vNormaal=mat3(batchingMatrix)*normal;`,
    );
  m.fragmentShader =
    "uniform float uVeld;varying vec2 vLak;varying vec3 vNormaal;varying vec3 vDok;\n" +
    m.fragmentShader.replace(
      /vec3 color = texture2D\(tMap, vUv\).+?vec3 blue =/s,
      metaal + "vec3 blue =",
    );
  // De lokale lichtbanen vervangen de witte binnenreflectie van het ijs.
  m.fragmentShader = m.fragmentShader.replace(
    /\/\/ add emission based on displacement.+?gl_FragColor =/s,
    "gl_FragColor =",
  );
  const lucht = scene.sky.mesh.material;
  const kaart = (naam) =>
    lader.load("../../../warehouse/" + naam + ".webp", "repeat");
  Object.assign(lucht.uniforms, {
    tGlobe: { value: kaart("aarde") },
    tNacht: { value: kaart("nacht") },
    tWolken: { value: kaart("wolk") },
    uReis: { value: 0 },
    uNadering: { value: 0 },
  });
  lucht.fragmentShader =
    lucht.fragmentShader.slice(
      0,
      lucht.fragmentShader.lastIndexOf("void main()"),
    ) + horizon;
  scene.beforeRenderCbs.push(() => {
    lucht.uniforms.uReis.value = scene.progress;
    const fase = scene.controller.nadering ?? 1;
    lucht.uniforms.uNadering.value = fase;
    const zoom = Math.min(1.02, scene.camera.aspect * 0.98) * (0.09 + 0.91 * fase);
    if (scene.camera.zoom !== zoom) {
      scene.camera.zoom = zoom;
      scene.camera.updateProjectionMatrix();
    }
  });
}
// Het grondvlak maakt plaats voor een horizon. De oorspronkelijke introductie
// animeert de lagen op dezelfde momenten, zonder terreinbestanden op te halen.
export function landschap(scene) {
  for (const naam of [
    "domebase",
    "terrain",
    "terrainpatches",
    "mountains",
    "smoke",
  ]) {
    const laag = {
      material: {
        uniforms: {
          uAlpha: { value: 0 },
          uProgress: { value: 0 },
          uProgress2: { value: 0 },
        },
      },
    };
    scene[naam] = { mesh: laag, mesh1: laag };
  }
}

// Houd de lichtstrip boven de projectnaam, ook als de engine op een groter
// scherm meer ondermarge kiest. Het afstandsveld behoudt zijn resolutie.
function kaderGalerij(controller) {
  const ruimte = controller.scrollComposers
    .map((laag) => laag.passes[0].scene)
    .find((wereld) => wereld.containerparticles);
  // Liggend is er tussen geluid en credits plaats op dezelfde regel.
  // Verplaats het klikvlak samen met de naam na de normale UI-projectie.
  ruimte.beforeRenderCbs.push(() => {
    const onder = ruimte.containerparticles.UI.bottom;
    if (!onder.mobile || window.innerWidth <= window.innerHeight) return;
    const marge = window.innerWidth >= 680 ? 34 : 58;
    const zak = window.innerHeight - marge - onder.bottomPosition;
    const tekst = onder.texts.group;
    const perPixel = tekst.scale.y / 25;
    for (const deel of [tekst, onder.box]) {
      deel.translateY(-zak * perPixel);
      deel.updateMatrixWorld();
    }
  });
}
