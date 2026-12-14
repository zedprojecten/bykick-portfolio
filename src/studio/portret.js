import * as T from "three";

// Coördinaten in het bestaande bronbeeld (1672 x 941). Alleen de omtrek
// en de ruimte tussen arm en romp bepalen waar de foto op de vorm ligt.
const silhouet = [
  524, 396, 546, 401, 560, 389, 580, 379, 589, 379, 608, 395, 620, 407, 620,
  434, 624, 438, 623, 443, 620, 444, 623, 481, 632, 498, 685, 563, 708, 579,
  729, 589, 755, 555, 768, 542, 776, 523, 777, 511, 786, 502, 809, 458, 831,
  428, 855, 413, 884, 405, 905, 394, 916, 390, 921, 383, 938, 374, 935, 354,
  909, 347, 902, 341, 900, 326, 896, 314, 887, 298, 875, 281, 873, 270, 881,
  246, 876, 241, 876, 235, 870, 227, 869, 220, 872, 201, 874, 185, 877, 173,
  883, 159, 874, 155, 868, 148, 873, 138, 881, 135, 884, 122, 892, 111, 897,
  109, 904, 110, 917, 101, 929, 97, 948, 92, 963, 91, 985, 99, 1008, 101, 1027,
  106, 1040, 118, 1043, 129, 1050, 139, 1056, 157, 1058, 181, 1061, 207, 1059,
  230, 1050, 255, 1041, 282, 1042, 305, 1047, 324, 1056, 339, 1069, 346, 1107,
  356, 1142, 369, 1197, 395, 1229, 435, 1253, 479, 1259, 513, 1272, 572, 1288,
  662, 1291, 704, 1288, 726, 1271, 771, 1253, 816, 1210, 897, 1194, 916, 1190,
  940, 830, 940, 827, 913, 833, 886, 850, 846, 860, 805, 855, 797, 862, 779,
  855, 760, 864, 723, 871, 714, 869, 620, 856, 583, 840, 604, 814, 637, 773,
  673, 750, 687, 736, 691, 718, 693, 706, 692, 695, 685, 670, 663, 651, 636,
  632, 604, 615, 572, 582, 500, 566, 483, 551, 464, 545, 469, 534, 457, 529,
  436, 535, 428, 538, 417, 543, 411,
];
const onderArm = [
  1179, 600, 1192, 636, 1214, 696, 1212, 717, 1198, 764, 1178, 830, 1184, 798,
  1182, 788, 1169, 781, 1178, 764, 1171, 732, 1166, 705, 1175, 658,
];
function punten(pad) {
  const reeks = [];
  for (let i = 0; i < pad.length; i += 2)
    reeks.push(new T.Vector2(pad[i], -pad[i + 1]));
  return reeks;
}

export function portret(beeld) {
  const vorm = new T.Shape(punten(silhouet));
  vorm.holes.push(new T.Path(punten(onderArm)));
  const vlak = new T.ShapeGeometry(vorm);
  const { position, uv } = vlak.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = -position.getY(i);
    uv.setXY(i, x / beeld.image.width, 1 - y / beeld.image.height);
  }
  vlak.translate(-820, 941, 0);
  vlak.scale(0.00114, 0.00114, 1);
  const persoon = new T.Mesh(vlak, new T.MeshBasicMaterial({ map: beeld }));
  persoon.name = "Kick bij het whiteboard";
  persoon.position.set(0, 1.323, -1.52);
  return persoon;
}

// De stift in het portret raakt het vinkje bij de telefoon op het bord.
// De ankers staan in pixels in de foto en in de tekening van 1600 bij 800.
export const stift = new T.Vector3(
  (524 - 820) * 0.00114,
  1.323 + (941 - 396) * 0.00114,
  -1.52,
);
export const bordHoek = 0.51,
  bordBreedte = 2.19;
const maat = bordBreedte / 1600;
export const bordMidden = new T.Vector3(
  (800 - 819) * maat,
  (399 - 400) * maat,
  -0.004,
)
  .applyAxisAngle(new T.Vector3(0, 1, 0), bordHoek)
  .add(stift)
  .toArray();

function papier(brief) {
  // De plakrand blijft vlak. De vrije onderrand krult een paar mm naar voren.
  const pos = [],
    uv = [],
    vlak = [];
  for (const [i, [cx, cy, w, a]] of [
    [302, 399, 79, -0.08],
    [692, 131, 72, 0.084],
    [1000, 275, 87, 0.025],
    [1435, 366, 79, 0.07],
  ].entries()) {
    for (let j = 0; j <= 8; j++)
      for (let k = 0; k < 2; k++) {
        const u = k - 0.5,
          v = j / 8 - 0.5,
          x = cx + w * (u * Math.cos(a) - v * Math.sin(a)),
          y = cy + w * (u * Math.sin(a) + v * Math.cos(a));
        pos.push(
          maat * (x - 800),
          maat * (400 - y),
          0.0014 + 0.014 * (v + 0.5) ** 3 * (1 + 0.6 * u),
        );
        uv.push((i + 0.006 + 0.988 * k) / 4, 1 - j / 8);
        const p = pos.length / 3 - 1;
        if (j > 0 && k > 0) vlak.push(p - 3, p - 1, p, p, p - 2, p - 3);
      }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(vlak);
  geo.computeVertexNormals();
  const papier = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ map: brief, side: T.DoubleSide }),
  );
  papier.name = "Plakbriefjes";
  return papier;
}

export function schetsen(tekening, brief) {
  const bord = new T.Mesh(
    new T.PlaneGeometry(bordBreedte, bordBreedte / 2),
    new T.MeshStandardMaterial({
      map: tekening,
      color: 0xb9b9ba,
      roughness: 0.47,
      metalness: 0.035,
      emissiveMap: tekening,
      emissive: 0xfff6ea,
      emissiveIntensity: 0.23,
    }),
  );
  bord.name = "Project M";
  bord.rotation.y = bordHoek;
  bord.position.set(...bordMidden);
  bord.add(papier(brief));
  return bord;
}
