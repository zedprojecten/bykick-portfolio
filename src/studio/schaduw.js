import * as T from "three";

// Gebruik het dieptebeeld van dezelfde renderbeurt. Elke pixel zoekt
// rondom een tastpunt op het oppervlak naar nabije afscherming.
export function dieptelicht(ruimte) {
  const stap = ruimte.___composerPass;
  const mat = stap.material;
  const u = mat.uniforms;
  for (const doel of [
    ruimte.composer.readBuffer,
    ruimte.composer.writeBuffer,
  ]) {
    if (doel.depthTexture) continue;
    doel.dispose();
    doel.depthBuffer = true;
    doel.depthTexture = new T.DepthTexture(
      doel.width,
      doel.height,
      T.UnsignedIntType,
    );
  }
  u.tZ = { value: null };
  u.zicht = { value: new T.Vector2() };
  u.galerij = { value: 0 };
  const echt = stap.render.bind(stap);
  stap.render = (renderer, doel, bron, ...rest) => {
    u.tZ.value = bron.depthTexture;
    const lens = ruimte.camera.projectionMatrix.elements;
    u.zicht.value.set(1 / lens[0], 1 / lens[5]);
    echt(renderer, doel, bron, ...rest);
  };
  mat.fragmentShader = mat.fragmentShader.replace(
    "uniform sampler2D tScroll;",
    `
    uniform sampler2D tScroll;
    uniform sampler2D tZ;
    uniform vec2 zicht;
    uniform float galerij;
    vec3 punt(vec2 coord){
      float z=texture2D(tZ,coord).r;
      float d=(.035*90.)/(90.-z*(90.-.035));
      return vec3((2.*coord-1.)*zicht,-1.)*d;
    }
    float schaduw(vec2 uv,vec2 toeval){
      vec3 p=punt(uv);
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec3 n=normalize(cross(dx,dy));
      vec2 as=vec2(cos(toeval.x*6.283),sin(toeval.x*6.283));
      float ao=0.;
      // Houd de contactschaduw lokaal wanneer de camera inzoomt.
      float straal=clamp(-p.z*min(.14,.34*min(zicht.x,zicht.y)),.16,1.05);
      for(int i=0;i<14;i++){
        float f=(float(i)+.5+toeval.y)/14.;
        vec2 st=uv+as*(.03+.97*f*f)*straal/(-2.*p.z*zicht);
        vec3 verschil=punt(st)-p;
        float len=max(.00001,length(verschil));
        ao+=max(dot(verschil,n)/len-.083,0.)*(1.-smoothstep(.0,straal,len));
        as=mat2(-.73737,.67549,-.67549,-.73737)*as;
      }
      return exp(-ao*.49);
    }`,
  );
  mat.fragmentShader = mat.fragmentShader.replace(
    "vec3 sceneColor = scene;",
    `
    float occlusie=schaduw(uv,noise.xy);
    vec2 rand=abs(uv-.5);
    float vignet=1.-.94*dot(rand,rand);
    // Filmische curve, diepe schaduw onder de galerij en koel strooilicht.
    vec3 basis=scene*mix(.10,1.,occlusie);
    basis*=mix(.71,1.,smoothstep(.0,.13,length(basis)));
    vec3 kleur=pow(max(vec3(.0),basis),vec3(1.09,1.089,1.075));
    kleur=1.19*kleur/(.99+max(vec3(0.),kleur-.2)*.79);
    vec3 sceneColor=mix(kleur*vignet,scene,galerij*.77);
  `,
  );
  mat.needsUpdate = true;
}
