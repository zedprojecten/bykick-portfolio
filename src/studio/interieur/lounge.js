import * as T from "three";
import { Setbouw, doek, halfPi, zijden } from "./bouw.js";
import { espresso, zitgroep } from "./meubilair.js";

const staal = 0x282728,
  piano = 0x141418,
  metaal = 0xbcb8b4,
  koper = 0xaf8663;
const noten = 0xbc9a7f,
  donker = 0x685044;
const amber = new T.Color(3.75, 1.51, 0.48);

// Enkel de pixels van het OLED-scherm. De rest van de set is volledig ruimtelijk.
function verduistering() {
  return doek(960, 540, (c, w, h) => {
    const data = c.createImageData(w, h);
    let zaad = 42006;
    for (let i = 0; i < w * h; i++) {
      zaad = (Math.imul(1664525, zaad) + 1013904223) >>> 0;
      const x = ((i % w) - w * 0.5) / h,
        y = (Math.floor(i / w) - h * 0.5) / h;
      const r = Math.sqrt(x * x + y * y),
        d = r - 0.296;
      const hoek = Math.atan2(y, x);
      const n = (zaad >>> 16) / 65536;
      const stof = (n > 0.9989 ? 63 : 0) + (n > 0.9998 ? 127 : 0);
      const breed =
        0.997 + 0.081 * Math.sin(hoek * 16) + 0.025 * Math.cos(hoek * 67) + 0.044 * Math.cos(hoek * 37);
      const v = 0.57 + 0.18 * Math.cos(hoek + 1.5) + 0.25 * Math.cos(hoek + 2.25);
      const corona = Math.exp((-Math.abs(d) * 8) / breed) * Math.pow(breed, 2.4);
      const rand = Math.exp(-Math.abs(d) * 230) + 0.47 * Math.exp((-Math.abs(d) * 67) / breed);
      const gloed = Math.exp(-14 * Math.sqrt((x + 0.219) ** 2 + (y + 0.196) ** 2));
      const schijf = d < 0 ? 0.08 * Math.exp(d * 4) : 1;
      const wit = 211 * rand * v + 331 * gloed + stof * schijf;
      const rood = 156 * corona * v * schijf;
      const s = 6 + 3 * n;
      data.data[i * 4] = s + rood + wit;
      data.data[i * 4 + 1] = s + rood * 0.65 + wit * 0.88;
      data.data[i * 4 + 2] = s * 1.52 + rood * 0.42 + wit * 0.66;
      data.data[i * 4 + 3] = 255;
    }
    c.putImageData(data, 0, 0);
    const streep = c.createLinearGradient(0, 0, w, h);
    streep.addColorStop(0, "#98866e27");
    streep.addColorStop(0.45, "#564d4d08");
    streep.addColorStop(1, "#98866e0c");
    c.fillStyle = streep;
    c.fillRect(0, 0, w, h);
  });
}

function geluid(b) {
  b.blok([0, 0.631, 0.214], [1.441, 0.086, 0.146], staal, 0.034);
  b.blok([0, 0.627, 0.251], [1.442, 0.081, 0.082], piano, 0.029, "stof");
  b.blok([0.605, 0.631, 0.292], [0.013, 0.002, 0.001], amber, 0, "licht");
  for (const s of zijden) {
    b.lokaal([s * 1.66, 0, 0.556], [0, -s * 0.098, 0], () => {
      b.blok([0, 0.028, 0], [0.325, 0.056, 0.373], piano, 0.015);
      b.blok([0, 0.528, 0], [0.256, 0.929, 0.314], piano, 0.022);
      b.blok([0, 0.531, 0.149], [0.249, 0.916, 0.028], 0x29272a, 0.012, "mat");
      for (const [y, r] of [
        [0.243, 0.092],
        [0.489, 0.092],
        [0.699, 0.068],
        [0.879, 0.036],
      ]) {
        b.draaiwerk(
          [0, y, 0.169],
          [
            [0, -0.013],
            [r * 0.89, -0.013],
            [r, -0.002],
            [r, 0.005],
            [r * 0.97, 0.008],
            [r * 0.83, 0.009],
            [r * 0.76, 0.003],
            [r * 0.3, -0.001],
            [r * 0.24, 0.004],
            [0, 0.008],
          ],
          0x131314,
          "staal",
          [halfPi],
          26,
        );
        b.voeg(new T.TorusGeometry(r * 0.921, 0.0027, 5, 24), [0, y, 0.178], y > 0.7 ? koper : 0x594e48);
      }
    });
  }
}

function mediamuur(b) {
  b.lokaal([-1.309, 0, -1.936], [], () => {
    b.blok([0, 1.317, 0], [4.524, 2.634, 0.112], donker, 0.012, "noten");
    for (const s of zijden) {
      b.blok([s * 1.428, 1.539, 0.062], [0.016, 1.971, 0.017], amber, 0, "licht");
      for (let j = 0; j < 15; j++) {
        const x = s * (1.48 + 0.052 * j);
        b.blok([x, 1.316, 0.071], [0.034, 2.631, 0.058], j % 4 === 0 ? 0xa38a71 : noten, 0.003, "noten");
      }
    }
    b.blok([0, 0.089, 0.253], [2.784, 0.178, 0.376], piano, 0.008, "mat");
    b.blok([0, 0.353, 0.289], [2.867, 0.461, 0.487], 0x393435, 0.017);
    b.blok([0, 0.114, 0.497], [2.81, 0.014, 0.014], amber, 0, "licht");
    b.blok([0, 0.356, 0.539], [2.845, 0.405, 0.03], 0x131417, 0.007, "mat");
    for (const s of zijden) {
      b.blok([s * 0.945, 0.351, 0.564], [0.937, 0.393, 0.027], noten, 0.005, "noten");
    }
    b.blok([0, 0.334, 0.566], [0.705, 0.16, 0.036], staal, 0.009);
    for (const x of [-0.261, 0.261]) b.staaf([x, 0.335, 0.586], [x, 0.335, 0.603], 0.048, metaal, "chroom", 22);
    b.blok([0, 0.337, 0.586], [0.323, 0.069, 0.004], piano);
    for (let j = 0; j < 19; j++)
      b.blok([-0.116 + 0.013 * j, 0.339, 0.589], [0.007, 0.002 + j * 0.0014, 0.003], amber, 0, "licht");
    geluid(b);
    b.blok([0, 1.554, 0.097], [2.448, 1.386, 0.088], 0x070709, 0.012);
    b.blok([0, 1.554, 0.14], [2.448, 1.382, 0.015], 0x8c8580, 0.005, "chroom");
    b.blok([0, 1.554, 0.149], [2.443, 1.377, 0.004], piano);
    b.materiaal.oled = new T.MeshBasicMaterial({ map: verduistering() });
    b.vlak([0, 1.555, 0.152], [2.425, 1.364], "oled");
  });
}

function barista(b) {
  b.lokaal([1.66, 0.917, -1.654], [], () => {
    b.contact([0, 0.001, 0], 0.866, 0.591);
    b.contact([0.319, 0.001, 0.156], 0.161, 0.163);
    for (const s of zijden) {
      b.blok([s * 0.217, 0.026, 0], [0.047, 0.048, 0.367], piano, 0.012);
      b.blok([s * 0.243, 0.193, -0.061], [0.056, 0.318, 0.316], staal, 0.021);
    }
    b.blok([0, 0.058, 0.043], [0.541, 0.058, 0.414], metaal, 0.016, "chroom");
    for (let j = 0; j < 19; j++)
      b.blok([0.021 * j - 0.189, 0.089, 0.136], [0.011, 0.005, 0.194], 0x5c5b5b, 0.002);
    b.blok([0, 0.212, -0.117], [0.473, 0.282, 0.187], 0x484644, 0.021);
    b.blok([0, 0.351, -0.004], [0.549, 0.189, 0.429], staal, 0.028);
    b.blok([0, 0.357, 0.215], [0.522, 0.158, 0.021], 0x908578, 0.009, "chroom");
    b.blok([0, 0.453, -0.004], [0.513, 0.021, 0.387], piano, 0.009);
    b.blok([0, 0.322, 0.216], [0.354, 0.096, 0.029], 0x1e1e22, 0.014);
    for (const s of zijden) {
      const x = s * 0.112;
      b.staaf([s * 0.22, 0.347, 0.217], [s * 0.22, 0.347, 0.258], 0.031, 0x211c1c);
      b.staaf([x, 0.22, 0.123], [x, 0.282, 0.123], 0.055, metaal, "chroom", 24);
      b.staaf([x, 0.217, 0.123], [x + s * 0.015, 0.202, 0.199], 0.011, metaal, "chroom");
      b.staaf([x + s * 0.015, 0.202, 0.199], [x + s * 0.031, 0.186, 0.281], 0.016, 0x392722);
      b.staaf([x, 0.312, 0.227], [x, 0.312, 0.237], 0.022, 0xe1d6c6, "mat", 24);
      b.staaf([x, 0.312, 0.238], [x + s * 0.011, 0.322, 0.238], 0.002, piano);
      espresso(b, x, 0.092, 0.127, false);
      espresso(b, x, 0.464, -0.116, false);
      espresso(b, x, 0.464, -0.018, false);
      espresso(b, x, 0.464, 0.08, false);
    }
    b.kabel(
      [
        [0.235, 0.296, 0.151],
        [0.232, 0.244, 0.203],
        [0.306, 0.193, 0.176],
        [0.317, 0.107, 0.166],
      ],
      0.008,
      metaal,
      "chroom",
    );
    for (let j = 0; j < 5; j++)
      b.blok(
        [-0.053 + j * 0.026, 0.306, 0.232],
        [0.018, 0.01, 0.004],
        j === 2 ? amber : metaal,
        0.002,
        j === 2 ? "licht" : "chroom",
      );
    b.draaiwerk(
      [0.319, 0, 0.156],
      [
        [0.041, 0],
        [0.047, 0.013],
        [0.037, 0.122],
        [0.035, 0.122],
        [0.033, 0.013],
        [0, 0.013],
      ],
      metaal,
      "chroom",
    );
    b.kabel(
      [
        [0.355, 0.105, 0.156],
        [0.379, 0.101, 0.156],
        [0.376, 0.043, 0.156],
        [0.359, 0.041, 0.156],
      ],
      0.005,
      metaal,
      "chroom",
    );
  });
}

function blad(b) {
  // Zet het blad om de spoelbak zodat de uitsparing ook van boven klopt.
  for (const [x, z, w, d] of [
    [-0.516, 0.352, 1.59, 0.628],
    [1.079, 0.352, 0.464, 0.628],
    [0.563, 0.1, 0.568, 0.124],
    [0.563, 0.602, 0.568, 0.128],
  ]) {
    b.blok([x, 0.896, z], [w, 0.042, d], 0x333131, 0, "mat");
  }
  for (const s of zijden) {
    for (const [x, z, w, d] of [
      [0.563 + s * 0.289, 0.35, 0.024, 0.404],
      [0.563, 0.35 + s * 0.191, 0.559, 0.023],
    ]) {
      b.blok([x, 0.919, z], [w, 0.006, d], 0x746e66, 0.003, "chroom");
      b.blok([x, 0.89, z], [w, 0.057, d], 0x3f3d3a, 0, "staal");
    }
  }
  b.blok([0.563, 0.873, 0.351], [0.566, 0.003, 0.368], piano, 0.001);
  b.staaf([0.563, 0.875, 0.351], [0.563, 0.878, 0.351], 0.038, 0x645e58, "chroom", 22);
}

function keuken(b) {
  b.lokaal([2.31, 0, -1.966], [], () => {
    b.blok([0, 1.305, 0.03], [2.643, 2.61, 0.059], 0xa87a5d, 0.006, "noten");
    for (const s of zijden) b.blok([s * 1.325, 1.317, 0.291], [0.051, 2.634, 0.581], donker, 0.006, "noten");
    b.blok([0, 0.081, 0.246], [2.546, 0.162, 0.477], piano, 0.006);
    b.blok([0, 0.496, 0.318], [2.622, 0.752, 0.515], piano, 0.007, "mat");
    blad(b);
    b.blok([0, 2.228, 0.222], [2.604, 0.753, 0.347], piano, 0.004);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.52;
      b.blok([x, 0.491, 0.587], [0.516, 0.743, 0.045], i === 1 ? 0x3c3936 : 0x322f2c, 0.005, "staal");
      b.blok([x, 2.239, 0.417], [0.515, 0.777, 0.042], noten, 0.004, "noten");
      b.blok([x, 0.853, 0.609], [0.459, 0.008, 0.015], 0x514b49);
    }
    b.blok([0, 1.847, 0.367], [2.578, 0.013, 0.024], amber, 0, "licht");
    b.materiaal.indirect = new T.MeshBasicMaterial({
      map: doek(16, 256, (c, w, h) => {
        const kleur = c.createLinearGradient(0, 0, 0, h);
        kleur.addColorStop(0, "#ffaf5d");
        kleur.addColorStop(0.14, "#d6863e");
        kleur.addColorStop(0.55, "#562707");
        kleur.addColorStop(1, "#000000");
        c.fillStyle = kleur;
        c.fillRect(0, 0, w, h);
      }),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity: 0.38,
    });
    b.vlak([0, 1.38, 0.064], [2.599, 0.933], "indirect");
    b.blok([0, 0.122, 0.499], [2.556, 0.009, 0.021], amber, 0, "licht");

    // Gezoet stenen werkblad met verzonken spoelbak en afgeronde uitloop.

    b.kabel(
      [
        [0.565, 0.918, 0.121],
        [0.565, 1.227, 0.121],
        [0.565, 1.294, 0.158],
        [0.565, 1.315, 0.224],
        [0.565, 1.281, 0.281],
        [0.565, 1.174, 0.288],
      ],
      0.016,
      metaal,
      "chroom",
      28,
    );
    b.staaf([0.565, 1.19, 0.288], [0.565, 1.151, 0.288], 0.021, staal);
    b.staaf([0.565, 0.917, 0.121], [0.565, 1.012, 0.121], 0.031, metaal, "chroom");
    b.staaf([0.631, 0.944, 0.121], [0.631, 1.061, 0.121], 0.008, metaal, "chroom");
    b.staaf([0.565, 0.946, 0.121], [0.631, 0.946, 0.121], 0.024, metaal, "chroom");
    for (let i = 0; i < 3; i++) {
      const x = -0.166 + i * 0.138,
        h = 0.191 - i * 0.032;
      b.contact([x, 0.918, 0.243], 0.226, 0.229);
      b.draaiwerk(
        [x, 0.917, 0.243],
        [
          [0.053, 0],
          [0.059, 0.006],
          [0.059, h],
          [0.054, h + 0.004],
          [0, h + 0.004],
        ],
        0x312c29,
        "mat",
      );
      b.staaf([x, 0.917 + h, 0.243], [x, 0.931 + h, 0.243], 0.059, koper);
    }
    for (const [x, z, r, h] of [
      [1.14, 0.214, 0.079, 0.364],
      [0.988, 0.321, 0.071, 0.192],
      [1.141, 0.387, 0.054, 0.142],
    ]) {
      b.contact([x, 0.918, z], r * 3.6, r * 3.64);
      b.draaiwerk(
        [x, 0.917, z],
        [
          [0.65 * r, 0],
          [0.85 * r, 0.008],
          [r, h * 0.335],
          [0.96 * r, h * 0.51],
          [0.48 * r, h * 0.794],
          [0.44 * r, h],
          [0.319 * r, h],
          [0.309 * r, h * 0.73],
          [0, h * 0.53],
        ],
        0x62544b,
        "mat",
      );
    }
  });
  barista(b);
}

function booglamp(b) {
  b.lokaal([-3.263, 0.015, 0.562], [], () => {
    b.contact([0, 0.002, 0], 0.426, 0.557);
    b.draaiwerk(
      [0, 0, 0],
      [
        [0, 0],
        [0.175, 0],
        [0.181, 0.009],
        [0.176, 0.068],
        [0.167, 0.077],
        [0, 0.077],
      ],
      0x262524,
      "staal",
      [],
      32,
    );
    b.staaf([0, 0.075, 0], [0, 0.939, 0], 0.021, staal);
    b.staaf([0, 0.852, 0], [0, 0.942, 0], 0.023, koper, "chroom");
    b.kabel(
      [
        [0, 0.93, 0],
        [0.028, 1.533, 0.016],
        [0.19, 1.948, 0.098],
        [0.539, 2.184, 0.263],
        [0.963, 2.227, 0.367],
        [1.241, 2.108, 0.399],
        [1.287, 1.945, 0.431],
      ],
      0.011,
      koper,
      "chroom",
      43,
    );
    b.lokaal([1.287, 1.945, 0.431], [0.098, 0.097, -0.128], () => {
      b.staaf([0, -0.071, 0], [0, 0.014, 0], 0.021, staal);
      b.draaiwerk(
        [0, 0, 0],
        [
          [0.192, -0.221],
          [0.19, -0.165],
          [0.174, -0.116],
          [0.139, -0.075],
          [0.086, -0.043],
          [0.034, -0.029],
          [0, -0.029],
        ],
        0x4d4642,
        "staal",
        [],
        40,
      );
      b.staaf([0, -0.223, 0], [0, -0.209, 0], 0.192, koper, "chroom", 40);
      b.draaiwerk(
        [0, 0, 0],
        [
          [0, -0.263],
          [0.077, -0.257],
          [0.142, -0.242],
          [0.181, -0.223],
        ],
        amber,
        "licht",
        [],
        36,
      );
    });
  });
}

export async function lounge() {
  const b = new Setbouw();
  const nerf = await new T.TextureLoader().loadAsync("/warehouse/loods/hout.webp");
  nerf.colorSpace = T.SRGBColorSpace;
  nerf.anisotropy = 4;
  nerf.wrapS = nerf.wrapT = T.RepeatWrapping;
  b.materiaal.noten = new T.MeshStandardMaterial({
    map: nerf,
    bumpMap: nerf,
    bumpScale: 0.0013,
    roughness: 0.48,
  });
  zitgroep(b);
  mediamuur(b);
  booglamp(b);
  keuken(b);
  return b.klaar("Lounge");
}
