import * as T from "three";
import { installatie, atmosfeer } from "./licht.js";
import { gietvloer } from "./vloer.js";
import { vakken, uitbouw, stap, eersteAs } from "./route.js";

const staal = (kleur, metaal = 0.4, ruw = 0.38, meer = {}) =>
  new T.MeshStandardMaterial({
    color: kleur,
    metalness: metaal,
    roughness: ruw,
    ...meer,
  });
const straal = (r, g, b) =>
  new T.MeshBasicMaterial({ color: new T.Color(r, g, b) });

// Alle vaste onderdelen met dezelfde afwerking delen hun geometrie.
function bouwpakket(groep) {
  const delen = new Map();
  const blok = new T.BoxGeometry();
  const stang = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  const bout = new T.Object3D();
  function zet(mat, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, vorm = blok) {
    if (!delen.has(mat)) delen.set(mat, new Map());
    const perVorm = delen.get(mat);
    if (!perVorm.has(vorm)) perVorm.set(vorm, []);
    bout.position.set(x, y, z);
    bout.scale.set(w, h, d);
    bout.rotation.set(rx, ry, rz);
    bout.updateMatrix();
    perVorm.get(vorm).push(bout.matrix.clone());
  }
  function buis(mat, x, y, z, w, h, rx = 0, rz = 0) {
    zet(mat, x, y, z, w, h, w, rx, 0, rz, stang);
  }
  function afronden() {
    for (const [mat, vormen] of delen)
      for (const [vorm, vakken] of vormen) {
        const reeks = new T.InstancedMesh(vorm, mat, vakken.length);
        vakken.forEach((m, i) => reeks.setMatrixAt(i, m));
        reeks.receiveShadow = mat.isMeshStandardMaterial === true;
        reeks.castShadow = mat.userData.schaduw === true;
        groep.add(reeks);
      }
  }
  return { zet, buis, afronden };
}

export function maakHal(groep, ruimte, renderer) {
  const gewijzigd = installatie(ruimte, groep, renderer);
  const { zet, buis, afronden } = bouwpakket(groep);
  const lader = new T.TextureLoader();
  function kaart(naam, x = 1, y = 1) {
    const t = lader.load("/warehouse/loods/" + naam + ".webp", gewijzigd);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(x, y);
    t.anisotropy = 4;
    return t;
  }
  const wand = kaart("wand");
  const eik = kaart("hout");
  const vlak = kaart("vloer");
  const beton = staal(0x7d8590, 0.09, 0.81, {
    map: wand,
    bumpMap: wand,
    bumpScale: 0.036,
  });
  const pilaar = staal(0x757b80, 0.08, 0.56, {
    map: vlak,
    bumpMap: wand,
    bumpScale: 0.02,
  });
  const ijzer = staal(0x363739, 0.71, 0.36, {
    bumpMap: wand,
    bumpScale: 0.003,
  });
  const poeder = staal(0x222326, 0.62, 0.44);
  const chroom = staal(0x888589, 0.88, 0.25);
  const messing = staal(0x977153, 0.8, 0.29);
  const zwart = staal(0x111216, 0.18, 0.65);
  const hout = staal(0x876349, 0.13, 0.43, {
    map: eik,
    bumpMap: eik,
    bumpScale: 0.002,
  });
  const daglicht = straal(0.365, 0.457, 0.61);
  const gerookt = straal(0.174, 0.216, 0.28);
  const warm = straal(2.5, 1.23, 0.49);
  const wit = straal(2.64, 2.4, 2.08);
  const amber = straal(0.61, 0.244, 0.092);
  const koper = straal(0.23, 0.078, 0.018);
  ijzer.userData.schaduw = true;
  const half = Math.PI * 0.5;
  // De draagconstructie, de zijvleugels en de trap schuiven naar
  // buiten. Alleen de overspanning hangt van het aantal werken af.
  const spant = 1 + uitbouw / 6.47;
  const panelen = 6 + 2 * Math.ceil(uitbouw / 3.83);
  const paneel = (22.98 + uitbouw * 2) / panelen;
  // H-profielen, tralieliggers en bovenlichten.
  for (let n = 0; n < 6; n++) {
    const z = -10.65 + n * 5.0;
    for (const s of [-1, 1]) {
      const x = (6.47 + uitbouw) * s;
      zet(pilaar, x, 2.21, z, 0.59, 4.42, 0.66);
      zet(poeder, x, 0.12, z, 0.68, 0.24, 0.73);
      zet(ijzer, x, 7.28, z, 0.12, 5.78, 0.41);
      for (const k of [-1, 1]) {
        zet(ijzer, x, 7.3, z + k * 0.205, 0.4, 5.86, 0.04);
        zet(chroom, x + k * 0.167, 7.3, z - 0.222, 0.009, 5.83, 0.014);
        zet(poeder, x + k * 0.24, 2.13, z + 0.335, 0.026, 4.26, 0.012);
      }
      for (const h of [4.27, 4.45, 7.2, 9.25, 9.92]) {
        zet(ijzer, x, h, z, 0.65, 0.092, 0.66);
        for (const k of [-1, 1])
          buis(chroom, x + k * 0.213, h, z + 0.335, 0.054, 0.034, half);
      }
      zet(ijzer, x - s * 0.85, 8.48, z, 0.12, 2.55, 0.14, 0, 0, -s * 0.75);
      zet(ijzer, s * (8.98 + uitbouw), 9.59, z, 5.16, 0.35, 0.32);
    }
    for (const hoogte of [9.25, 10.06]) {
      zet(ijzer, 0, hoogte, z, 13.2 + uitbouw * 2, 0.12, 0.17);
      zet(poeder, 0, hoogte + 0.083, z, 13.4 + uitbouw * 2, 0.046, 0.255);
    }
    for (let i = 0; i < 16; i++)
      zet(
        ijzer,
        (i - 7.5) * 0.8 * spant,
        9.65,
        z,
        0.066,
        Math.hypot(0.78, 0.8 * spant),
        0.07,
        0,
        0,
        (i % 2 ? -1 : 1) * Math.atan((0.8 * spant) / 0.78),
      );
  }
  for (const s of [-1, 1]) {
    zet(poeder, s * (11.52 + uitbouw), 5.35, 1.8, 0.15, 10.7, 25.9);
    for (let i = 0; i < 6; i++)
      zet(beton, s * (11.4 + uitbouw), 4.49, -8.84 + i * 4.3, 0.16, 9, 4.274);
    // Entresol, borstranden, spijlen en doorlopende werkverlichting.
    zet(ijzer, s * (8.92 + uitbouw), 4.27, 1.8, 5.01, 0.26, 25.64);
    zet(poeder, s * (6.37 + uitbouw), 4.26, 1.8, 0.18, 0.48, 25.64);
    zet(warm, s * (6.28 + uitbouw), 4.055, 1.8, 0.043, 0.028, 25.61);
    zet(messing, s * (6.27 + uitbouw), 4.41, 1.8, 0.035, 0.025, 25.61);
    for (let j = 0; j < 21; j++)
      zet(
        ijzer,
        s * (6.52 + uitbouw),
        4.93,
        -10.65 + 1.25 * j,
        0.048,
        1.16,
        0.052,
      );
    for (let j = 0; j < 6; j++)
      buis(
        j === 5 ? chroom : ijzer,
        s * (6.52 + uitbouw),
        4.54 + 0.19 * j,
        1.8,
        j === 5 ? 0.048 : 0.019,
        25.6,
        half,
      );
    for (let j = 0; j < 20; j++) {
      const z = -10.25 + j * 1.275;
      zet(ijzer, s * (8.94 + uitbouw), 4.02, z, 4.99, 0.23, 0.09);
      zet(ijzer, s * (9.24 + uitbouw), 10.31, z, 4.9, 0.27, 0.15);
      // Gegoten stalen raampartij.
      for (let rij = 0; rij < 4; rij++) {
        zet(
          rij === 0 ? gerookt : daglicht,
          s * (11.29 + uitbouw),
          6.51 + rij * 0.91,
          z,
          0.03,
          0.87,
          1.21,
        );
        zet(
          ijzer,
          s * (11.22 + uitbouw),
          6.06 + rij * 0.91,
          z,
          0.13,
          0.05,
          1.283,
        );
      }
      zet(ijzer, s * (11.21 + uitbouw), 7.89, z - 0.635, 0.18, 4.1, 0.075);
    }
    for (let j = 0; j < 5; j++) {
      const z = -8.15 + 5 * j;
      zet(ijzer, s * (6.39 + uitbouw), 8.19, z, 0.32, 0.54, 4.66);
      zet(ijzer, s * (6.39 + uitbouw), 6.14, z, 0.3, 0.28, 4.72);
      zet(poeder, s * (5.79 + uitbouw), 8.03, z, 0.161, 0.14, 3.8);
      zet(wit, s * (5.79 + uitbouw), 7.952, z, 0.097, 0.022, 3.73);
      zet(ijzer, s * (10.86 + uitbouw), 5.83, z, 0.42, 0.34, 4.99);
      zet(warm, s * (10.62 + uitbouw), 5.69, z, 0.03, 0.04, 4.86);
    }
    for (let k = 0; k < 4; k++) {
      buis(
        k % 2 === 0 ? ijzer : messing,
        s * (7.15 + uitbouw + 0.22 * k),
        3.7,
        1.8,
        k === 1 ? 0.146 : 0.082,
        25.45,
        half,
      );
      buis(
        ijzer,
        s * (7.25 + uitbouw + 0.3 * k),
        9.39,
        1.8,
        0.225,
        25.45,
        half,
      );
    }
    // Dubbele stalen trappen, één links en één rechts achter het atelier.
    for (let k = 0; k < 25; k++) {
      const y = 0.176 * (k + 1),
        x = s * (5.68 + uitbouw + 0.21 * k);
      zet(poeder, x, y, -8.71, 0.255, 0.079, 1.95);
      zet(chroom, x - s * 0.124, y + 0.025, -8.71, 0.014, 0.025, 1.93);
      zet(amber, x, y, -7.726, 0.14, 0.018, 0.02);
      if (k % 2 === 0)
        for (const z of [-7.79, -9.63])
          zet(ijzer, x, y + 0.51, z, 0.035, 1.04, 0.035);
    }
    for (const z of [-7.79, -9.63])
      for (const h of [2.08, 2.79, 3.31]) {
        zet(
          ijzer,
          s * (8.22 + uitbouw),
          h,
          z,
          6.81,
          h === 2.08 ? 0.27 : 0.055,
          0.082,
          0,
          0,
          s * 0.698,
        );
        if (h === 3.31)
          zet(
            warm,
            s * (8.22 + uitbouw),
            h - 0.034,
            z,
            6.76,
            0.011,
            0.036,
            0,
            0,
            s * 0.698,
          );
      }
    // Schuin geplaatste hoge schuifpuien aan de kopse kanten.
    for (let i = 0; i < panelen; i++) {
      const x = (i - (panelen - 1) / 2) * paneel,
        z = s * 12.77 + 1.8;
      zet(beton, x, 5.29, z, paneel, 10.58, 0.18);
      zet(ijzer, x - paneel / 2, 5.2, z - s * 0.143, 0.12, 10.4, 0.24);
      for (let k = 0; k < 3; k++) {
        zet(
          i === 1 || i === panelen - 2 ? daglicht : gerookt,
          x,
          7.4 + k * 0.923,
          z - s * 0.143,
          paneel - 0.21,
          0.874,
          0.1,
        );
        for (let l = 0; l < 4; l++)
          zet(
            ijzer,
            x + ((l - 1.5) * (paneel - 0.16)) / 4,
            7.4 + k * 0.923,
            z - s * 0.225,
            0.04,
            0.94,
            0.13,
          );
      }
    }
  }
  // Dakbanen tussen donkere geprofileerde platen.
  zet(zwart, 0, 10.79, 1.82, 23.1 + uitbouw * 2, 0.16, 25.74);
  const banen = Math.floor((10.4 + uitbouw) / 4);
  for (let j = -banen; j <= banen; j++) {
    const x = j * 4;
    for (let i = 0; i < 20; i++) {
      const z = -10.35 + i * 1.282;
      zet(
        (i + j) % 3 === 0 ? gerookt : daglicht,
        x,
        10.643,
        z,
        2.08,
        0.04,
        1.251,
      );
      zet(ijzer, x, 10.56, z - 0.626, 2.09, 0.16, 0.054);
    }
    for (const dx of [-1.12, -0.38, 0.38, 1.12])
      zet(ijzer, x + dx, 10.53, 1.81, 0.062, 0.22, 25.66);
    for (let i = 0; i < 10; i++)
      zet(poeder, x + 1.18 + 0.175 * i, 10.61, 1.8, 0.055, 0.15, 25.66);
  }
  // Loopkat op de stalen brug, met twee looprails en voedingskabel.
  for (const s of [-1, 1]) {
    zet(poeder, 0, 7.19, 1 + s * 0.31, 12.76 + uitbouw * 2, 0.46, 0.17);
    for (const h of [6.94, 7.44])
      zet(ijzer, 0, h, 1 + s * 0.31, 12.76 + uitbouw * 2, 0.041, 0.32);
    zet(messing, 0, 7.35, 1 + s * 0.413, 12.55 + uitbouw * 2, 0.026, 0.025);
    zet(ijzer, 6.12 * s, 7.36, 1, 0.41, 0.76, 1.53);
    zet(zwart, 6.1 * s, 7.67, 1.8, 0.29, 0.16, 25.39);
    for (let i = 0; i < 18; i++)
      zet(
        ijzer,
        (i - 8.5) * 0.696 * spant,
        7.19,
        1 + s * 0.42,
        0.071,
        0.43,
        0.075,
      );
    zet(messing, 0.43 + s * 0.5, 6.87, 1, 0.18, 0.66, 0.85);
    buis(chroom, 0.43 + s * 0.257, 6.31, 1, 0.021, 0.87);
    for (let i = 0; i < 5; i++) {
      const z = 5 * i - 8.15;
      zet(ijzer, 5.63 * s, 9.21, z, 0.07, 0.07, 4.78);
      for (const k of [-1, 1]) {
        buis(ijzer, 5.79 * s, 8.64, z + 1.55 * k, 0.015, 1.07);
        buis(ijzer, 6.37 * s, 5.21, z + k * 1.94, 0.035, 1.8);
      }
    }
  }
  buis(ijzer, 0.43, 6.77, 1, 0.47, 0.86, 0, half);
  for (let i = 0; i < 16; i++)
    buis(zwart, 0.05 + i * 0.05, 6.77, 1, 0.52, 0.021, 0, half);
  buis(messing, 0.43, 5.87, 1, 0.27, 0.54, 0, half);
  for (const z of [-8.35, 3.8, 9.75]) {
    zet(ijzer, 0, 8.66, z, 12.88 + uitbouw * 2, 0.12, 0.17);
    for (let j = 0; j < 20; j++)
      zet(
        ijzer,
        0.64 * (j - 9.5) * spant,
        8.97,
        z,
        0.05,
        Math.hypot(0.52, 0.64 * spant),
        0.045,
        0,
        0,
        (j % 2 ? 1 : -1) * Math.atan((0.64 * spant) / 0.52),
      );
  }
  // De opening loopt door de wand heen tot achter de glazen pui.
  for (const s of [-1, 1]) {
    zet(beton, 3.78 * s, 4.55, -7.66, 3.34, 9.1, 0.54);
    zet(poeder, 3.78 * s, 0.085, -7.34, 3.34, 0.17, 0.09);
    zet(ijzer, 3.29 * s, 4.5, -7.36, 0.031, 9, 0.04);
  }
  zet(beton, 0, 6.69, -7.66, 4.22, 4.82, 0.54);
  for (const s of [-1, 1]) {
    for (const x of [2.32, 5.78]) {
      zet(ijzer, s * x, 3.15, -7.24, 0.125, 6.3, 0.36);
      zet(warm, s * x, 3.11, -7.051, 0.019, 6.15, 0.016);
    }
    // De kraagarmen zitten tegen de bovendorpel, vóór het glas.
    zet(ijzer, s * 1.55, 2.788, -4.825, 0.037, 0.087, 2.31);
    zet(ijzer, s * 1.55, 2.842, -5.956, 0.106, 0.188, 0.052);
    buis(chroom, s * 1.55, 2.9, -5.926, 0.029, 0.021, half);
    for (const z of [-4.85, -3.75])
      buis(chroom, s * 1.55, 2.766, z, 0.04, 0.121);
    for (const [y, m, b, h] of [
      [2.73, poeder, 0.072, 0.089],
      [2.683, warm, 0.043, 0.014],
      [2.757, messing, 0.078, 0.01],
    ]) {
      zet(m, 0, y, -4.3 + s * 0.557, 3.56, h, b);
      zet(m, s * 1.743, y, -4.3, b, h, 1.071);
    }
  }
  for (const s of [-1, 1]) {
    zet(
      beton,
      s * (4.12 + uitbouw / 2),
      2.11,
      -6.76,
      4.04 + uitbouw,
      4.22,
      0.26,
    );
    for (let i = 0; i < 42 + Math.round(uitbouw / 0.097); i++)
      zet(
        i % 3 ? zwart : ijzer,
        s * (2.14 + i * 0.097),
        2.1,
        -6.57,
        0.052,
        4.2,
        0.106,
      );
    for (let x = eersteAs - stap / 2; x < 6.16 + uitbouw; x += stap) {
      zet(ijzer, s * x, 2.1, -6.46, 0.071, 4.22, 0.16);
      zet(warm, s * x, 2.1, -6.37, 0.012, 4.17, 0.019);
    }
    const midden = s * (4.11 + uitbouw / 2);
    zet(poeder, midden, 4.25, -6.52, 4.08 + uitbouw, 0.1, 0.61);
    zet(messing, midden, 4.19, -6.24, 4.02 + uitbouw, 0.018, 0.019);

    // Lucht en voeding lopen via dezelfde as van voet tot dakligger.
    zet(poeder, midden, 4.24, -5.43, 4.12 + uitbouw, 0.18, 2.38);
    zet(ijzer, midden, 4.295, -4.238, 4.1 + uitbouw, 0.035, 0.038);
    zet(messing, midden, 4.194, -4.234, 4.1 + uitbouw, 0.012, 0.02);
    zet(ijzer, midden, 9.2, -5.3, 4.2 + uitbouw, 0.25, 0.54);
    for (const x of [2.28, 5.94 + uitbouw]) {
      zet(ijzer, x * s, 9.2, -5.46, 0.21, 0.23, 1.58);
      zet(ijzer, x * s, 4.63, -6.49, 0.136, 0.74, 0.15);
      zet(ijzer, x * s, 4.64, -5.54, 0.075, 0.088, 2.074, 0.34);
    }
  }
  for (const { x, z } of vakken) {
    buis(poeder, x, 4.39, z, 1.03, 0.12);
    buis(ijzer, x, 9.014, z, 0.97, 0.135);
    for (const y of [4.51, 5.71, 7.26, 8.84]) {
      buis(ijzer, x, y, z, 0.82, 0.089);
      buis(chroom, x, y - 0.054, z, 0.776, 0.019);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.182;
      const dx = Math.cos(a),
        dz = Math.sin(a);
      buis(ijzer, x + dx * 0.378, 6.69, z + dz * 0.378, 0.049, 4.52);
      buis(chroom, x + dx * 0.407, 6.69, z + dz * 0.407, 0.012, 4.52);
      // Vier steunveren langs de buitenkant van de hals.
      if (i % 2 === 0) {
        buis(poeder, x + dx * 0.68, 3.396, z + dz * 0.68, 0.042, 1.49);
        for (const y of [2.704, 3.916])
          buis(chroom, x + dx * 0.68, y, z + dz * 0.68, 0.06, 0.122);
      }
    }
  }
  // Laaddeur en wandkasten tegenover de studio.
  for (let j = 0; j < 29; j++)
    zet(ijzer, 0, 0.104 + j * 0.22, 14.31, 7.66, 0.214, 0.16);
  zet(poeder, 0, 6.55, 14.17, 8.4, 0.47, 0.57);
  for (const s of [-1, 1]) {
    zet(poeder, s * 3.94, 3.3, 14.2, 0.24, 6.6, 0.38);
    zet(warm, s * 3.82, 3.18, 14.03, 0.026, 6.3, 0.024);
    for (let j = 0; j < 4 + Math.floor(uitbouw / 1.72); j++) {
      const x = s * (4.97 + j * 1.72);
      zet(zwart, x, 1.62, 13.98, 1.73, 3.24, 0.88);
      zet(hout, x, 1.64, 13.516, 1.704, 2.95, 0.065);
      zet(messing, x + 0.65, 1.53, 13.47, 0.038, 1.65, 0.084);
      zet(amber, x, 0.142, 13.506, 1.702, 0.016, 0.027);
    }
    for (let j = 0; j < 15; j++) {
      const z = 5.81 + j * 0.53;
      zet(
        j % 4 === 0 ? messing : poeder,
        s * (11.21 + uitbouw),
        2.04,
        z,
        0.36,
        4.07,
        0.445,
      );
      if (j % 4 === 0)
        zet(amber, s * (11.025 + uitbouw), 2.04, z, 0.04, 3.65, 0.028);
    }
  }
  // Een snede langs het dak verlicht delen van het beton. Onder de
  // entresol en in de hoeken valt de indirecte verlichting snel weg.
  for (const mat of [beton, pilaar, hout, ijzer, poeder, zwart]) {
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec3 vHal;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\n vHal=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;",
        );
      shader.fragmentShader =
        "varying vec3 vHal;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          vec3 q=vHal;
          float zij=abs(q.x)-${uitbouw.toFixed(2)};
          float wand=1.-.7*smoothstep(8.,11.5,zij);
          float lichtstrook=pow(abs(cos((q.x+(10.6-q.y)*.45)*.775)),10.);
          float liggers=smoothstep(.04,.31,abs(sin((q.z-.12*q.y)*1.31)));
          float lucht=smoothstep(1.7,7.4,q.y)*.69+.31;
          float indirect=smoothstep(.0,.71,q.y)*.85+.15;
          float licht=.41*wand+.55*lucht*lichtstrook*liggers;
          vec3 rand=vec3(.113,.047,.013)*exp(-abs(q.y-4.)*2.85)*smoothstep(5.4,6.2,zij);
          vec3 voet=vec3(.12,.06,.02)*exp(-18.*q.y);
          outgoingLight=outgoingLight*indirect*licht+rand+voet;
          #include <opaque_fragment>`,
        );
    };
  }
  afronden();
  const stof = atmosfeer(groep);
  const spiegel = gietvloer(ruimte, groep, renderer, vlak);
  gewijzigd();
  return {
    gewijzigd,
    teken(camera, tijd) {
      stof(tijd);
      spiegel(camera, tijd);
    },
  };
}
