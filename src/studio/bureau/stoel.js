import * as T from "three";

const zwart = 0x171719;
const leer = 0x211e1d;
const zilver = 0xb7b2ac;
const plat = [-Math.PI / 2, 0, 0];

function onderstel(v, m) {
  const { staaf, vlak, blok, plaats, draaiwerk } = v;
  const { lak, messing, staal, rubber, contact } = m;
  vlak(contact, 0xffffff, [0, 0.004, 0], 1.22, 1.14, plat);
  draaiwerk(
    lak,
    0x272726,
    [0, 0, 0],
    [
      [0, 0.047],
      [0.034, 0.047],
      [0.041, 0.079],
      [0.042, 0.125],
      [0.034, 0.165],
      [0.033, 0.261],
      [0, 0.262],
    ],
    null,
    24,
  );
  staaf(staal, zilver, [0, 0.247, 0], [0, 0.365, 0], 0.022, 20);
  staaf(messing, 0x846242, [0, 0.247, 0], [0, 0.256, 0], 0.035, 20);
  for (let i = 0; i < 5; i++) {
    plaats([0, 0, 0], [0, (i * Math.PI * 2) / 5, 0], () => {
      // Taps toelopende gegoten stervoet, dubbele wielen met naafdop.
      staaf(staal, 0x6f6c67, [0.019, 0.13, 0], [0.315, 0.087, 0], 0.028, 6, 0.016);
      staaf(lak, 0x302e2e, [0.309, 0.065, 0], [0.309, 0.099, 0], 0.018, 12);
      staaf(staal, zilver, [0.31, 0.063, 0], [0.332, 0.035, 0], 0.013, 8);
      vlak(contact, 0xffffff, [0.332, 0.005, 0], 0.163, 0.145, plat);
      for (const s of [-1, 1]) {
        staaf(rubber, zwart, [0.331, 0.034, s * 0.003], [0.331, 0.034, s * 0.021], 0.034, 16);
        staaf(lak, 0x414044, [0.331, 0.034, s * 0.021], [0.331, 0.034, s * 0.023], 0.025, 12);
        staaf(staal, zilver, [0.331, 0.034, s * 0.023], [0.331, 0.034, s * 0.024], 0.01, 12);
      }
    });
  }
  blok(lak, 0x252326, 0, 0.359, 0.018, 0.185, 0.07, 0.274, 0.021);
  staaf(staal, zilver, [0.07, 0.364, 0.02], [0.224, 0.348, 0.016], 0.006);
  blok(lak, zwart, 0.235, 0.343, 0.01, 0.067, 0.017, 0.041, 0.008, [0, 0.19, -0.12]);
  for (const z of [-0.137, 0.144]) {
    blok(lak, 0x232123, 0, 0.394, z, 0.51, 0.027, 0.04, 0.012);
  }
}

// De hele rug wordt uit hetzelfde gebogen profiel opgebouwd, inclusief
// de naden, zodat die ook van de zijkant de ronding blijven volgen.
function zitting(v, m) {
  const { staaf, blok, snoer, deel, ellips } = v;
  const { mat, staal, lak } = m;
  blok(mat, zwart, 0, 0.43, -0.022, 0.523, 0.056, 0.446, 0.027, undefined, 2);
  blok(mat, leer, 0, 0.477, -0.025, 0.51, 0.084, 0.485, 0.041, [0.052, 0, 0], 3);
  blok(mat, 0x312c29, 0, 0.446, -0.027, 0.509, 0.007, 0.449, 0.003);
  const steun = (y) => 0.211 + (y - 0.5) * 0.167 + 0.018 * Math.sin((y - 0.67) * 12);
  const boog = (x, y) => steun(y) - x * x * 0.78;
  const ys = [0.43, 0.488, 0.548, 0.62, 0.7, 0.785, 0.893, 0.997, 1.075];
  function kussen(b, h, d, y, offset, rond, tint) {
    // Verdeel ook de brede vlakken van de vulling in banen. De huid volgt
    // de dubbele kromming en behoudt een gladde overgang naar de naden.
    const vorm = new T.BoxGeometry(2, 2, 2, 16, h > 0.5 ? 16 : 10, 6);
    const { position, normal } = vorm.attributes;
    const punt = new T.Vector3(),
      n = new T.Vector3(),
      kern = new T.Vector3();
    const maat = new T.Vector3(b / 2 - rond, h / 2 - rond, d / 2 - rond);
    for (let i = 0; i < position.count; i++) {
      punt.fromBufferAttribute(position, i);
      kern.copy(punt).clampScalar(-0.66, 0.66);
      n.copy(punt).sub(kern).normalize();
      punt
        .copy(kern)
        .multiplyScalar(1 / 0.66)
        .multiply(maat)
        .addScaledVector(n, rond);
      punt.y += y;
      punt.z += boog(punt.x, punt.y) + offset;
      n.x += 1.56 * punt.x * n.z;
      n.y -= (0.167 + 0.216 * Math.cos((punt.y - 0.67) * 12)) * n.z;
      n.normalize();
      position.setXYZ(i, punt.x, punt.y, punt.z);
      normal.setXYZ(i, n.x, n.y, n.z);
    }
    deel(vorm, mat, tint);
  }
  kussen(0.507, 0.629, 0.054, 0.76, 0.024, 0.026, zwart);
  for (let i = 0; i < 3; i++) {
    const y = 0.603 + 0.184 * i;
    kussen(0.503, 0.181, 0.078, y, -0.022, 0.036, leer);
    for (const s of [-1, 1]) {
      const xs = [-0.226, -0.168, -0.087, 0, 0.087, 0.168, 0.226];
      const hoogte = y + s * 0.071;
      snoer(
        mat,
        0x39322f,
        xs.map((x) => [x, hoogte, boog(x, hoogte) - 0.054]),
        0.0015,
        10,
        5,
      );
    }
  }

  for (const s of [-1, 1]) {
    const x = 0.26 * s;
    snoer(
      staal,
      0x928e87,
      [
        [x, 0.465, -0.24],
        [x, 0.425, -0.201],
        [x, 0.42, -0.084],
        [x, 0.414, 0.086],
        ...ys.map((y) => [x, y, boog(x, y) + 0.024]),
      ],
      0.0138,
      26,
      10,
    );
    ellips(staal, 0x928e87, [x, 1.075, boog(x, 1.075) + 0.024], [0.0138, 0.0138, 0.0138]);
    ellips(staal, 0x928e87, [x, 0.465, -0.24], [0.0138, 0.0138, 0.0138]);
    for (const y of [0.45, 0.709, 1.03]) {
      const z = boog(x, y) + 0.024;
      staaf(staal, zilver, [s * 0.243, y, z], [s * 0.276, y, z], 0.011, 12);
      staaf(lak, zwart, [s * 0.276, y, z], [s * 0.278, y, z], 0.005, 8);
    }
    const a = s * 0.292;
    snoer(
      staal,
      zilver,
      [
        [s * 0.258, 0.422, -0.142],
        [a, 0.453, -0.159],
        [a, 0.573, -0.18],
        [a, 0.654, -0.16],
        [a, 0.67, 0.006],
        [a, 0.674, 0.129],
        [s * 0.257, 0.706, boog(x, 0.706) + 0.024],
      ],
      0.0125,
      24,
      9,
    );
    blok(mat, leer, a, 0.681, -0.019, 0.05, 0.034, 0.32, 0.017, [-0.039, 0, 0], 2);
  }
  for (const y of [0.527, 0.957]) {
    const z = boog(0.25, y) + 0.021;
    snoer(
      staal,
      0x898581,
      [
        [-0.255, y, z],
        [-0.222, y, z + 0.069],
        [0, y, z + 0.11],
        [0.222, y, z + 0.069],
        [0.255, y, z],
      ],
      0.011,
      20,
      10,
    );
  }
}

export function stoel(v, m) {
  v.plaats([1.7, 0, 1.08], [0, 0.58, 0], () => {
    onderstel(v, m);
    zitting(v, m);
  });
}
