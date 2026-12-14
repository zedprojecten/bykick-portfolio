import * as T from "three";
import { Setbouw, doek, halfPi, vlek, zijden } from "./bouw.js";

const carbon = 0x202126,
  zwart = 0x121216,
  rand = 0x343338,
  rubber = 0x151619;
const aluminium = 0xbeb9b1,
  brons = 0xc48e62;
const warm = new T.Color(3.2, 1.45, 0.54);
const vloer = 0.018;
const band = [2.19, vloer, -0.08],
  bank = [-0.134, vloer, 0.756],
  rek = [-2.095, vloer, 0.88];
const hoekBank = 0.87,
  hoekBand = -0.49,
  hoekRek = 0.401;
const kabels = [-1.8, vloer, -1.06];

function sportmat(b) {
  const diepte = 3.756,
    z = -0.08;
  const mat = doek(1920, 1024, (c, w, h) => {
    const data = c.createImageData(w, h);
    let zaad = 755031;
    for (let i = 0; i < w * h; i++) {
      zaad = (Math.imul(1664525, zaad) + 1013904223) >>> 0;
      const n = zaad >>> 23;
      let v = 31 + Math.round(n * 0.025) + (n > 503 ? 24 : 0);
      const x = i % 160,
        y = Math.floor(i / w) % 128;
      if (x < 3 || y < 3) v -= 27;
      if (x === 4 || y === 4) v += 11;
      data.data[i * 4] = v;
      data.data[i * 4 + 1] = v;
      data.data[i * 4 + 2] = v + 2;
      data.data[i * 4 + 3] = 255;
    }
    c.putImageData(data, 0, 0);
    c.translate(w * 0.5, h * (0.5 - z / diepte));
    c.scale(w / 7.42, h / diepte);
    for (const [p, hoek, l, d] of [
      [band, hoekBand, 0.72, 1.38],
      [bank, hoekBank, 0.49, 1.04],
      [rek, hoekRek, 1.21, 0.65],
      [kabels, 0, 1.32, 0.93],
      [[-3.14, 0, -1.15], 0, 0.56, 0.67],
      [[0.4, 0, -1.6], 0, 1.19, 0.47],
    ]) {
      const [x, , z] = p;
      vlek(c, x + 0.07, z + 0.13, l * 1.41, d * 1.3, 0.52, -hoek);
      vlek(c, x, z, l, d, 0.88, -hoek);
    }
    for (const s of zijden) {
      const x = bank[0] + s * 0.63 * Math.sin(hoekBank),
        z = bank[2] + s * 0.63 * Math.cos(hoekBank);
      vlek(c, x, z, 0.45, 0.12, 1, -hoekBank);
    }
  });
  mat.anisotropy = 8;
  b.materiaal.tegels = new T.MeshStandardMaterial({
    map: mat,
    bumpMap: mat,
    bumpScale: 0.003,
    roughness: 0.89,
    envMapIntensity: 0.22,
  });
  b.blok([0, 0.008, z], [7.42, 0.016, diepte], rubber, 0.006, "mat");
  b.vlak([0, vloer, z], [7.42, diepte], "tegels", [-halfPi]);
}

// Massieve schijven met geparelstraalde buitenrand en verzonken naaf.
function schijf(b, p, r, breedte) {
  const k = breedte * 0.5;
  b.draaiwerk(
    p,
    [
      [0.012, -k],
      [r * 0.83, -k],
      [r * 0.95, -k],
      [r, -k + 0.006],
      [r, k - 0.006],
      [r * 0.95, k],
      [r * 0.84, k],
      [r * 0.76, k - 0.004],
      [0.012, k - 0.004],
    ],
    rand,
    "staal",
    [0, 0, -halfPi],
    20,
  );
  b.staaf([p[0] - k - 0.001, p[1], p[2]], [p[0] + k + 0.001, p[1], p[2]], 0.027, 0x64605a, "chroom");
}

function halterrek(b) {
  b.lokaal(rek, [0, hoekRek, 0], () => {
    for (const s of zijden) {
      const x = s * 0.86;
      b.contact([x, 0.002, 0], 0.37, 1.08);
      b.blok([x, 0.026, 0], [0.09, 0.052, 0.7], rubber, 0.01, "mat");
      b.koker(
        x,
        [
          [0.05, 0.29],
          [0.16, 0.27],
          [0.67, -0.17],
          [0.747, -0.22],
        ],
        0.09,
        0.091,
        0.012,
        carbon,
      );
      b.koker(
        x,
        [
          [0.05, -0.27],
          [0.6, -0.19],
          [0.71, -0.19],
        ],
        0.09,
        0.084,
        0.013,
        carbon,
      );
    }
    for (const rij of [0, 1]) {
      const z = rij ? -0.2 : 0.172,
        y = rij ? 0.735 : 0.327;
      b.blok([0, y - 0.045, z], [1.83, 0.087, 0.286], carbon, 0.009);
      for (const s of zijden) b.blok([0, y + 0.004, z + s * 0.132], [1.81, 0.019, 0.018], rand);
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 0.355;
        const r = 0.107 - 0.026 * rij - 0.004 * j;
        b.staaf([x - 0.147, y + r, z], [x + 0.147, y + r, z], 0.016, aluminium, "chroom");
        for (const s of zijden) {
          schijf(b, [x + s * 0.111, y + r, z], r, 0.079);
          b.staaf([x + s * 0.15, y + r, z], [x + s * 0.154, y + r, z], 0.026, zwart, "mat");
        }
      }
    }
  });
}

function rollen(b, x, y, z, s = 1) {
  const a = [x - 0.045, y, z],
    d = [x + 0.045, y, z];
  b.staaf(a, d, 0.064, zwart);
  b.staaf([x - 0.048, y, z], [x + 0.048, y, z], 0.046, 0x6a6561, "chroom", 20);
  b.staaf([x + s * 0.044, y, z], [x + s * 0.054, y, z], 0.035, carbon);
  b.staaf([x + s * 0.05, y, z], [x + s * 0.064, y, z], 0.012, aluminium, "chroom", 6);
}

function kabelstation(b) {
  b.lokaal(kabels, [], () => {
    for (const s of zijden) {
      const x = s * 0.77;
      b.contact([x, 0.002, 0.025], 0.54, 1.81);
      b.blok([x, 0.044, 0], [0.164, 0.088, 1.47], rubber, 0.023);
      b.koker(
        x,
        [
          [0.05, -0.539],
          [0.21, -0.54],
          [2.074, -0.54],
          [2.128, -0.53],
          [2.17, -0.5],
          [2.192, -0.45],
          [2.2, -0.394],
          [2.2, 0.47],
          [2.189, 0.52],
          [2.162, 0.557],
          [2.128, 0.575],
          [2.083, 0.579],
          [0.22, 0.58],
          [0.045, 0.58],
        ],
        0.109,
        0.121,
        0.016,
        carbon,
      );
      for (const z of [-0.54, 0.58]) {
        b.blok([x, 0.134, z], [0.132, 0.13, 0.145], rand, 0.014);
        b.staaf([x - 0.077, 0.122, z], [x + 0.077, 0.122, z], 0.022, 0x786c64, "chroom", 8);
        b.blok([x, 1.14, z], [0.115, 0.97, 0.135], 0x292a2d, 0.01);
      }
      b.staaf([x - 0.101, 0.057, 0.69], [x + 0.101, 0.057, 0.69], 0.048, carbon);
      for (const z of [-0.27, 0.079]) {
        b.staaf([x, 0.08, z], [x, 2.184, z], 0.014, aluminium, "chroom");
        b.staaf([x, 0.08, z], [x, 0.13, z], 0.031, 0x777777, "chroom");
      }
      for (let i = 0; i < 18; i++) {
        const y = 0.157 + i * 0.032;
        b.blok([x, y, -0.089], [0.153, 0.029, 0.432], i === 13 ? 0x39393b : 0x212327);
        b.staaf([x, y, 0.126], [x, y, 0.137], i === 13 ? 0.018 : 0.007, i === 13 ? brons : 0x877762, "chroom", 8);
      }
      b.blok([x, 0.282, -0.097], [0.12, 0.392, 0.39], zwart);
      b.staaf([x, 0.71, -0.096], [x, 2.157, -0.096], 0.005, 0xa9a7a5, "chroom");
      b.staaf([x, 2.154, -0.095], [x, 2.154, 0.622], 0.005, 0x656261);
      b.staaf([x, 0.16, 0.651], [x, 2.141, 0.651], 0.016, 0x857f76, "chroom");
      for (let i = 0; i < 17; i++)
        b.blok([x, 0.25 + i * 0.098, 0.669], [0.017, 0.014, 0.006], 0x0d0e0e, 0, "mat");
      for (const z of [-0.362, -0.091, 0.39, 0.584]) rollen(b, x, 2.155, z, s);
      b.blok([x - s * 0.041, 1.143, 0.648], [0.004, 1.322, 0.003], new T.Color(0.72, 0.39, 0.148), 0, "licht");
      b.blok([x, 1.951, 0.647], [0.107, 0.145, 0.154], rand, 0.014);
      rollen(b, x, 1.927, 0.727, s);
      // Korte schakels met twee haaks op elkaar staande openingen.
      for (let i = 0; i < 8; i++) {
        const lus = new T.TorusGeometry(0.012, 0.0026, 4, 10).scale(0.7, 1.46, 1);
        b.voeg(lus, [x, 1.886 - 0.027 * i, 0.757], aluminium, "chroom", [0, i % 2 ? 1.06 : -0.33]);
      }
      for (const a of zijden) {
        b.staaf([x, 1.677, 0.757], [x + a * 0.093, 1.501, 0.757], 0.009, rubber, "mat");
        b.staaf([x + a * 0.063, 1.501, 0.757], [x + a * 0.103, 1.501, 0.757], 0.018, 0xab7b51, "chroom");
      }
      b.staaf([x - 0.078, 1.501, 0.757], [x + 0.078, 1.501, 0.757], 0.015, carbon, "mat");
      b.staaf([x, 2.196, 0.418], [x - s * 0.18, 2.224, 0.593], 0.016, aluminium, "chroom");
      b.staaf([x - s * 0.18, 2.224, 0.593], [x - s * 0.47, 2.257, 0.61], 0.023, rubber, "mat");
    }
    for (const y of [0.054, 2.157]) b.blok([0, y, -0.538], [1.582, 0.093, 0.1], carbon, 0.013);
    b.blok([0, 2.164, 0.487], [1.517, 0.09, 0.081], rand, 0.014);
    b.staaf([-0.38, 2.16, 0.531], [0.38, 2.16, 0.531], 0.004, brons, "chroom");
  });

  b.lokaal([-3.29, vloer, -1.071], [], () => {
    b.blok([0, 0.034, 0], [0.582, 0.068, 0.59], carbon, 0.014);
    b.blok([0, 0.849, 0], [0.094, 1.627, 0.093], rand, 0.011);
    for (let i = 0; i < 3; i++) {
      const y = 0.29 + 0.5 * i;
      b.staaf([-0.35, y, 0], [0.343, y, 0], 0.024, aluminium, "chroom");
      for (const s of zijden)
        for (let j = 0; j < 4; j++) schijf(b, [s * (0.109 + 0.055 * j), y, 0], 0.211 - 0.015 * i, 0.053);
    }
  });
}

function drukbank(b) {
  b.lokaal(bank, [0, hoekBank, 0], () => {
    for (const s of zijden) {
      const z = s * 0.63;
      b.contact([0, 0.002, z], 0.871, 0.241);
      b.staaf([-0.269, 0.048, z], [0.269, 0.048, z], 0.036, aluminium, "chroom", 16);
      for (const a of zijden) b.staaf([a * 0.19, 0.048, z], [a * 0.274, 0.048, z], 0.047, rubber, "mat");
      b.koker(
        0,
        [
          [0.048, z],
          [0.086, z - 0.012 * s],
          [0.267, 0.566 * s],
          [0.3, 0.54 * s],
          [0.311, 0.51 * s],
          [0.317, 0.39 * s],
        ],
        0.091,
        0.066,
        0.007,
        carbon,
      );
    }
    b.blok([0, 0.312, 0], [0.094, 0.075, 0.965], carbon, 0.008);
    b.staaf([-0.079, 0.362, 0.173], [0.079, 0.362, 0.173], 0.03, aluminium, "chroom");
    b.staaf([0, 0.311, -0.382], [0, 0.616, -0.159], 0.029, carbon);
    b.staaf([-0.075, 0.322, -0.382], [0.075, 0.322, -0.382], 0.04, rand);
    for (let i = 0; i < 9; i++) {
      const z = -0.43 + 0.06 * i;
      b.staaf([-0.054, 0.311, z], [0.054, 0.311, z], 0.011, i === 1 ? brons : 0x56545a, "chroom", 8);
    }
    function zitting(l, w) {
      b.blok([0, -0.074, 0], [w * 0.67, 0.049, l * 0.84], 0x171719, 0.009);
      b.blok([0, -0.016, 0], [w, 0.078, l], 0x131318, 0.029, "leer");
      b.blok([0, 0.018, 0], [w - 0.002, 0.067, l - 0.003], 0x372f2e, 0.026, "leer");
      for (const s of zijden) {
        b.staaf(
          [s * (w * 0.5 - 0.041), 0.051, -l * 0.5 + 0.034],
          [s * (w * 0.5 - 0.041), 0.051, l * 0.5 - 0.034],
          0.00145,
          0x735844,
          "leer",
          6,
        );
        b.staaf(
          [s * w * 0.498, 0.011, -l * 0.5 + 0.032],
          [s * w * 0.498, 0.011, l * 0.5 - 0.032],
          0.0024,
          0x8c725f,
          "leer",
          6,
        );
      }
    }
    b.lokaal([0, 0.447, 0.42], [], () => zitting(0.434, 0.337));
    b.lokaal([0, 0.417, 0.141], [0.661], () => {
      b.lokaal([0, 0, -0.331], [], () => zitting(0.651, 0.317));
      b.lokaal([0, 0, -0.77], [], () => zitting(0.218, 0.304));
    });
  });
}

function meetpaneel(b) {
  const wijzer = doek(1024, 432, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#29292d");
    g.addColorStop(1, "#07070b");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = "#ceb296";
    c.font = "20px monospace";
    c.fillText("01  /  TEMPO", w * 0.16, 53);
    c.fillText("KICK", w * 0.85, 53);
    c.fillStyle = "#aaa9ae";
    for (const [x, t] of [
      [0.155, "TEMPO  /  KM"],
      [0.845, "AFSTAND  /  KM"],
      [0.5, "KM/H"],
    ])
      c.fillText(t, w * x, 300);
    c.font = "500 52px sans-serif";
    c.fillStyle = "#fff6ea";
    c.fillText("03:16", w * 0.155, 251);
    c.fillText("6.27", w * 0.845, 251);
    c.font = "italic 88px sans-serif";
    c.fillText("18.4", w * 0.5, 254);
    c.lineCap = "round";
    for (const [hoek, kleur] of [
      [2.24, "#3d3936"],
      [1.777, "#ffb96a"],
    ]) {
      c.beginPath();
      c.arc(w * 0.5, 241, 165, 0.88 * Math.PI, hoek * Math.PI);
      c.strokeStyle = kleur;
      c.lineWidth = 9;
      c.shadowColor = kleur;
      c.shadowBlur = 15;
      c.stroke();
    }
    c.shadowBlur = 0;
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * (0.88 + i * 0.041);
      c.strokeStyle = "#b4987e";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(w * 0.5 + Math.cos(a) * 184, 241 + Math.sin(a) * 184);
      c.lineTo(w * 0.5 + Math.cos(a) * 191, 241 + Math.sin(a) * 191);
      c.stroke();
    }
    c.fillStyle = "#bfbfbf";
    c.font = "18px monospace";
    c.fillText("RUN   /   00:20:26", w * 0.5, 374);
  });
  b.materiaal.display = new T.MeshBasicMaterial({ map: wijzer });
  b.lokaal([0, 1.306, -0.629], [-0.508], () => {
    b.blok([0, 0, 0], [0.601, 0.276, 0.047], carbon, 0.022);
    b.blok([0, 0, 0.022], [0.587, 0.262, 0.011], 0x09090c, 0.005, "chroom");
    b.vlak([0, 0, 0.028], [0.552, 0.233], "display");
    b.blok([0, -0.116, -0.061], [0.217, 0.129, 0.066], rand, 0.022);
  });
}

function loopband(b) {
  b.lokaal(band, [0, hoekBand, 0], () => {
    b.blok([0, 0.089, 0], [0.805, 0.126, 2.025], rubber, 0.048, "mat");
    const boven = (z) => 0.228 + 0.045 * z * z;
    const rond = [];
    b.contact([0, 0.002, 0], 1.471, 2.907);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI) / 8;
      rond.push([0.145 + 0.133 * Math.sin(a), -1.024 - 0.109 * Math.cos(a)]);
    }
    for (let i = 1; i < 20; i++) {
      const z = (2.048 * i) / 20 - 1.024;
      rond.push([boven(z), z]);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI) / 8;
      rond.push([0.145 + 0.133 * Math.cos(a), 1.024 + 0.109 * Math.sin(a)]);
    }
    b.koker(0, rond, 0.622, 0.128, 0.018, rubber, "mat");
    for (let i = 0; i < 31; i++) {
      const z = (i - 15) * 0.0651;
      b.blok([0, boven(z) + 0.069, z], [0.593, 0.012, 0.06], 0x29272b, 0.002, "mat", [-Math.atan(0.09 * z)]);
    }
    for (const s of zijden) {
      const x = s * 0.367;
      const bocht = [
        [0.104, -0.877],
        [0.351, -0.812],
        [0.94, -0.481],
        [1, -0.46],
        [1.046, -0.459],
        [1.088, -0.468],
        [1.115, -0.492],
        [1.129, -0.535],
        [1.135, -0.63],
        [1.135, -0.78],
      ];
      b.koker(x, bocht, 0.092, 0.084, 0.013, carbon);
      b.koker(x + s * 0.045, bocht, 0.004, 0.006, 0.001, warm, "licht");
      b.koker(x, rond, 0.127, 0.204, 0.026, rand);
      b.blok([x, 0.129, 0], [0.119, 0.188, 2.072], carbon, 0.023);
      b.blok([x + s * 0.061, 0.099, 0], [0.006, 0.008, 1.975], warm, 0, "licht");
      b.koker(
        x,
        rond.slice(4, -4).map(([y, z]) => [y + 0.101, z]),
        0.092,
        0.007,
        0.003,
        0x15151a,
        "mat",
      );
      for (const z of [-1, 1]) {
        b.blok([x, 0.031, z], [0.117, 0.063, 0.149], rubber, 0.013, "mat");
        b.staaf([x, 0.181, z], [x + s * 0.069, 0.181, z], 0.033, 0x776a57, "chroom", 12);
      }
    }
    b.blok([0, 1.135, -0.755], [0.758, 0.076, 0.085], carbon, 0.025);
    b.blok([0, 1.165, -0.752], [0.276, 0.029, 0.121], 0x363639, 0.011);
    b.blok([0, 1.184, -0.717], [0.063, 0.008, 0.013], 0xb95b35, 0.003);
    for (const s of zijden) b.blok([s * 0.368, 0.145, 1.131], [0.076, 0.007, 0.01], warm, 0, "licht");
    for (const s of zijden)
      b.staaf([s * 0.16, 1.135, -0.755], [s * 0.322, 1.135, -0.755], 0.041, rubber, "mat", 20);
    meetpaneel(b);
  });
}

function materiaalnis(b) {
  b.lokaal([0.4, vloer, -1.632], [], () => {
    b.blok([0, 1.12, -0.2], [1.319, 2.237, 0.042], 0x272327, 0.008, "mat");
    for (const x of [-0.641, 0.641]) b.blok([x, 1.12, 0], [0.045, 2.24, 0.49], carbon, 0.006);
    for (const y of [0.05, 0.601, 1.146, 1.68, 2.201]) {
      b.blok([0, y, 0], [1.257, 0.064, 0.49], rand, 0.007);
      b.blok([0, y - 0.031, 0.243], [1.201, 0.008, 0.016], warm, 0, "licht");
    }
    for (const s of zijden) {
      for (let j = 0; j < 3; j++) {
        b.blok(
          [s * 0.269, 0.694 + j * 0.108, 0.039],
          [0.505, 0.118, 0.332],
          j === 2 ? 0x857a70 : 0x5c5555,
          0.053,
          "leer",
        );
        b.blok([s * 0.269, 0.694 + j * 0.108, 0.204], [0.433, 0.013, 0.012], 0x28252b, 0.005, "mat");
      }
      for (let i = 0; i < 3; i++) {
        const x = s * 0.373 + 0.11 * (i - 1);
        b.contact([x, 1.179, 0.067], 0.142, 0.131);
        b.draaiwerk(
          [x, 1.178, 0.067],
          [
            [0.04, 0],
            [0.044, 0.01],
            [0.044, 0.204],
            [0.035, 0.224],
            [0.021, 0.239],
            [0.022, 0.259],
            [0, 0.259],
          ],
          i === 0 ? 0xc0ad98 : carbon,
          "chroom",
          [],
          16,
        );
        b.staaf([x, 1.428, 0.067], [x, 1.461, 0.067], 0.024, carbon);
      }
      for (const x of [s * 0.443, s * 0.147]) {
        b.lokaal([x, 0.082, 0.041], [0, -s * 1.35, 0], () => {
          b.contact([0, 0.002, 0], 0.315, 0.338);
          b.draaiwerk(
            [0, 0, 0],
            [
              [0, 0],
              [0.069, 0],
              [0.098, 0.023],
              [0.116, 0.061],
              [0.122, 0.093],
              [0.118, 0.128],
              [0.096, 0.169],
              [0.064, 0.197],
              [0.034, 0.21],
              [0, 0.214],
            ],
            0x262528,
            "staal",
            [],
            20,
          );
          b.koker(
            0,
            [
              [0.144, -0.078],
              [0.224, -0.096],
              [0.263, -0.091],
              [0.282, -0.064],
              [0.289, -0.025],
              [0.289, 0.025],
              [0.282, 0.064],
              [0.263, 0.091],
              [0.224, 0.096],
              [0.144, 0.078],
            ],
            0.034,
            0.034,
            0.014,
            rand,
          );
        });
      }
    }
    b.contact([0, 1.714, 0.049], 0.359, 0.184);
    b.voeg(new T.TorusGeometry(0.144, 0.041, 12, 32), [0, 1.896, 0.047], brons, "chroom", [0.189, 0.476, 0]);
  });
}

export async function gym() {
  const b = new Setbouw();
  sportmat(b);
  kabelstation(b);
  halterrek(b);
  drukbank(b);
  loopband(b);
  materiaalnis(b);
  return b.klaar("Gym");
}
