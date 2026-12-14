import * as T from "three";

const plat = [-Math.PI / 2, 0, 0];
const donker = 0x141519;
const amber = 0xffba70;

export function meubel(v, m) {
  const { blok, deel, vlak, staaf, snoer, plaats, draaiwerk } = v;
  const { contact, lak, rubber, fineer, staal, messing, lamp } = m;

  // Nerf overal op gelijke schaal, met dwars gezaagde kopse kanten.
  function paneel(x, y, z, b, h, d, kleur) {
    const vorm = blok(fineer, kleur, x, y, z, b, h, d, 0.004);
    const { position, normal, uv } = vorm.attributes;
    for (let i = 0; i < position.count; i++) {
      const px = position.getX(i),
        py = position.getY(i),
        pz = position.getZ(i);
      const u = Math.abs(normal.getX(i)) > 0.57 ? pz : px;
      const t = Math.abs(normal.getY(i)) > 0.57 ? pz : py;
      uv.setXY(i, 0.5 + u * 0.44 + 0.66 * y, 0.5 + t * 0.87 + 0.3 * z);
    }
  }

  // Los, gefreesd blad met ingelaten kabelgoot aan de achterkant.
  paneel(0, 0.739, 0, 4.2, 0.042, 1.15, 0x664531);
  blok(lak, donker, 0, 0.711, 0, 4.19, 0.014, 1.136, 0.003);
  blok(lak, 0x28282a, 0, 0.76, -0.397, 2.1, 0.005, 0.083, 0.002);
  blok(rubber, 0x0b0b0c, 0, 0.762, -0.358, 1.92, 0.002, 0.013);
  blok(lak, 0x0f1011, 0, 0.58, -0.36, 2.62, 0.072, 0.273, 0.014);
  for (const z of [-0.54, 0.534]) {
    blok(messing, 0x674832, 0, 0.696, z, 4.074, 0.015, 0.044, 0.003);
    blok(lamp, amber, 0, 0.698, z + Math.sign(z) * 0.023, 4.027, 0.011, 0.004);
  }

  // Gesloten wang aan beide uiteinden, doorlopende achterplaat en schoprand.
  vlak(contact, 0xffffff, [0, 0.004, 0.015], 6.35, 1.85, plat);
  paneel(0, 0.393, -0.478, 2.56, 0.6, 0.067, 0x714b32);
  blok(lak, 0x292a2b, 0, 0.101, -0.48, 2.53, 0.022, 0.072, 0.006);
  blok(lak, 0x111113, 0, 0.668, 0.433, 2.51, 0.06, 0.12, 0.004);

  for (const s of [-1, 1]) {
    const x = 1.617 * s;
    vlak(contact, 0xffffff, [x, 0.005, 0], 1.818, 2.2, plat);
    blok(lak, 0x101112, x, 0.034, 0.023, 0.738, 0.068, 0.893, 0.003);
    blok(lak, 0x151619, x, 0.375, -0.024, 0.842, 0.637, 1.044, 0.004);
    paneel(2.045 * s, 0.375, -0.015, 0.026, 0.64, 1.091, 0x734e38);
    paneel(1.191 * s, 0.375, -0.017, 0.026, 0.64, 1.084, 0x734e38);
    paneel(x, 0.375, -0.547, 0.829, 0.637, 0.018, 0x805a41);
    for (let i = 0; i < 3; i++) {
      const y = 0.065 + 0.21 * i;
      paneel(x, y + 0.098, 0.519, 0.827, 0.194, 0.044, 0x77543e);
      blok(messing, 0x604733, x, y + 0.193, 0.526, 0.8, 0.006, 0.02, 0.002);
      blok(staal, 0x403633, x, y + 0.196, 0.502, 0.782, 0.004, 0.016);
    }
    blok(messing, 0x705238, x, 0.067, 0.519, 0.826, 0.009, 0.04, 0.003);
    for (let i = 0; i < 10; i++) {
      blok(lak, 0x131417, x, 0.463 + i * 0.014, -0.557, 0.48, 0.005, 0.006);
    }
    // Tafellampen in warm geborsteld messing, verzonken lichtschijf.
    plaats([1.298 * s, 0.76, -0.263], [0, 0, 0], () => {
      vlak(contact, 0xffffff, [s * 0.088, 0.0007, 0], 0.356, 0.329, plat);
      const brons = 0xb48451;
      const p = [s * 0.088, 0, 0];
      draaiwerk(messing, 0x605045, p, [
        [0.087, 0],
        [0.093, 0.006],
        [0.093, 0.043],
        [0.085, 0.048],
        [0, 0.048],
      ]);
      staaf(messing, brons, [p[0], 0.048, 0], [p[0], 0.423, 0], 0.0065, 14);
      staaf(messing, brons, [p[0], 0.046, 0], [p[0], 0.064, 0], 0.011, 18);
      staaf(messing, brons, [0, 0.411, 0], [0, 0.437, 0], 0.028, 20);
      staaf(messing, brons, [0, 0.497, 0], [0, 0.509, 0], 0.011, 24);
      staaf(messing, brons, [0, 0.412, 0], [p[0], 0.412, 0], 0.0065, 12);
      draaiwerk(
        lak,
        0x362b26,
        [0, 0, 0],
        [
          [0, 0.42],
          [0.163, 0.42],
          [0.178, 0.424],
          [0.179, 0.455],
          [0.171, 0.47],
          [0.136, 0.482],
          [0.085, 0.49],
          [0.038, 0.496],
          [0, 0.496],
        ],
        undefined,
        44,
      );
      staaf(messing, brons, [0, 0.418, 0], [0, 0.427, 0], 0.18, 44);
      staaf(lamp, 0xffd291, [0, 0.408, 0], [0, 0.419, 0], 0.173, 44);
      snoer(rubber, 0x171719, [
        [p[0], 0.016, -0.086],
        [p[0], 0.009, -0.15],
        [0, 0.009, -0.194],
        [-s * 0.16, 0.01, -0.18],
        [-s * 0.34, 0.006, -0.127],
        [-s * 0.36, 0, -0.101],
      ]);
    });
  }

  // Pootjes van de kabelgoot en een matzwarte ventilatiestrook.
  for (let i = -1; i <= 1; i++) blok(lak, donker, i * 0.93, 0.639, -0.29, 0.033, 0.146, 0.11, 0.004);
  for (const s of [-1, 1]) {
    const x = 2.06 * s;
    deel(new T.PlaneGeometry(0.037, 0.567), lak, 0x111215, [x, 0.395, 0.414], [0, (s * Math.PI) / 2, 0]);
  }
}
