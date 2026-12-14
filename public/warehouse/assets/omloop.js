// Alle onderdelen gebruiken hetzelfde assenstelsel, ook bij het kantelen.
export const hoogte = 1.22;
const { sin, cos } = Math;
export const draai = (x, y, a) => [
  x * cos(a) - y * sin(a),
  x * sin(a) + y * cos(a),
];
export function richting(x, y, z) {
  [y, z] = draai(y, z, -0.75);
  [x, y] = draai(x, y, -0.29);
  [x, z] = draai(x, z, 0.94);
  return { x, y, z };
}
export const normaal = richting(0, 0, 1);
function verloop(van, tot, x) {
  const t = Math.min(1, Math.max(0, (x - van) / (tot - van)));
  return t * t * (3 - 2 * t);
}

export function geleiding(hoek, buiten, antenne) {
  const x = cos(hoek),
    y = sin(hoek);
  // Laat beide aansluitingen en hun buurvakken vrij voor de zonnecellen.
  const vrij = verloop(0.38, 0.74, Math.abs(y));
  return {
    hoek,
    vrij,
    antenne,
    kracht: 0,
    radiaal: richting(x, y, 0),
    scharnier: richting(-y, x, 0),
    slag: buiten ? 0.16 + vrij * 1.04 : 0.314,
    lift: buiten ? 0.39 + vrij * 0.47 : 0.28,
    draaihoek: buiten ? -0.31 - 0.19 * vrij : 0,
  };
}

// De bestaande veren sturen de uitslag. Elk segment blijft in zijn eigen
// hoekvak. De slag compenseert de kanteling, de lift houdt de onderzijde vrij.
export function schuif(deel) {
  const rail = deel.rail;
  deel.position.copy(deel.centroid);
  if (deel.rotor) deel.quaternion.setFromAxisAngle(normaal, deel.rotor.hoek);
  if (!rail) return;
  const vraag = Math.max(
    0,
    deel.displacement + deel.scrollDisplacement2 * 0.58,
  );
  const open = 1 - Math.exp(-2.48 * vraag);
  // De tweede trap komt pas in bij aanraken. Boven de vleugels klappen
  // de panelen omhoog, in het vrije deel schuiven ze ook ver naar buiten.
  const extra = verloop(0.3, 1, deel.displacement);
  const buiten = rail.draaihoek !== 0;
  const slag = buiten
    ? 0.13 + rail.vrij * 0.84 - (rail.antenne ? 0.51 : 0)
    : 0.145;
  const lift = buiten ? 0.97 - rail.vrij * 0.4 : 0.39;
  deel.position
    .addScaledVector(rail.radiaal, rail.slag * open + slag * extra)
    .addScaledVector(normaal, rail.lift * open + lift * extra);
  deel.quaternion.setFromAxisAngle(
    rail.scharnier,
    rail.draaihoek * open - (buiten ? 0.48 * extra : 0),
  );
}

// Alle afstanden in schermruimte zijn relatief aan de zichtbare straal.
// Een veeg opent een waaier, de naaf stuurt twee golven de hele ring rond.
export function besturing(scene, wijzer, rustig) {
  const { dome, camera } = scene;
  const kappen = dome._objects.filter((deel) => deel.rail);
  const rotors = dome._objects.filter((deel) => deel.rotor);
  const punt = camera.position.clone();
  const vlak = punt.clone().set(0, hoogte, 0).addScaledVector(normaal, 0.338);
  scene.stationVlak = vlak;
  const hart = vlak.clone().addScaledVector(normaal, 0.64);
  const links = punt.clone(),
    rechts = punt.clone();
  const afstand = (v) => {
    punt.copy(v).project(camera);
    return Math.hypot((punt.x - wijzer.x) * camera.aspect, punt.y - wijzer.y);
  };
  let laatst,
    fase = 0,
    spanning = 0,
    kern = 0;
  return (nu) => {
    const dt = Math.min(0.1, (nu - (laatst ?? nu)) / 1000);
    laatst = nu;
    const uit = rustig.matches;
    const start = dome.introDisplacementModulator.value;
    const actief = start * (1 - verloop(0.52, 0.7, scene.progress));
    const greep = actief * (1 - verloop(200, 820, nu - wijzer.los));
    links.copy(kappen[0].centroid).project(camera);
    rechts.copy(kappen[16].centroid).project(camera);
    const straal = Math.max(
      0.001,
      Math.hypot((links.x - rechts.x) * camera.aspect, links.y - rechts.y) *
        0.5,
    );
    const afstandKern = greep > 0 ? afstand(hart) / straal : Infinity;
    const midden = greep * (1 - verloop(0.13, 0.6, afstandKern));
    kern += (midden - kern) * (1 - Math.exp(-dt * (midden > kern ? 7 : 4)));
    let piek = midden;
    for (const { rail, centroid, position } of kappen) {
      if (greep === 0 && kern < 0.001) {
        rail.kracht = 0;
        continue;
      }
      const buiten = rail.draaihoek !== 0;
      const d = afstand(centroid) / straal;
      const dichtbij = 1 - verloop(0.06, buiten ? 0.89 : 0.49, d);
      // Houd een uitgeschoven kap onder de aanwijzer bereikbaar.
      const volg = 1 - verloop(0.05, 0.34, afstand(position) / straal);
      const raak = greep * Math.max(dichtbij, volg);
      const golf = 0.5 + 0.5 * cos(rail.hoek * 2 - fase * 2.4);
      const slag = buiten ? 0.46 + 0.63 * golf : 1 - 0.32 * golf;
      rail.kracht = Math.max(raak * 1.08, kern * slag) * (uit ? 0.16 : 1);
      piek = Math.max(piek, raak);
    }
    spanning +=
      (piek - spanning) * (1 - Math.exp(-dt * (piek > spanning ? 10 : 3.5)));
    fase += dt * (uit ? 0 : 0.105 + spanning * 1.1 + kern * 0.85);
    for (const { rotor } of rotors) rotor.hoek = fase * rotor.snelheid;
    dome.mesh.material.uniforms.uVeld.value = spanning;
  };
}

export function bediening(scene) {
  const wijzer = { x: 0, y: 0, los: -Infinity };
  function wijs(e) {
    if (!e.isPrimary) return;
    wijzer.x = (2 * e.clientX) / window.innerWidth - 1;
    wijzer.y = 1 - (2 * e.clientY) / window.innerHeight;
    wijzer.los = Infinity;
  }
  function los() {
    if (wijzer.los === Infinity) wijzer.los = performance.now();
  }
  window.addEventListener("pointermove", wijs, { passive: true });
  window.addEventListener("pointerdown", wijs, { passive: true });
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse" && e.isPrimary) los();
  });
  window.addEventListener("pointercancel", los);
  window.addEventListener("blur", los);
  document.documentElement.addEventListener("pointerleave", los);
  const stuur = besturing(
    scene,
    wijzer,
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  );
  scene.beforeRenderCbs.unshift(() => stuur(performance.now()));
}

// Eén transparante laag voor alle aansluitingen. Het eerste uiteinde zit in
// de stroomrail, het tweede volgt de echte positie van de kantelende kap.
export function lichtbanen(scene, { Geometrie, Attribuut, Materiaal, Mesh }) {
  const kappen = scene.dome._objects.filter((deel) => deel.rail?.draaihoek);
  const vorm = new Geometrie();
  const pos = [],
    banen = [],
    uv = [],
    index = [];
  kappen.forEach(({ centroid, rail }, i) => {
    const voet = centroid.clone().addScaledVector(normaal, -0.17);
    const { x, y, z } = rail.scharnier;
    for (const kant of [-1, 1]) {
      for (const t of [0, 1]) {
        pos.push(voet.x, voet.y, voet.z);
        banen.push(x, y, z, i);
        uv.push(kant, t);
      }
    }
    const a = i * 4;
    index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  });
  vorm.setAttribute("position", new Attribuut(Float32Array.from(pos), 3));
  vorm.setAttribute("baan", new Attribuut(Float32Array.from(banen), 4));
  vorm.setAttribute("uv", new Attribuut(Float32Array.from(uv), 2));
  vorm.setIndex(index);
  const tijd = { value: 0 };
  const materiaal = new Materiaal({
    side: 2,
    transparent: true,
    depthWrite: false,
    blending: 2,
    uniforms: {
      uKappen: { value: kappen.map((deel) => deel.position) },
      uTijd: tijd,
    },
    vertexShader: `
      attribute vec4 baan;
      uniform vec3 uKappen[${kappen.length}];
      varying vec4 vStraal;
      void main(){
        vec3 kap=uKappen[int(baan.w)];
        float lengte=distance(position,kap);
        vStraal=vec4(uv,baan.w,lengte);
        vec3 punt=mix(position,kap,uv.y)+baan.xyz*uv.x*.22;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(punt,1.);
      }`,
    fragmentShader: `
      varying vec4 vStraal;
      uniform float uTijd;
      void main(){
        float x=vStraal.x, y=vStraal.y;
        float start=vStraal.z*9.772;
        float kracht=smoothstep(.35,1.52,vStraal.w);
        float t=start+uTijd*(.84+.24*sin(start));
        float boog=4.*y*(1.-y);
        float golf=sin(t*3.+4.*y)*boog;
        float pad=abs(x+.24*golf);
        float golfje=abs(x-.46*sin(2.16*t+5.*y)*boog+.07);
        float puls=exp(-19.*abs(fract(y-t)-.5));
        float voet=exp(-7.*y)+.67*exp(-7.*(1.-y));
        float glans=exp(-4.*pad)*(.13+.44*voet+.28*puls);
        float straal=exp(-28.*pad)*(.37+voet+puls)+.32*exp(-36.*golfje);
        float stip=exp(-28.*abs(x-.6))*pow(.5+.5*cos(y*73.-4.*t),8.);
        vec3 kleur=vec3(.11,.45,1.35)*(glans+straal)+vec3(.76,.89,1.)*(straal*(.45+puls)+stip);
        gl_FragColor=vec4(kleur,kracht);
      }`,
  });
  const veld = new Mesh(vorm, materiaal);
  veld.frustumCulled = false;
  veld.name = "Lichtbanen";
  scene.add(veld);
  scene.beforeRenderCbs.push(() => {
    tijd.value = performance.now() * 0.001;
    veld.visible =
      scene.progress < 0.73 && kappen.some((kap) => kap.displacement > 0.1);
  });
}
