import { MathUtils, Sphere, TextureLoader, Vector3 } from "three";
import { vakken } from "./route.js";

// Vier onafhankelijke positiebuffers, één invoerveld en één set shaders.
// De originele verdeling, het licht en de UBO komen rechtstreeks uit
// de engine. Alleen matrices en veranderlijke scalars verschillen per vak.
function materiaal(bron) {
  const {
    vertexShader,
    fragmentShader,
    uniformsGroups,
    blending,
    blendEquation,
    blendDst,
    blendSrc,
    transparent,
  } = bron;
  const uniforms = {};
  for (const [naam, veld] of Object.entries(bron.uniforms)) {
    const v = veld.value;
    uniforms[naam] =
      naam === "tVel" ? veld : { value: v?.isMatrix4 ? v.clone() : v };
  }
  return new bron.constructor({
    vertexShader,
    fragmentShader,
    uniformsGroups,
    uniforms,
    blending,
    blendEquation,
    blendDst,
    blendSrc,
    transparent,
  });
}

// Elk paar vitrines houdt zijn inhoud tot de camera de andere zijde
// heeft bereikt. Zo staat bij doorbladeren het volgende paar al klaar.
export function bezetting(index, aantal) {
  const links = Math.floor((index + 1) / 4) * 4;
  const rechts = Math.max(0, Math.floor((index - 1) / 4)) * 4 + 2;
  // Bij één overgebleven werk staat de eerste capsule er al naast.
  const paar = links === aantal - 1 ? [0, links] : [links, links + 1];
  return [...paar, rechts, rechts + 1].map((i) => (i < aantal ? i : i - 4));
}

// Van dichtbij staat de witte voet achter de titel. Verzwak alleen daar
// het tegenlicht, ná de vitrine en vóór de oorspronkelijke link en pijlen.
function lichtval(ruimte, onderkant) {
  const { box } = onderkant;
  const hoogte = { value: 0 };
  const dekking = { value: 0 };
  const schaduw = new box.constructor(
    box.geometry,
    new box.material.constructor({
      uniforms: { hoogte, dekking },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
        uniform float hoogte;
        varying float vY;
        void main(){
          vY=uv.y;
          gl_Position=vec4(uv*vec2(2.,2.*hoogte)-1.,0.,1.);
        }`,
      fragmentShader: `
        uniform float dekking;
        varying float vY;
        void main(){
          float a=dekking*(1.-smoothstep(.31,1.,vY));
          gl_FragColor=vec4(.008,.01,.014,a);
        }`,
    }),
  );
  schaduw.frustumCulled = false;
  schaduw.renderOrder = box.renderOrder - 1;
  ruimte.add(schaduw);
  let vorige;
  return (actief, tijd) => {
    const dt = tijd - (vorige ?? tijd);
    vorige = tijd;
    hoogte.value = Math.min(
      0.48,
      (innerHeight - (onderkant.bottomPosition ?? 0) + 95) / innerHeight,
    );
    dekking.value = MathUtils.damp(dekking.value, actief ? 0.9 : 0, 10, dt);
    schaduw.visible = dekking.value > 0.001;
  };
}

// Projecteer het bestaande beeldmerk in de coördinaten van het volume.
// Alleen de rustkleur verandert. De bolletjes houden hun licht, snelheid,
// blauwe oplichting en dezelfde simulatie als de andere logo's.
function memoji(vorm, beeld) {
  const { material, computationMaterial } = vorm;
  const { uRotation, uCubeSize, uVolumeScale } = computationMaterial.uniforms;
  const zichtbaar = { value: false };
  Object.assign(material.uniforms, {
    uRotation,
    uCubeSize,
    uVolumeScale,
    tPortret: { value: beeld },
    uPortret: zichtbaar,
  });
  material.vertexShader = material.vertexShader
    .replace(
      "varying float vShadow;",
      `
      varying float vShadow;
      varying vec4 vTint;
      uniform bool uPortret;
      uniform float uRotation, uVolumeScale, uCubeSize;
      uniform sampler2D tPortret;`,
    )
    .replace(
      "vec3 pos = posData.xyz;",
      `
      vec3 pos = posData.xyz;
      vTint = vec4(0.);
      if (uPortret) {
        float x = dot(pos.xz, vec2(cos(uRotation),sin(uRotation)));
        // De 154 pixels hoge contour beslaat 54 van de 64 lagen.
        vec2 uvPortret = .5 + vec2(x,pos.y) * uVolumeScale / uCubeSize * (154.*64./(54.*180.));
        vTint = texture2D(tPortret, uvPortret);
      }`,
    );
  const kleur = "vec3 color = mix(uColorDark, uColorLight, ramp);";
  material.fragmentShader = material.fragmentShader
    .replace(
      "varying float vShadow;",
      "varying float vShadow; varying vec4 vTint;",
    )
    .replace(
      kleur,
      kleur +
        `
      vec3 merk = vTint.rgb * (.44 + .56 * vTint.rgb);
      color = mix(color, merk * (.39 + .83 * ramp) + .04 * color, vTint.a);`,
    );
  return zichtbaar;
}

export async function galerij(ruimte, bediening, haltes, links) {
  const motor = ruimte.containerparticles;
  const { mesh: bron, UI, soundControl, vdbs, vdbScales } = motor;
  const basis = bron.material.uniforms.uSize.value;
  const origineel = bron.computationMaterial.uniforms.tOrig.value;
  const { width, height, data } = origineel.image;
  const stil = new origineel.constructor(
    new Float32Array(data.length),
    width,
    height,
    origineel.format,
    origineel.type,
  );
  stil.needsUpdate = true;
  const merk = links.findIndex(({ vdb }) => vdb === "bykick");
  const [beeld] = await Promise.all([
    merk >= 0 && new TextureLoader().loadAsync("/pf.png"),
    UI.bottom.ready,
    ...vdbs.map((t) => t._loaded),
  ]);
  bron.geometry.boundingSphere = new Sphere(new Vector3(), 0.47);
  const modellen = vakken.map(({ x, y, z, schaal }, i) => {
    const vorm =
      i === 0
        ? bron
        : new bron.constructor(
            {
              count: bron.particlesCount,
              geometry: bron.geometry,
              material: materiaal(bron.material),
            },
            {
              textures: 2,
              initialTextures: [origineel, stil],
              material: materiaal(bron.computationMaterial),
            },
          );
    if (i > 0) ruimte.add(vorm);
    vorm.name = "Deeltjes " + (i + 1);
    vorm.position.set(x, y, z);
    vorm.scale.setScalar(schaal);
    vorm.updateMatrixWorld(true);
    vorm.frustumCulled = true;
    vorm.material.uniforms.uAlpha.value = 1;
    const u = vorm.computationMaterial.uniforms;
    u.uInteractForce.value = 0;
    u.uRotation.value = 0.14 * i;
    return vorm;
  });
  stil.dispose();
  const portretVak = haltes[merk]?.vak;
  const toonPortret = beeld && memoji(modellen[portretVak], beeld);

  // Terwijl de reis nog buiten is, vormen de andere drie logo's zich
  // over meerdere frames, net als het eerste volume in initializeShape.
  let opgewarmd = 0;
  function opwarmen() {
    if (ruimte.isSceneVisible || ++opgewarmd > 64) return;
    for (const vorm of modellen.slice(1))
      vorm.compute(undefined, ruimte, ruimte.camera);
    requestAnimationFrame(opwarmen);
  }
  requestAnimationFrame(opwarmen);

  UI.group.rotation.y = Math.PI;
  // De kaderhoeken laten op een telefoon ruimte voor dertien tekens.
  // Pas alleen de letters aan. De klikzone en animatie blijven even groot.
  UI.bottom.texts.group.children.forEach(({ geometry }, i) => {
    const maat = Math.min(1, 13 / links[i].title.length);
    if (maat < 1) geometry.scale(maat, maat, 1);
  });
  const dim = lichtval(ruimte, UI.bottom);
  const tonen = UI.enable.bind(UI);
  UI.enable = () => (bediening.bijGlas ? tonen() : UI.disable());
  let keuze = -1;
  function vul(index, alleenDoel = false) {
    if (index === keuze) return;
    // Bij de sprong van de laatste naar de eerste kan de oude capsule
    // nog in beeld staan. Vul de overige vakken pas na aankomst.
    keuze = alleenDoel ? -1 : index;
    const logos = alleenDoel ? [index] : bezetting(index, haltes.length);
    for (const logo of logos) {
      const vorm = modellen[haltes[logo].vak];
      if (vorm.userData.logo === logo) continue;
      vorm.userData.logo = logo;
      if (haltes[logo].vak === portretVak) toonPortret.value = logo === merk;
      const u = vorm.computationMaterial.uniforms;
      u.tVolume.value = vdbs[logo];
      u.uVolumeScale.value = vdbScales[logo];
    }
  }
  vul(0);
  function activeer(i) {
    motor.currentLink = i;
    motor.mesh = modellen[haltes[i].vak];
    motor.mesh.add(UI.group);
    soundControl.mesh.position.copy(motor.mesh.position);
    soundControl.mesh.scale.copy(motor.mesh.scale);
    soundControl.mesh.updateMatrixWorld(true);
  }
  activeer(0);
  // Pijlen, tik, veeg en toetsen maken dezelfde keuze. De motor geeft
  // de nieuwe capsule zijn eigen impuls, geluid en overgang van de tekst.
  motor.naarVak = () => {
    vul(motor.currentLink, true);
    activeer(motor.currentLink);
    bediening.wissel(motor.currentLink);
  };
  return (rit, tijd) => {
    dim(bediening.bijGlas, tijd);
    if (!bediening.springt) {
      const index = haltes.reduce(
        (a, b, i) =>
          Math.abs(b.rit - rit) < Math.abs(haltes[a].rit - rit) ? i : a,
        0,
      );
      // Vanuit de hal verwijzen de vier stippen altijd naar het eerste viertal.
      vul(bediening.bijGlas ? index : 0);
      if (index !== motor.currentLink) {
        activeer(index);
        if (UI.enabled) UI.bottom.show(1, false, false);
      }
    }
    // De pijlen zitten in de 3D-groep van het logo. Hun uiterste punten
    // moeten ook op smalle schermen binnen de lichtrand van het scherm vallen.
    const { aspect, fov, position } = ruimte.camera;
    const halveBreedte =
      position.distanceTo(motor.mesh.position) *
      Math.tan((fov * Math.PI) / 360) *
      aspect;
    const portret = aspect < 1;
    const bereik = portret ? 0.22375 : 0.365;
    const ruimteNaastGlas = MathUtils.smoothstep(halveBreedte, 1.1, 1.4);
    const punt = MathUtils.lerp(0.85, 1.12, ruimteNaastGlas);
    UI.group.scale.setScalar(punt / (motor.mesh.scale.x * bereik));
    const puntgrootte =
      (basis * Math.tan(Math.PI / 12)) /
      Math.tan((ruimte.camera.fov * Math.PI) / 360);
    modellen.forEach((vorm, i) => {
      const u = vorm.computationMaterial.uniforms;
      if (vorm !== motor.mesh) u.uInteractForce.value = 0;
      // Geef het logo een glijdende draai ter hoogte van de bezoeker.
      // Ook na lang wachten blijft de voorkant leesbaar en de rug uit zicht.
      const slag = links[vorm.userData.logo].draai ?? 0.32;
      u.uRotation.value = slag * Math.sin(tijd * 0.61 + i * 1.72);
      vorm.material.uniforms.uSize.value = puntgrootte * vorm.scale.x;
      vorm.material.uniforms.uVisible.value = 1;
    });
  };
}
