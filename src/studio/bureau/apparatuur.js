import * as T from "three";
import { kaart } from "./vormen.js";

const plat = [-Math.PI / 2, 0, 0],
  voor = [Math.PI / 2, 0, 0];

// Dezelfde vier projectbeelden als op de eerdere studioplaat. De monitor
// blijft licht geven, het glas erboven vangt de glans uit de hal.
function beeld(bron, tijd, sterkte) {
  const materiaal = new T.MeshStandardMaterial({
    name: "Paneel " + bron.name,
    emissive: 0xffffff,
    emissiveIntensity: sterkte,
    emissiveMap: bron,
    color: 0x07080b,
    roughness: 0.3,
    metalness: 0.22,
    vertexColors: true,
  });
  materiaal.onBeforeCompile = (shader) => {
    shader.uniforms.uFase = tijd;
    shader.fragmentShader =
      "uniform float uFase;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
        #include <emissivemap_fragment>
        float lijn=exp(-24.*abs(1.-vEmissiveMapUv.y-fract(uFase*.13)));
        totalEmissiveRadiance*=.98+lijn*.08;
      `,
      );
  };
  return materiaal;
}

function schermen(v, m, afbeeldingen, tijd) {
  const { blok, vlak, plaats, snoer, staaf } = v;
  const { zilver, lak, rubber, contact, staal } = m;
  const lichteRand = 0xc2bdb6;
  function paneel(b, h, naam, sterkte) {
    blok(zilver, lichteRand, 0, 0, -0.015, b + 0.025, h + 0.025, 0.031, 0.009, undefined, 2);
    blok(lak, 0x151719, 0, 0, 0.001, b + 0.022, h + 0.022, 0.005, 0.002);
    vlak(beeld(afbeeldingen[naam], tijd, sterkte), 0xffffff, [0, 0, 0.0036], b, h);
    // Warmte-uitlaat, camera en montageplaat aan de achterzijde.
    blok(rubber, 0x181a1d, 0, (h + 0.025) / 2, -0.015, b * 0.81, 0.0006, 0.009);
    staaf(staal, 0x555963, [0, h / 2 + 0.006, 0.003], [0, h / 2 + 0.006, 0.0044], 0.0023);
    blok(lak, 0x333333, 0, 0, -0.032, 0.105, 0.105, 0.009, 0.004);
    staaf(zilver, 0xaeaca9, [0, 0, -0.036], [0, 0, -0.071], 0.041, 18);
    blok(zilver, lichteRand, 0, 0, -0.091, 0.089, 0.056, 0.046, 0.006);
    for (const x of [-0.045, 0.045])
      for (const y of [-0.045, 0.045]) {
        staaf(rubber, 0x151516, [x, y, -0.035], [x, y, -0.037], 0.003, 6);
      }
  }
  function voet(hoogte, breedte) {
    vlak(contact, 0xffffff, [0, 0.0007, 0.025], breedte * 1.6, 0.37, plat);
    blok(zilver, lichteRand, 0, 0.006, 0.035, breedte, 0.011, 0.197, 0.005);
    blok(zilver, lichteRand, 0, hoogte / 2 + 0.011, -0.049, breedte * 0.74, hoogte, 0.028, 0.009);
    blok(staal, 0x727274, 0, hoogte * 0.5, -0.064, 0.024, hoogte * 0.91, 0.003, 0.001);
    for (const y of [0.12, hoogte * 0.74]) {
      blok(lak, 0x282728, 0, y, -0.076, 0.045, 0.009, 0.03, 0.004);
    }
  }

  function stekker(x, y) {
    blok(rubber, 0x0b0c0d, x, y, 0.033, 0.025, 0.014, 0.012, 0.002);
    blok(lak, 0x242528, x, y, 0.017, 0.016, 0.011, 0.029, 0.003);
    staaf(rubber, 0x202021, [x, y, 0.01], [x, y, -0.008], 0.0055, 8);
  }

  plaats([0, 0, -0.205], [0, 0, 0], () => {
    voet(0.676, 0.221);
    plaats([0, 0.31, 0.069], [0, 0, 0], () => paneel(1.026, 0.354, "site", 0.84));
    plaats([0, 0.696, 0.069], [0, 0, 0], () => paneel(1.026, 0.354, "code", 0.8));
    for (const [x, y, i] of [
      [-0.115, 0.589, 1],
      [0.115, 0.222, -1],
    ]) {
      stekker(x, y);
      const spoor = i * 0.006;
      snoer(
        rubber,
        0x101010,
        [
          [x, y, 0.005],
          [x, y - 0.006, -0.028],
          [x * 0.87, y - 0.041, -0.078],
          [spoor, y - 0.086, -0.078],
          [spoor, 0.116, -0.078],
          [spoor, 0.051, -0.079],
          [spoor * 2, 0.021, -0.131],
          [spoor * 2, 0, -0.155],
        ],
        0.004,
        22,
      );
    }
  });

  for (const kant of [-1, 1]) {
    plaats([kant * 0.72, 0, -0.07], [0, -kant * 0.47, 0], () => {
      voet(0.461, 0.178);
      plaats([0, 0.481, 0.069], [0, 0, 0], () =>
        paneel(0.321, 0.679, kant === -1 ? "worktailored" : "puntify", kant === -1 ? 0.87 : 0.67),
      );
      const x = 0.095 * kant;
      stekker(x, 0.414);
      snoer(
        rubber,
        0x161618,
        [
          [x, 0.414, 0.005],
          [x, 0.414, -0.024],
          [x * 0.883, 0.391, -0.066],
          [0, 0.34, -0.079],
          [0, 0.12, -0.079],
          [0, 0.045, -0.092],
          [0, 0.008, -0.154],
          [-kant * 0.193, 0.007, -0.211],
          [-kant * 0.228, 0, -0.211],
        ],
        0.0045,
        24,
      );
    });
  }
}

function rooster() {
  const perforatie = kaart(640, 256, (c) => {
    c.fillStyle = "#8c8d90";
    c.fillRect(0, 0, 640, 256);
    c.fillStyle = "#101114";
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 68; j++) {
        c.beginPath();
        c.arc(j * 10 + (i % 2) * 5, i * 8, 3.8, 0, Math.PI * 2);
        c.fill();
      }
  });
  return new T.MeshStandardMaterial({
    name: "Perforatie",
    map: perforatie,
    roughness: 0.5,
    metalness: 0.4,
    vertexColors: true,
  });
}

function computers(v, m) {
  const { blok, plaats, vlak, snoer, staaf, deel } = v;
  const { zilver, lak, rubber, staal, contact, lamp } = m;
  const gaatjes = rooster();
  const zwart = 0x141519;
  // De inkeping en het steelblad vormen samen de inleg op het bovenvlak.
  const logo = new T.Shape();
  logo.moveTo(0, 0.012);
  logo.bezierCurveTo(-0.015, 0.02, -0.02, 0.005, -0.013, -0.009);
  logo.bezierCurveTo(-0.006, -0.022, -0.005, -0.015, 0, -0.015);
  logo.bezierCurveTo(0.006, -0.015, 0.009, -0.022, 0.016, -0.006);
  logo.bezierCurveTo(0.011, -0.003, 0.009, 0.006, 0.015, 0.009);
  logo.bezierCurveTo(0.009, 0.016, 0.005, 0.014, 0, 0.012);
  const blad = new T.Shape();
  blad.moveTo(0.001, 0.014);
  blad.quadraticCurveTo(0.009, 0.015, 0.009, 0.024);
  blad.quadraticCurveTo(0.001, 0.022, 0.001, 0.014);
  function computer() {
    vlak(contact, 0xffffff, [0, 0.0007, 0], 0.348, 0.324, plat);
    staaf(rubber, zwart, [0, 0, 0], [0, 0.012, 0], 0.092, 28);
    // Een grote horizontale hoekradius, met een kleine velling aan de deksels.
    const voetafdruk = new T.Shape();
    const r = 0.034,
      b = 0.104,
      a = b - r;
    voetafdruk.moveTo(-a, b);
    voetafdruk.lineTo(a, b);
    voetafdruk.absarc(a, a, r, Math.PI / 2, 0, true);
    voetafdruk.lineTo(b, -a);
    voetafdruk.absarc(a, -a, r, 0, -Math.PI / 2, true);
    voetafdruk.lineTo(-a, -b);
    voetafdruk.absarc(-a, -a, r, -Math.PI / 2, -Math.PI, true);
    voetafdruk.lineTo(-b, a);
    voetafdruk.absarc(-a, a, r, Math.PI, Math.PI / 2, true);
    const huis = new T.ExtrudeGeometry(voetafdruk, {
      depth: 0.083,
      bevelSegments: 2,
      bevelSize: 0.0014,
      bevelThickness: 0.0015,
      curveSegments: 5,
    });
    // Doorlopende reflecties op de ronding, met een scherpe overgang bij de kap.
    const { position, normal } = huis.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i);
      const dx = x - T.MathUtils.clamp(x, -a, a),
        dy = y - T.MathUtils.clamp(y, -a, a);
      const lengte = Math.hypot(dx, dy);
      if (!lengte) continue;
      const factor = Math.hypot(normal.getX(i), normal.getY(i)) / lengte;
      normal.setX(i, dx * factor);
      normal.setY(i, dy * factor);
    }
    deel(huis, zilver, 0xcac8c4, [0, 0.011, 0], plat);
    for (const p of [logo, blad]) deel(new T.ShapeGeometry(p, 7), lak, 0x101113, [0, 0.0957, 0], plat);

    for (const x of [-0.055, -0.032]) {
      blok(staal, 0x4f5357, x, 0.032, 0.1054, 0.015, 0.0065, 0.0009, 0.00045);
      blok(rubber, 0x0c0b0b, x, 0.032, 0.1059, 0.0135, 0.005, 0.0004, 0.0002);
    }
    blok(rubber, 0x080808, 0.007, 0.032, 0.1055, 0.037, 0.0031, 0.0005);
    staaf(lamp, 0xfffcf6, [0.056, 0.032, 0.1053], [0.056, 0.032, 0.106], 0.0015);
    vlak(gaatjes, 0xffffff, [0, 0.065, -0.1055], 0.149, 0.048, [0, Math.PI, 0]);
    for (let i = -2; i <= 2; i++) blok(rubber, 0x1c1c1c, i * 0.026, 0.023, -0.1055, 0.015, 0.009, 0.0012);
    staaf(staal, 0x6d7077, [0.062, 0.026, -0.105], [0.062, 0.026, -0.106], 0.005);
  }
  for (const s of [-1, 1]) {
    plaats([s * 1.064, 0, 0.017], [0, 0, 0], () => {
      computer();
      plaats([0, 0.0955, 0], [0, 0, 0], computer);
      for (const i of [0, 1]) {
        const x = i * 0.026 * s,
          y = 0.023 + i * 0.0955;
        blok(rubber, 0x151617, x, y, -0.114, 0.013, 0.008, 0.02, 0.002);
        snoer(
          rubber,
          0x0f1011,
          [
            [x, y, -0.116],
            [x, y, -0.146],
            [x, 0.02 + i * 0.026, -0.197],
            [-s * 0.09, 0.009 + i * 0.014, -0.247],
            [-s * 0.23, 0.008 + i * 0.01, -0.32],
            [-s * 0.27, 0.008 + i * 0.01, -0.362],
            [-s * 0.285, 0, -0.378],
          ],
          0.004,
          22,
        );
      }
    });
  }
}

function speakers(v, m) {
  const { plaats, blok, draaiwerk, staaf, vlak, snoer } = v;
  const { lak, rubber, contact, zilver, staal, lamp } = m;
  for (const s of [-1, 1]) {
    plaats([s * 0.584, 0, 0.117], [0, -s * 0.13, 0], () => {
      vlak(contact, 0xffffff, [0, 0.0005, 0.007], 0.244, 0.284, plat);
      blok(rubber, 0x101113, 0, 0.009, 0, 0.133, 0.018, 0.137, 0.005);
      blok(lak, 0x232327, 0, 0.132, 0, 0.139, 0.23, 0.148, 0.01, undefined, 2);
      blok(rubber, 0x242427, 0, 0.132, 0.075, 0.132, 0.222, 0.006, 0.003);
      for (const [h, r] of [
        [0.101, 0.054],
        [0.192, 0.028],
      ]) {
        const p = [0, h, 0.077];
        draaiwerk(
          lak,
          0x0e0e10,
          p,
          [
            [r, 0.001],
            [r, 0.005],
            [r * 0.92, 0.012],
            [r * 0.72, 0.012],
            [0, 0.005],
          ],
          voor,
        );
        draaiwerk(
          rubber,
          0x111113,
          p,
          [
            [r * 0.92, 0.009],
            [r * 0.89, 0.013],
            [r * 0.845, 0.014],
            [r * 0.79, 0.013],
            [r * 0.764, 0.01],
          ],
          voor,
        );
        draaiwerk(
          zilver,
          0x545353,
          p,
          [
            [r * 0.773, 0.011],
            [r * 0.353, 0.008],
            [0, 0.009],
          ],
          voor,
        );
        draaiwerk(
          lak,
          0x1b1b1c,
          p,
          [
            [r * 0.36, 0.008],
            [r * 0.315, 0.013],
            [r * 0.2, 0.015],
            [0, 0.016],
          ],
          voor,
        );
      }
      for (const x of [-0.055, 0.055])
        for (const h of [0.035, 0.229]) {
          staaf(staal, 0x707070, [x, h, 0.078], [x, h, 0.079], 0.0031, 10);
          staaf(rubber, 0x0a0a0a, [x, h, 0.079], [x, h, 0.0795], 0.0018, 6);
        }
      staaf(lamp, 0xffb345, [0, 0.033, 0.077], [0, 0.033, 0.079], 0.0014, 8);
      blok(lak, 0x111113, -s * 0.042, 0.044, -0.079, 0.012, 0.013, 0.018, 0.002);
      snoer(rubber, 0x101113, [
        [-s * 0.042, 0.044, -0.079],
        [-s * 0.044, 0.03, -0.104],
        [-s * 0.046, 0.006, -0.193],
        [-s * 0.057, 0.007, -0.36],
        [-s * 0.078, 0.009, -0.454],
        [-s * 0.093, 0, -0.472],
      ]);
    });
  }
}

export function apparatuur(v, m, beelden, tijd) {
  v.plaats([0, 0.76, 0], [0, 0, 0], () => {
    schermen(v, m, beelden, tijd);
    computers(v, m);
    speakers(v, m);
  });
}
