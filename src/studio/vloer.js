import * as T from "three";
import { vakken, stap, uitbouw, eersteAs } from "./route.js";
import { tekenSpiegel } from "./venster.js";

// Een gespiegelde camera ziet de echte hal, inclusief de schetskamer
// en alle vitrines. Alleen de vloer zelf ontbreekt in die tweede gezichtslijn.
export function gietvloer(ruimte, groep, renderer, beton) {
  const doel = new T.WebGLRenderTarget(800, 500, {
    type: T.HalfFloatType,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  });
  const spiegel = new T.PerspectiveCamera();
  const beeld = new T.Scene();
  beeld.matrixWorldAutoUpdate = false;
  const projectie = new T.Matrix4();
  const mat = new T.ShaderMaterial({
    uniforms: {
      maat: { value: new T.Vector4(uitbouw, eersteAs, stap, vakken[0].z) },
      uitersten: { value: new T.Vector2(-vakken[0].x, vakken.at(-1).x) },
      spiegeling: { value: doel.texture },
      beton: { value: beton },
      projectie: { value: projectie },
    },
    vertexShader: `
      uniform mat4 projectie;
      varying vec4 vStraal;
      varying vec3 vWereld;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        vWereld=p.xyz;
        vStraal=projectie*p;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      uniform vec4 maat;
      uniform vec2 uitersten;
      uniform sampler2D spiegeling;
      uniform sampler2D beton;
      varying vec4 vStraal;
      varying vec3 vWereld;
      float vlak(vec2 p,vec2 maat,float r){
        vec2 q=abs(p)-maat;
        vec2 f=max(q,0.)/r;
        return exp(-dot(f,f));
      }
      vec2 draai(vec2 pos,float a){
        return mat2(cos(a),-sin(a),sin(a),cos(a))*pos;
      }
      void main(){
        vec2 p=vWereld.xz;
        vec3 kijk=normalize(cameraPosition-vWereld);
        vec2 uv=p/5.6;
        float g=texture2D(beton,uv).r;
        vec2 nerf=texture2D(beton,p*.52).gr;
        vec2 fijn=texture2D(beton,p*2.7).bg;
        vec2 hobbel=vec2(dFdx(g),dFdy(g))*1.6+nerf+fijn*.38-vec2(.34,.44);
        vec2 voeg=abs(fract(p/2.8+.5)-.5);
        float naad=1.-smoothstep(.0007,.0016+fwidth(voeg.x),min(voeg.x,voeg.y));
        vec2 st=vStraal.xy/vStraal.w*.5+.5+hobbel*vec2(.006,.026);
        float glans=pow(1.-kijk.y,3.);
        float grof=clamp(.65+nerf.g-g*.7,.35,1.);
        float lod=grof*(1.15+.68*glans);
        vec3 reflectie=textureLod(spiegeling,st,lod).rgb*.44;
        for(int i=1;i<=3;i++){
          vec2 offset=vec2(0.,float(i))*(.0011+.0048*glans)*grof;
          reflectie+=(textureLod(spiegeling,st-offset,lod+.4).rgb+textureLod(spiegeling,st+offset,lod+.4).rgb)*.0933;
        }
        float licht=.32+.46*vlak(p-vec2(.2,3.8),vec2(4.,4.7),3.);
        // Gebroken daglicht, met dwarsliggers van de bovenlichten.
        vec2 zon=draai(p,.23);
        float strook=abs(mod(zon.x+.3,4.)-2.);
        licht+=.85*smoothstep(.88,1.58,strook)*(.08+.92*smoothstep(.0,.32,abs(sin(zon.y*1.35))))*vlak(p,vec2(5.,6.),2.);
        licht+=.9*vlak(p-vec2(0.,-4.3),vec2(1.7,.3),1.2);
        vec3 basis=vec3(.103,.109,.115)*(.024+g*.63+nerf.g*.24)*licht;
        basis*=clamp(.05+2.32*fijn.x+1.05*nerf.g,.33,1.65);
        float lijn=abs(abs(p.x)-1.21);
        float ader=(1.-smoothstep(.007,.012+fwidth(lijn),lijn))*smoothstep(-4.15,-3.95,p.y);
        basis+=vec3(.68,.335,.12)*(.47*ader+.032*exp(-lijn*32.)*step(-4.,p.y));
        // Contactstrepen in de lokale lengterichting van de twee modellen.
        vec2 autoPos=draai(p-vec2(-3.38,4.87),1.4);
        float schaduw=1.-.94*vlak(autoPos,vec2(1.82,.74),.35);
        schaduw*=1.-.87*vlak(abs(autoPos)-vec2(1.47,.778),vec2(.13,.113),.13);
        vec2 motorPos=draai(p-vec2(3.38,4.87),.99);
        schaduw*=1.-.79*vlak(motorPos,vec2(.56,.124),.27);
        schaduw*=1.-.96*vlak(abs(motorPos)-vec2(.711,0.),vec2(.062,.041),.08);
        for(int i=0;i<2;i++){
          float s=float(i)*2.-1.;
          schaduw*=1.-.75*vlak(p-vec2(s*(8.8+maat.x),1.3),vec2(1.85,3.52),.6);
          schaduw*=1.-.55*vlak(p-vec2(s*(8.3+maat.x),-4.8),vec2(1.,1.8),.6);
        }
        schaduw*=1.-.94*vlak(p-vec2(0.,-4.3),vec2(2.,.4),.45);
        // Exact de dichtstbijzijnde voet, ook bij een oneven verdeling.
        float einde=p.x<0.?uitersten.x:uitersten.y;
        float asX=maat.y+maat.z*round((abs(p.x)-maat.y)/maat.z);
        vec2 voet=vec2(abs(p.x)-clamp(asX,maat.y,einde),p.y-maat.w);
        schaduw*=1.-.94*vlak(voet,vec2(.04),.82);
        // Matte zone rond het keramiek houdt de galerijtekst leesbaar.
        reflectie*=1.-.71*vlak(voet,vec2(.75,1.58),.83);
        schaduw*=smoothstep(.0,1.5,min(11.55+maat.x-abs(p.x),12.8-abs(p.y-1.8)))*.8+.2;
        vec3 kleur=basis*schaduw+reflectie*(.24+.52*glans)*(.16+g+nerf.x+fijn.x)*(.68+.32*schaduw);
        gl_FragColor=vec4(kleur*(1.-naad*.66),1.);
      }`,
  });
  mat.onBuild = () => {};
  const vlak = new T.Mesh(new T.PlaneGeometry(23.2 + uitbouw * 2, 25.8), mat);
  vlak.name = "Gevlinderd beton";
  vlak.position.z = 1.8;
  vlak.rotation.x = -Math.PI / 2;
  ruimte.add(vlak);
  const richting = new T.Vector3();
  const vorige = new T.Matrix4();
  let toen = 0;
  return (camera, tijd) => {
    if (vorige.equals(camera.matrixWorld) && tijd - toen < 0.067) return;
    toen = tijd;
    vorige.copy(camera.matrixWorld);
    const breedte = Math.min(1152, Math.round(innerWidth * 0.67));
    const hoogte = Math.min(800, Math.round(breedte / camera.aspect));
    if (doel.width !== breedte || doel.height !== hoogte)
      doel.setSize(breedte, hoogte);
    spiegel.position.copy(camera.position);
    spiegel.position.y *= -1;
    camera.getWorldDirection(richting);
    richting.y *= -1;
    spiegel.up.copy(camera.up);
    spiegel.up.y *= -1;
    spiegel.lookAt(richting.add(spiegel.position));
    spiegel.projectionMatrix.copy(camera.projectionMatrix);
    spiegel.updateMatrixWorld(true);
    projectie.multiplyMatrices(
      spiegel.projectionMatrix,
      spiegel.matrixWorldInverse,
    );
    beeld.environment = ruimte.environment;
    beeld.fog = ruimte.fog;
    beeld.background = ruimte.background;
    // De deeltjes voeren bij elke renderbeurt een simulatiestap uit.
    // De dichte delen spiegelen in het beton. De transparante lichtbundels
    // en de tweede laag glas zouden het licht nogmaals optellen.
    beeld.children = ruimte.children.filter(
      (d) => d === groep || d.name === "Armatuur",
    );
    tekenSpiegel(renderer, doel, beeld, spiegel);
  };
}
