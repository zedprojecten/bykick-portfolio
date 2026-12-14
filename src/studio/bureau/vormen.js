import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Alle maten in meter. Onderdelen krijgen pas bij het samenvoegen hun
// definitieve transform, zodat de hele werkplek één mesh per materiaal kost.
const omhoog = new T.Vector3(0, 1, 0);
const nul = [0, 0, 0];

export function constructie() {
  const bundels = new Map();
  let basis = new T.Matrix4();

  function plaats(punt, draai, bouw) {
    const oud = basis;
    basis = basis
      .clone()
      .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...draai)).setPosition(...punt));
    bouw();
    basis = oud;
  }

  function deel(vorm, materiaal, tint, punt = nul, draai) {
    if (draai instanceof T.Quaternion) vorm.applyQuaternion(draai);
    else if (draai) vorm.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...draai)));
    vorm.translate(...punt).applyMatrix4(basis);
    const aantal = vorm.attributes.position.count;
    const kleur = new T.Color(tint);
    const rgb = new Float32Array(aantal * 3);
    for (let i = 0; i < aantal; i++) kleur.toArray(rgb, i * 3);
    vorm.setAttribute("color", new T.BufferAttribute(rgb, 3));
    if (!vorm.index) vorm.setIndex(Array.from({ length: aantal }, (_, i) => i));
    if (!bundels.has(materiaal)) bundels.set(materiaal, []);
    bundels.get(materiaal).push(vorm);
    return vorm;
  }

  function blok(materiaal, tint, x, y, z, b, h, d, r = 0, draai, segmenten = 1) {
    return deel(
      r ? new RoundedBoxGeometry(b, h, d, segmenten, r) : new T.BoxGeometry(b, h, d),
      materiaal,
      tint,
      [x, y, z],
      draai,
    );
  }
  function staaf(materiaal, tint, a, b, r, n = 10, eind = r) {
    const v = new T.Vector3(...a),
      w = new T.Vector3(...b);
    const as = w.clone().sub(v);
    const vorm = new T.CylinderGeometry(eind, r, as.length(), n);
    return deel(
      vorm,
      materiaal,
      tint,
      v.lerp(w, 0.5).toArray(),
      new T.Quaternion().setFromUnitVectors(omhoog, as.normalize()),
    );
  }
  function draaiwerk(materiaal, tint, punt, profiel, draai, n = 36) {
    return deel(
      new T.LatheGeometry(
        profiel.map((p) => new T.Vector2(...p)),
        n,
      ),
      materiaal,
      tint,
      punt,
      draai,
    );
  }
  function snoer(materiaal, tint, punten, r = 0.004, stappen = 18, n = 6) {
    const lijn = new T.CatmullRomCurve3(punten.map((p) => new T.Vector3(...p)));
    deel(new T.TubeGeometry(lijn, stappen, r, n, false), materiaal, tint);
  }
  function ellips(materiaal, tint, punt, maat, draai, n = 12) {
    deel(new T.SphereGeometry(1, n, Math.max(4, n / 2)).scale(...maat), materiaal, tint, punt, draai);
  }
  function vlak(materiaal, tint, punt, b, h, draai) {
    return deel(new T.PlaneGeometry(b, h), materiaal, tint, punt, draai);
  }

  function bundel() {
    const groep = new T.Group();
    groep.name = "Ontwerpbureau";
    for (const [materiaal, delen] of bundels) {
      const vorm = mergeGeometries(delen);
      const mesh = new T.Mesh(vorm, materiaal);
      mesh.name = materiaal.name;
      mesh.castShadow = !materiaal.transparent && !materiaal.isMeshBasicMaterial;
      mesh.receiveShadow = mesh.castShadow;
      groep.add(mesh);
      for (const geo of delen) geo.dispose();
    }
    bundels.clear();
    return groep;
  }
  return { plaats, deel, blok, staaf, ellips, snoer, vlak, draaiwerk, bundel };
}

export function kaart(breedte, hoogte, teken) {
  const canvas = document.createElement("canvas");
  canvas.width = breedte;
  canvas.height = hoogte;
  teken(canvas.getContext("2d"));
  const kaart = new T.CanvasTexture(canvas);
  kaart.colorSpace = T.SRGBColorSpace;
  kaart.anisotropy = 4;
  return kaart;
}

// Werklicht op de metalen onderdelen. Het profiel van de tafellampen
// wordt in lokale coördinaten berekend en verschuift mee met het oog.
function metaal(materiaal) {
  materiaal.onBeforeCompile = (shader) => {
    const basis = "varying vec3 vBlad, vOog, vNormaal;\n";
    shader.vertexShader =
      basis +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      vBlad=position;
      vNormaal=normal;
      vOog=-(modelViewMatrix[3].xyz*mat3(modelViewMatrix))-position;`,
      );
    shader.fragmentShader =
      basis +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 p=vBlad;
        vec3 licht=vec3(sign(p.x)*1.298,1.168,-.263)-p;
        vec3 n=normalize(vNormaal);
        vec3 spiegel=reflect(-normalize(vOog),n);
        vec3 richting=normalize(licht);
        float glans=pow(max(0.,dot(richting,spiegel)),18.);
        float diffuus=max(0.,dot(richting,n));
        float plas=exp(-dot(licht,licht)*3.2);
        float bodem=1.-smoothstep(.0,.051,abs(p.y-.76));
        outgoingLight+=plas*vec3(1.,.51,.19)*(.49*diffuus*diffuseColor.rgb+glans*1.04);
        // Langs de gefreesde randen tekenen zich de smalle vensterstijlen af.
        float raam=min(abs(abs(spiegel.x)-.27),abs(abs(spiegel.z)-.42));
        float streep=1.-smoothstep(.0,.176,raam);
        outgoingLight+=diffuseColor.rgb*(vec3(.83,.895,1.)*.25*streep*streep+.103)
          *(1.-abs(spiegel.y));
        outgoingLight*=1.-.53*bodem;
        #include <opaque_fragment>`,
      );
  };
  return materiaal;
}

export function maakStoffen(hout) {
  function standaard(name, metalness, roughness, opties) {
    return new T.MeshStandardMaterial({ name, metalness, roughness, vertexColors: true, ...opties });
  }
  const lamp = new T.MeshBasicMaterial({
    name: "Lichtbronnen",
    color: new T.Color(4.6, 3.55, 2.6),
    vertexColors: true,
  });
  const contact = new T.MeshBasicMaterial({
    name: "Contactschaduw",
    color: 0x000000,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    map: kaart(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
      g.addColorStop(0, "rgba(0,0,0,.91)");
      g.addColorStop(0.46, "rgba(0,0,0,.69)");
      g.addColorStop(0.67, "rgba(0,0,0,.34)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
  });
  const mat = standaard("Leer", 0.03, 0.68);
  const nerf = kaart(256, 256, (c) => {
    const v = c.createImageData(256, 256);
    let s = 593;
    for (let i = 0; i < v.data.length; i += 4) {
      s = (s * 48271) % 2147483647;
      v.data.fill(174 + (s / 2147483647) * 68, i, i + 3);
      v.data[i + 3] = 255;
    }
    c.putImageData(v, 0, 0);
  });
  nerf.wrapS = nerf.wrapT = T.RepeatWrapping;
  nerf.repeat.set(3.4, 1.5);
  mat.bumpMap = nerf;
  mat.bumpScale = 0.00031;
  mat.roughnessMap = nerf;
  const fineer = standaard("Gerookt notenhout", 0.24, 0.325, { map: hout, bumpMap: hout, bumpScale: 0.0026 });
  // Geometrie in het assenstelsel van het bureau. Het licht van de twee
  // schemerlampen en de LED-groef volgt de meubels bij verplaatsing.
  fineer.onBeforeCompile = (shader) => {
    const maten = "varying vec3 vBlad; varying vec3 vOog;\n";
    shader.vertexShader =
      maten +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      vBlad=position;
      vOog=-(modelViewMatrix[3].xyz*mat3(modelViewMatrix))-position;`,
      );
    shader.fragmentShader =
      maten +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 p=vBlad;
        vec3 amber=vec3(1.,.51,.185);
        float naad=exp(-abs(.697-p.y)*42.)*smoothstep(.42,.51,abs(p.z))*step(p.y,.7);
        float scherm=(1.-smoothstep(.0,1.34,abs(p.x)))*.01;
        float nerf=texture2D(map,vMapUv*vec2(2.2,3.8)).r;
        outgoingLight*=.62+nerf*.57;
        outgoingLight+=amber*naad*(.136+1.6*diffuseColor.rgb);
        if (p.y>.752){
          // De politoer op het blad geeft een brede reflectie bij strijklicht.
          vec3 spiegel=reflect(-normalize(vOog),vec3(0.,1.,0.));
          vec3 licht=vec3(sign(p.x)*1.298,1.168,-.263)-p;
          float d=dot(licht.xz,licht.xz);
          float glans=pow(max(0.,dot(spiegel,normalize(licht))),38.);
          float plas=exp(-d*6.8);
          outgoingLight+=(.27+1.37*nerf)*(
            amber*(plas*(.065+diffuseColor.rgb*2.7)+glans*.32)
            +vec3(.46,.60,1.)*scherm*exp(-abs(p.z)*12.)
          );
          outgoingLight*=1.-.36*(1.-smoothstep(.0,.48,abs(p.z+.046)))*(1.-smoothstep(.78,.97,abs(p.x)));
        }
        #include <opaque_fragment>`,
      );
  };
  return {
    contact,
    lamp,
    mat,
    fineer,
    zilver: metaal(standaard("Gefreesd aluminium", 0.77, 0.265)),
    staal: metaal(standaard("Gepolijst staal", 0.89, 0.16)),
    lak: standaard("Gepoedercoat grafiet", 0.35, 0.35),
    rubber: standaard("Rubber", 0.03, 0.66),
    messing: metaal(standaard("Geborsteld messing", 0.86, 0.22)),
  };
}
