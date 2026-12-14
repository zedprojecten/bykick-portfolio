// Eén paar optische velden per kolom. Elk veld heeft dezelfde shader,
// tijd en driehoekstextuur als het oorspronkelijke veld van Concept Ice.
const glans = `
varying vec3 vNormaal,vOog;
varying vec2 vUv;
varying float vDek;
void main(){
 vNormaal=normalMatrix*normal;
 vDek=abs(normal.y);
 vec4 v=modelViewMatrix*vec4(position,1.);
 vOog=-v.xyz;
 vUv=uv;
 gl_Position=projectionMatrix*v;
}`;
const glas = `
varying vec3 vNormaal,vOog;
varying vec2 vUv;
varying float vDek;
uniform float uTijd,uKeuze,uSchijf,uFase;
const float tau=6.2831853;
void main(){
 vec3 n=normalize(vNormaal);
 vec3 blik=normalize(vOog);
 float hoek=clamp(dot(n,blik),0.,1.);
 float rand=pow(1.-hoek,3.);
 vec3 r=reflect(-blik,n);
 float y=vUv.y;
 float streep=exp(-116.*abs(r.x-.71-.11*r.y));
 float fijn=exp(-331.*abs(r.x-.77-.11*r.y));
 float zijkant=exp(-57.*abs(r.x+.75-.14*r.y));
 vec3 licht=vec3(.86,.931,1.);
 float rib=abs(y-.5);
 float t=uTijd+uFase;
 float pols=.84+.16*sin(t*1.72)+.055*sin(t*4.85);
 float sterkte=(.62+.38*uKeuze)*pols;
 float spiegel=.31+.23*sin(r.x*12.+t*.39);
 if(uSchijf<.5){
    float schijn=.072*streep+.035*fijn+.046*zijkant;
    float fresnel=.007+rand*.46;
    float lijn=1.-smoothstep(.0,.004,abs(rib-.478));
    float fijn2=1.-smoothstep(.0,.002,abs(rib-.47));
    float glans=(.34*lijn+.26*fijn2+.05*exp(-92.*abs(rib-.47)))*(.68+spiegel);
    float inkt=step(.992,fract(vUv.x*100.))*smoothstep(.399,.455,rib);
    float a=schijn+fresnel+glans+inkt*.25;
    gl_FragColor=vec4(licht*1.35,clamp(a,0.,1.));
 }else if(uSchijf>2.5){
    // Zacht uitwaaierend licht en fijne lichtsporen langs het glas.
    float h=abs(y-.5)*2.;
    float hoekX=vUv.x*tau;
    float golf=.5+.5*cos(hoekX*7.+t*.85+sin(hoekX*3.-t)*2.);
    float dun=pow(max(.0,.5+.5*sin(hoekX*67.+sin(hoekX*23.)*4.-t*.21)),10.);
    float ruis=pow(max(.0,.5+.5*sin(hoekX*119.+sin(hoekX*43.+t))),5.);
    float aura=exp(-h*4.3)*(.10+.24*golf)+.49*exp(-h*31.);
    aura+=(dun*.20+ruis*.14)*pow(max(0.,golf),1.3)*exp(-h*3.6);
    aura*=sterkte*(1.-smoothstep(.38,1.,h))*(.52+.48*hoek);
    gl_FragColor=vec4(vec3(.87,.968,1.10),aura);
 }else{
    float spikkel=fract(sin(dot(floor(gl_FragCoord.xy),vec2(.04532,1.933)))*1306.1);
    float chroom=.035+streep*.78+fijn*.48+zijkant*.6+rand*.46+.23*spiegel;
    chroom*=.56+.44*cos(y*18.);
    float led=exp(-35.*abs(y-.51));
    vec3 kleur=vec3(.012,.017,.024)+licht*chroom+vec3(.013)*spikkel;
    kleur+=led*vec3(.81,1.03,1.43)*1.62*sterkte;
    kleur+=licht*(.45*exp(-29.*abs(y-.11))+.35*exp(-34.*abs(y-.87)));
    if(vDek>.9){
      float straal=length(vUv-.5)*2.;
      kleur=licht*(.12+sterkte*(.69*exp(-4.*straal)+1.2*exp(-45.*abs(straal-.86))+.39*exp(-190.*abs(straal-.94))));
    }
    if(uSchijf>1.5){
       // Satijnwit keramiek met een fijne verticale groef en verzonken voet.
       float groef=smoothstep(.57,.98,.5+.5*cos(vUv.x*tau*152.));
       float lichtval=.41+.28*hoek+.09*cos(r.x*7.)+.12*spiegel;
       kleur=vec3(.77,.83,.88)*lichtval*(1.-.24*groef)+.016*spikkel;
       kleur*=.57+.43*smoothstep(.07,.62,y);
       kleur*=1.-.37*exp(-18.*(1.-y));
       if(y<.108)kleur=vec3(.012,.014,.017)+licht*chroom*.21;
       kleur+=licht*.64*sterkte*exp(-120.*abs(y-.118));
       kleur+=licht*sterkte*.39*groef*pow(.5+.5*cos(5.2*y-4.1*t+vUv.x*tau*3.),4.);
       if(vDek>.9)kleur=licht*.39;
    }
    gl_FragColor=vec4(kleur,1.);
 }
}`;

// Drie open delen van dezelfde lichtkolom. De hoogte in wereldmeters
// houdt de fase van elke impuls gelijk aan weerszijden van het beslag.
const stroom = `
uniform float uTijd,uFase,uSchijf;
varying vec3 vNormaal,vOog;
varying float vAs,vHoogte;
void main(){
 float h=position.y+modelMatrix[3].y;
 float t=uTijd+uFase;
 vec3 p=position;
 // In de hals trekt de bundel tussen de magnetische ringen samen.
 float boog=4.*uv.y*(1.-uv.y);
 float slag=.004*sin(39.*t+14.*h)+.003*cos(h*27.-t*33.);
 float hals=uSchijf==5.?1.-.55*boog:1.;
 p.xz*=hals+slag;
 vec4 v=modelViewMatrix*vec4(p,1.);
 vOog=-v.xyz;
 vNormaal=normalMatrix*normal;
 vAs=uv.x*6.2831853;
 vHoogte=h;
 gl_Position=projectionMatrix*v;
}`;
const energie = `
uniform float uTijd,uKeuze,uFase,uSchijf;
varying vec3 vNormaal,vOog;
varying float vAs,vHoogte;
float bundel(float fase,float breedte){
 float d=abs(fract(fase)-.5);
 float aa=max(fwidth(fase),.0001);
 return (1.-smoothstep(breedte*.29,breedte+aa,d))*breedte/(breedte+.56*aa);
}
void main(){
 float t=uTijd+uFase,h=vHoogte,a=vAs;
 float hoek=clamp(dot(normalize(vNormaal),normalize(vOog)),0.,1.);
 float rand=pow(1.-hoek,1.7);
 float trilling=.917+.046*sin(t*34.+h*11.)+.037*sin(t*23.-a*5.);
 float golf=h*.58-t*.81;
 float vlaag=.5+.5*cos(golf*6.2831853);
 float pols=pow(vlaag,8.);
 float draai=a+.29*sin(2.9*h-1.6*t)+.042*sin(11.*h+t*7.)+.013*cos(t*26.+h*21.);
 float aders=0.;
 for(int i=0;i<3;i++){
   float n=float(i);
   float vezel=draai*(11.+n*9.)+sin(a*(5.+n*2.)-t)*1.6+sin(golf*7.+a*(n+2.))*.89+h*(2.5-n*6.)+t*(n-1.)*1.6;
   float golfje=.5+.5*cos(a*(7.+n)+h*4.3-t*(6.+n));
   aders+=bundel(vezel*.159155,.023+n*.005)*(.08+.98*pow(golfje,3.));
 }
 float mist=.5+.5*cos(6.*draai+3.1*h-1.74*t);
 float flits=bundel(golf+.034*sin(3.*a+t*1.26),.018);
 float dauw=.23*mist*mist+.33*pols+.64*flits+.23*rand+.081;
 float intensiteit=(dauw+aders*1.14)*trilling;
 float pool=min(abs(h-.572),abs(h-2.388));
 if(uSchijf==4.){
   // In het midden blijft de baan van de interactieve deeltjes vrij.
   float venster=.021+.48*rand+.56*exp(-pool*6.6);
   intensiteit*=venster;
   intensiteit+=.34*exp(-pool*32.)*(.4+pols);
 }else if(uSchijf==5.){
   intensiteit*=.88+.77*rand;
   intensiteit+=.43*exp(-12.*min(abs(h-2.65),abs(h-4.)));
 }else{
   intensiteit*=.42;
 }
 vec3 wit=mix(vec3(.71,.855,1.),vec3(1.,.992,.98),smoothstep(.0,.68,intensiteit));
 gl_FragColor=vec4(wit*(.84+.51*uKeuze),intensiteit);
}`;

export function vitrine(ruimte, { Mesh, Materiaal, Cilinder }, tijd, vakken) {
  const origineel = ruimte.forcefield.mesh;
  origineel.material.depthWrite = false;
  origineel.material.uniforms.uAlpha.value = 1;
  const vormen = new Map();
  const knoppen = vakken.map(({ x, y, z, schaal: s }, i) => {
    const keuze = { value: 0 };
    const materialen = new Map();
    function mantel(soort, hoogte, straal, dikte, onder = straal) {
      const schijf = soort === 1 || soort === 2;
      const isStroom = soort >= 4;
      const sleutel = [straal, onder, dikte, schijf, isStroom].join(",");
      if (!vormen.has(sleutel))
        vormen.set(
          sleutel,
          new Cilinder(straal, onder, dikte, 96, isStroom ? 24 : 1, !schijf),
        );
      if (!materialen.has(soort))
        materialen.set(
          soort,
          new Materiaal({
            uniforms: {
              uTijd: tijd,
              uKeuze: keuze,
              uFase: { value: i * 1.73 },
              uSchijf: { value: soort },
            },
            vertexShader: isStroom ? stroom : glans,
            fragmentShader: isStroom ? energie : glas,
            depthWrite: schijf,
            transparent: !schijf,
            blending: soort >= 3 ? 2 : 1,
          }),
        );
      const deel = new Mesh(vormen.get(sleutel), materialen.get(soort));
      deel.renderOrder = schijf ? 13 : soort >= 3 ? 17 : 16;
      deel.name = schijf ? "Armatuur" : "Vitrine";
      // Alleen het werkelijke glas, de voet en de hals zijn klikbaar.
      if (soort <= 2 || soort === 5) deel.userData.vak = i;
      deel.position.set(x, hoogte, z);
      deel.updateMatrix();
      deel.matrixAutoUpdate = false;
      ruimte.add(deel);
    }
    const voet = y - 0.376 * s;
    mantel(0, y, 0.298 * s, 0.688 * s);
    // Verzonken voet, open glas, keramische kraag en een voedingslijn tot aan het dak.
    const kap = y + 0.376 * s;
    mantel(1, 0.052, 0.864, 0.104, 0.911);
    mantel(2, (voet + 0.104) / 2, 0.746, voet - 0.104, 0.844);
    mantel(4, y, 0.302 * s, 0.688 * s);
    mantel(2, kap + 0.088, 0.693, 0.176, 0.789);
    mantel(5, 3.337, 0.646, 1.41, 0.626);
    mantel(1, 2.673, 0.741, 0.084, 0.783);
    mantel(1, 3.976, 0.86, 0.074, 0.768);
    mantel(2, 4.082, 0.878, 0.14, 0.839);
    mantel(6, 6.69, 0.303, 4.56);
    for (const hoogte of [0.102, 2.718, 3.94]) mantel(3, hoogte, 0.842, 0.464);
    for (const kant of [-1, 1]) {
      mantel(1, y + kant * 0.359 * s, 0.313 * s, 0.034 * s);
      mantel(3, y + kant * 0.344 * s, 0.316 * s, 0.415 * s);
      const veld =
        i === 0 && kant === -1
          ? origineel
          : new Mesh(origineel.geometry, origineel.material);
      veld.name = "Lichtveld";
      veld.renderOrder = 15;
      veld.position.set(x, y + kant * 0.344 * s, z);
      veld.rotation.x = kant === 1 ? Math.PI : 0;
      veld.scale.set(0.282 * s, 0.119 * s, 0.282 * s);
      // De engine heeft matrixAutoUpdate voor dit object uitgeschakeld.
      veld.updateMatrix();
      veld.matrixAutoUpdate = false;
      if (veld !== origineel) ruimte.add(veld);
      veld.updateMatrixWorld(true);
    }
    return keuze;
  });
  let vorige = tijd.value;
  return (actief) => {
    const stap = 1 - Math.exp(-5 * Math.max(0, tijd.value - vorige));
    vorige = tijd.value;
    knoppen.forEach((v, i) => {
      v.value += ((i === actief ? 1 : 0) - v.value) * stap;
    });
  };
}
