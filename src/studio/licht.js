import * as T from "three";
import { uitbouw } from "./route.js";

// Lineaire luminantie van de daklichten, bruggen en wandarmaturen voor
// metalen. De motor berekent hieruit één voorgefilterde reflectiekaart.
function reflecties() {
  const breed = 1024,
    hoog = 512;
  const pixels = new Uint16Array(breed * hoog * 4);
  for (let v = 0; v < hoog; v++) {
    const a = ((v + 0.5) / hoog - 0.5) * Math.PI;
    const y = Math.sin(a);
    for (let u = 0; u < breed; u++) {
      const b = ((u + 0.5) / breed - 0.5) * 2 * Math.PI;
      const x = Math.cos(b) * Math.cos(a),
        z = Math.sin(b) * Math.cos(a);
      const afstand = 10 / Math.max(0.001, Math.abs(x), Math.abs(z));
      const schot = afstand * y;
      const as = afstand * (Math.abs(x) > Math.abs(z) ? z : x);
      const dakX = (9 * x) / y,
        dakZ = (9 * z) / y;
      let hemel = 0.015 + 0.03 * Math.max(0, y),
        warm = 0;
      if (y > 0 && Math.abs(dakX) < 10 && Math.abs(dakZ) < 12) {
        if (
          Math.abs(Math.cos(dakX * 0.75)) > 0.68 &&
          Math.abs(Math.sin(dakZ * 1.6)) > 0.16
        ) {
          hemel += 2.1 + 1.6 * Math.cos(dakZ * 0.3);
        } else hemel += 0.04;
        if (Math.abs(Math.abs(dakX) - 7) < 0.13) warm = 13;
      } else if (
        schot > 4.5 &&
        schot < 8.5 &&
        Math.abs(Math.cos(as * 2.7)) > 0.23 &&
        Math.abs(Math.sin(schot * 2.8)) > 0.11
      ) {
        hemel += 0.78;
      } else if (schot > -0.5 && schot < 4.2 && Math.abs(as % 3.2) < 0.073) {
        warm = 6;
      } else if (Math.abs(schot - 3) < 0.055 || Math.abs(schot - 0.9) < 0.073)
        warm = 3.8;
      if (schot < -0.8) hemel = 0.037;
      const i = 4 * (u + v * breed);
      pixels[i] = T.DataUtils.toHalfFloat(0.74 * hemel + warm);
      pixels[i + 1] = T.DataUtils.toHalfFloat(0.845 * hemel + 0.59 * warm);
      pixels[i + 2] = T.DataUtils.toHalfFloat(hemel + 0.28 * warm);
      pixels[i + 3] = 15360;
    }
  }
  const kaart = new T.DataTexture(
    pixels,
    breed,
    hoog,
    T.RGBAFormat,
    T.HalfFloatType,
  );
  kaart.mapping = T.EquirectangularReflectionMapping;
  kaart.needsUpdate = true;
  return kaart;
}

export function installatie(ruimte, groep, renderer) {
  ruimte.environment = reflecties();
  ruimte.background = new T.Color(0x10141b);
  ruimte.fog = new T.FogExp2(0x48515e, 0.015);
  groep.add(new T.HemisphereLight(0xd2dcf4, 0xffcf9a, 0.18));
  const zon = new T.DirectionalLight(0xfff5e5, 0.94);
  zon.position.set(6, 14, 4);
  zon.castShadow = true;
  Object.assign(zon.shadow.camera, {
    left: -14,
    right: 14,
    top: 15,
    bottom: -15,
    near: 0.1,
    far: 38,
  });
  zon.shadow.mapSize.set(2048, 2048);
  zon.shadow.bias = -0.00015;
  zon.shadow.normalBias = 0.014;
  zon.shadow.autoUpdate = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = 2;
  groep.add(zon, zon.target);
  const punt = (x, y, z, kleur, sterkte, bereik) => {
    const lamp = new T.PointLight(kleur, sterkte, bereik, 2);
    lamp.position.set(x, y, z);
    groep.add(lamp);
  };
  punt(0, 2.4, -3.88, 0xffad6b, 4, 5);
  for (const s of [-1, 1]) punt(s * 4.11, 1.62, -5.11, 0xc0e2ff, 4.6, 4);
  punt(-8.72 - uitbouw, 2.86, 1.6, 0xffb875, 9, 5.3);
  punt(8.72 + uitbouw, 3.12, 1, 0xffdab1, 9, 5.3);
  // Zacht strijklicht over de kuip en een koel tegenlicht vanaf de gym.
  punt(1.7, 2.7, 6.17, 0xfaf8f5, 3.65, 4.5);
  punt(5.1, 2.21, 3.8, 0xe2edff, 4.8, 3.87);
  return () => {
    zon.shadow.needsUpdate = true;
  };
}

export function atmosfeer(groep) {
  const aantal = 1200;
  let zaad = 197;
  const toeval = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  const positie = new Float32Array(aantal * 3);
  for (let i = 0; i < positie.length; i += 3) {
    positie[i] = toeval() * 18 - 9;
    positie[i + 1] = toeval() * 8;
    positie[i + 2] = toeval() * 20 - 8;
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(positie, 3));
  const tijd = { value: 0 };
  const stof = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { tijd },
      vertexShader: `
      uniform float tijd;
      varying float glans;
      void main(){
        vec3 p=position+.13*sin(position.zxy+vec3(.28,.64,.31)*tijd);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(7./length(v.xyz),1.,4.);
        glans=.105*(.56+.44*sin(position.x*46.+tijd));
      }`,
      fragmentShader: `varying float glans;
      void main(){gl_FragColor=vec4(1.,.91,.73,glans*(1.-2.*length(gl_PointCoord-.5)));}`,
    }),
  );
  groep.add(stof);
  // Doorsneden loodrecht op het invallende licht. Omdat het volume uit
  // meerdere dunne lagen bestaat blijft de schacht rondom zichtbaar.
  const punten = [],
    uv = [],
    index = [];
  for (const z of [-5, 1.25, 7.55])
    for (const x of [-4, 0, 4]) {
      for (let i = 0; i < 17; i++) {
        const v = i / 16 - 0.5;
        const p = punten.length / 3;
        for (const h of [0, 1])
          for (const links of [-1, 1]) {
            punten.push(
              x - (1 - h) * 4.85 + links * (1.9 - 0.94 * h),
              0.27 + 10.38 * h,
              z - (1 - h) * 3.1 + v * (4.4 - 1.6 * h),
            );
            uv.push(links * 0.5 + 0.5, h);
          }
        index.push(p, p + 1, p + 3, p, p + 3, p + 2);
      }
    }
  const stralen = new T.BufferGeometry();
  stralen.setAttribute("position", new T.Float32BufferAttribute(punten, 3));
  stralen.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  stralen.setIndex(index);
  const licht = new T.Mesh(
    stralen,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: `varying vec2 v; varying vec3 p;
      void main(){ v=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;varying vec3 p;
      void main(){
        float langeAs=abs(dot(normalize(cameraPosition-p),normalize(vec3(-.2,.35,1.))));
        float r=.36+.64*pow(sin(v.x*12.566),2.);
        float g=pow(4.*v.x*(1.-v.x),1.7)*smoothstep(.0,.73,v.y)*(.24+.76*v.y);
        g*=r*(.73+.27*cos(v.x*69.))*smoothstep(.0,2.,length(cameraPosition-p));
        gl_FragColor=vec4(.71,.81,1.,.024*g*langeAs);
      }`,
    }),
  );
  licht.renderOrder = 3;
  groep.add(licht);
  return (t) => {
    tijd.value = t;
  };
}
