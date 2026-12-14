import * as T from "three";

export function venster() {
  const materiaal = new T.ShaderMaterial({
    uniforms: { hal: { value: null }, spiegel: { value: new T.Matrix4() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
    uniform mat4 spiegel;
    varying vec4 vStraal;
    varying vec3 vP;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      vP=p.xyz;
      vStraal=spiegel*p;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader: `
    uniform sampler2D hal;
    varying vec4 vStraal;
    varying vec3 vP;
    void main(){
      vec3 blik=normalize(cameraPosition-vP);
      vec2 uv=.5+.5*vStraal.xy/vStraal.w;
      vec3 schijn=texture2D(hal,uv).rgb*.84+texture2D(hal,uv+vec2(.002,-.0017)).rgb*.16;
      // Een snelle draai kan de vorige spiegelprojectie even verlaten.
      vec2 randUV=abs(uv-.5);
      schijn*=1.-smoothstep(.48,.50,max(randUV.x,randUV.y));
      float reflectie=.118+.69*pow(1.-clamp(blik.z,0.,1.),4.);
      float snede=abs(abs(vP.x)-.879);
      float rand=.23*exp(-175.*snede);
      float band=1.-smoothstep(.003,.005+fwidth(vP.y),abs(abs(vP.y-1.42)-.014));
      float satijn=band*.25*(1.-smoothstep(.049,.061,abs(mod(vP.x,.163)-.0815)));
      gl_FragColor=vec4(schijn*vec3(.82,.93,1.)+vec3(.035,.073,.092)+satijn,reflectie+rand+satijn);
    }`,
  });
  const glas = new T.Mesh(new T.PlaneGeometry(4.09, 3.722), materiaal);
  glas.name = "Glazen pui";
  glas.position.y = 2.27;
  glas.renderOrder = 8;
  return glas;
}

// Spiegel de hal in het glas. De schuine nabijgrens ligt op de ruit zelf,
// zodat het atelier en de achterwand nooit voor de spiegelcamera staan.
export function reflecteer(ruimte, groep, renderer, kamer) {
  const glas = kamer.getObjectByName("Glazen pui");
  const doel = new T.WebGLRenderTarget(640, 448, { type: T.HalfFloatType });
  const camera = new T.PerspectiveCamera(),
    hal = new T.Scene();
  const blik = new T.Vector3(),
    snede = new T.Plane(),
    vlak = new T.Vector4(),
    hoek = new T.Vector4();
  const vorige = new T.Matrix4(),
    frustum = new T.Frustum(),
    projectie = new T.Matrix4();
  const u = glas.material.uniforms;
  u.hal.value = doel.texture;
  hal.matrixWorldAutoUpdate = false;
  hal.background = ruimte.background;
  hal.environment = ruimte.environment;
  hal.fog = ruimte.fog;
  hal.children = [groep];
  let laatst = -1;
  return (oog, tijd) => {
    if (tijd - laatst < 0.033) return;
    projectie.multiplyMatrices(oog.projectionMatrix, oog.matrixWorldInverse);
    if (vorige.equals(projectie)) return;
    if (!frustum.setFromProjectionMatrix(projectie).intersectsObject(glas))
      return;
    vorige.copy(projectie);
    laatst = tijd;
    const z = kamer.position.z;
    camera.position.copy(oog.position);
    camera.position.z = 2 * z - oog.position.z;
    oog.getWorldDirection(blik);
    blik.z *= -1;
    camera.up.copy(oog.up);
    camera.up.z *= -1;
    camera.lookAt(blik.add(camera.position));
    camera.updateMatrixWorld(true);
    const p = camera.projectionMatrix.copy(oog.projectionMatrix);
    u.spiegel.value.multiplyMatrices(p, camera.matrixWorldInverse);
    snede
      .setComponents(0, 0, 1, -z - 0.01)
      .applyMatrix4(camera.matrixWorldInverse);
    vlak.set(...snede.normal.toArray(), snede.constant);
    hoek
      .set(Math.sign(vlak.x), Math.sign(vlak.y), 1, 1)
      .applyMatrix4(oog.projectionMatrixInverse);
    vlak.multiplyScalar(2 / vlak.dot(hoek));
    p.elements[2] = vlak.x;
    p.elements[6] = vlak.y;
    p.elements[10] = vlak.z + 1;
    p.elements[14] = vlak.w;
    kamer.visible = false;
    try {
      tekenSpiegel(renderer, doel, hal, camera);
    } finally {
      kamer.visible = true;
    }
  };
}

export function tekenSpiegel(renderer, doel, beeld, spiegel) {
  const oud = renderer.getRenderTarget();
  const wissen = renderer.autoClear;
  const schaduw = renderer.shadowMap.enabled;
  try {
    renderer.shadowMap.enabled = false;
    renderer.autoClear = true;
    renderer.setRenderTarget(doel);
    renderer.render(beeld, spiegel);
  } finally {
    renderer.autoClear = wissen;
    renderer.shadowMap.enabled = schaduw;
    renderer.setRenderTarget(oud);
  }
}
