// De eerste UV-set van de Draco-mesh benoemt de materialen. In het eerste
// interval ligt de korst, in het tweede de slijping en in het derde de punten.
// UV1 is ononderbroken zodat de muis over de naden heen blijft werken.
const steen = `
  vec3 oog = normalize(vViewPosition);
  vec3 spiegel = reflect(-oog, normal);
  float rand = pow(1.-clamp(dot(normal,oog),0.,1.),3.);
  vec3 zon = normalize(vec3(-.72,.92,.44));
  float diffuus = max(0.,dot(zon,normal));
  float hooglicht = max(0.,dot(zon,spiegel));
  vec3 hitte = vec3(1.,.146,.011);
  vec3 vuur = vec3(1.,.437,.076);
  vec3 licht = vec3(1.,.891,.69);
  float trilling = .76+.24*sin(uTijd*1.52+vPlaats.y*3.3+vPlaats.x);
  float aanraking = clamp(mousefrost*.86+mousefrostrim,0.,1.);
  vec3 outgoingLight;

  if(vVlak.x < 1.5){
    vec3 kaart = texture2D(roughnessMap,vVlak).rgb;
    float ao = clamp(kaart.r,0.,1.);
    float as = smoothstep(.32,.91,kaart.g);
    float scheur = max(0.,kaart.b-.071);
    float kuil = 1.-smoothstep(.08,.255,vVlak.y);
    float onder = smoothstep(.05,1.26,-vPlaats.y);
    float flank = smoothstep(.68,1.19,length(vPlaats.xy));
    float inval = max(0., dot(normal,normalize(vec3(.48,-.81,-.19))));
    float gloed = (.23+.82*onder+.65*kuil)*trilling;
    vec3 basalt = mix(vec3(.006,.006,.008),vec3(.112,.119,.13),ao);
    vec3 ijzer = vec3(.99,.88,.76)*(.12*pow(hooglicht,11.)+.53*pow(hooglicht,52.))*(1.-as*.62);
    vec3 steen = basalt*(.09+.96*diffuus)*(.34+.99*ao);
    steen+=ijzer*ao+vec3(.18,.164,.15)*rand*(.21+diffuus)*ao;
    steen+=hitte*inval*ao*(.041+flank*.176+onder*.24);
    steen+=mix(hitte,vuur,scheur)*scheur*(1.21+gloed*2.35+aanraking*3.);
    steen+=hitte*(kuil*.049+rand*flank*.22+onder*flank*.057)*(.53+trilling);
    outgoingLight=steen+vuur*aanraking*(.13+.44*ao);
  } else {
    float facetten = smoothstep(.001,.12,vVlak.y);
    float punt = step(3.,vVlak.x);
    float hemel = .5+.5*spiegel.y;
    float lijn = abs(spiegel.y+.27*spiegel.x+.17);
    float flits = exp(-lijn*17.)+.36*exp(-abs(lijn-.085)*50.);
    float streep = pow(max(0.,cos(spiegel.x*6.2+spiegel.z*3.1)),24.);
    float veeg = vPlaats.x-.49*vPlaats.y+spiegel.x*.56;
    float glans = exp(-abs(veeg+.56)*19.)*.048+exp(-abs(veeg+.467)*172.)*.095;
    vec3 glas=pow(max(totalDiffuse,vec3(0.)),vec3(1.21))*vec3(1.04,1.,.98);
    float ring=length(vPlaats.xy);
    float doorsnede=abs(dot(vec2(.61,.79),vPlaats.xy)-.54-.1*spiegel.x);
    float vonk=pow(max(0.,cos(spiegel.x*7.+spiegel.y*11.+veeg*3.)),25.);
    glas+=licht*(glans+.047*exp(-doorsnede*80.));
    glas+=vec3(.18,.045,.009)*smoothstep(.42,.78,ring)*(.18+.82*vonk);
    vec3 kaatsing = licht*(flits*.54+pow(hooglicht,22.)*.88+streep*.28+rand*.13);
    vec3 mineraal = mix(vec3(.012,.006,.004),vec3(.71,.235,.034),pow(hemel,5.));
    mineraal+=hitte*(.01+.36*rand+.028*trilling);
    mineraal+=kaatsing+.14*totalSpecular;
    mineraal*=.32+.68*smoothstep(-.8,.72,sin(veeg*14.+spiegel.y*5.));
    mineraal+=licht*max(vonk*rand*1.72,pow(hooglicht,32.));
    mineraal+=vuur*.78*exp(-abs(vVlak.y-.38)*58.);
    outgoingLight=mix(glas,mineraal,facetten*.81);
    outgoingLight+=vec3(.001)+.045*totalSpecular+flits*.023*licht;
    outgoingLight+=vuur*.73*exp(-abs(vVlak.y-.052)*118.);
    outgoingLight=mix(outgoingLight,mineraal*(.11+.78*vVlak.y)+
      vuur*pow(vVlak.y,6.)*.137,punt);
    outgoingLight+=vuur*(mousefrostrim*.44+aanraking*facetten*.31);
    #ifdef FLIP_SIDED
      outgoingLight=(.018+.25*facetten)*mineraal+vec3(.006,.002,.001);
    #endif
  }
  outgoingLight=clamp(outgoingLight,vec3(0.),vec3(1.45));
`;

function kristal(groep, tijd) {
  groep.mesh.scale.setScalar(0.925);
  groep.mesh3.scale.setScalar(0.817);
  const m = groep.mesh.material;
  m.color.setStyle("#fff9f2");
  m.normalScale.set(0.91, 0.91);
  m.envMapIntensity = 0.51;
  m.roughness = 0.74;
  m.ior = 1.36;
  m.uniforms.uThickness.value = 0.29;
  m.uniforms.uChromaticAberration.value = 0.042;
  const breking = m.onBeforeCompile;
  m.onBeforeCompile = (shader, renderer) => {
    breking(shader, renderer);
    const velden = "varying vec3 vPlaats; varying vec2 vVlak;\n";
    shader.uniforms.uTijd = tijd;
    shader.vertexShader =
      velden +
      shader.vertexShader.replace(
        "vUv1 = uv1;",
        "vUv1 = uv1; vPlaats = position; vVlak = uv;",
      );
    shader.fragmentShader =
      velden +
      "uniform float uTijd;\n" +
      shader.fragmentShader
        .replace(
          "getTransmissionSampleCheap( refractionCoords, roughness, ior )",
          "getTransmissionSampleCheap( refractionCoords, roughness * .42, ior )",
        )
        .replace(
          "if (uChromaticAberration > 0.0) {",
          "if(vVlak.x < 1.5 || vVlak.x > 3.) { transmitted=vec4(0.); } else if (uChromaticAberration > 0.0) {",
        )
        .replace(
          "roughnessFactor *= texelRoughness.g;",
          "roughnessFactor *= vVlak.x < 1.5 ? texelRoughness.g : .032;",
        )
        .replace(
          "mapN.xy *= normalScale;",
          "mapN.xy *= vVlak.x < 1.5 ? normalScale : vec2(0.);",
        )
        .replace(
          /totalEmissiveRadiance \+= mousefrostrim.+?outgoingLight = clamp\(outgoingLight, vec3\(0.0\), vec3\(1.0\)\);/s,
          steen,
        );
  };
  m.needsUpdate = true;
}

export function meteorieten(controller) {
  const reeks = controller.scrollComposers.find(
    (laag) => laag.passes[0].scene.cubes,
  );
  const scene = reeks.passes[0].scene;
  const tijd = { value: 0 };
  overgang(controller, scene);
  scene.beforeRenderCbs.unshift(() => {
    tijd.value = performance.now() * 0.001;
  });
  for (const groep of scene.cubes) {
    kristal(groep, tijd);
    plasma(groep, tijd);
  }
  scene.blurrytext.mesh.material.visible = false;
  scene.backgroundshapes.mesh.material.visible = false;
  reeks.passes.find(
    (laag) => laag.material?.uniforms?.uLUTIntensity,
  ).material.uniforms.uLUTIntensity.value = 0;
}

export function daling(achtergrond, lader) {
  const m = achtergrond.mesh.material;
  const kaart = (naam) => ({
    value: lader.load("../../../warehouse/" + naam + ".webp"),
  });
  Object.assign(m.uniforms, {
    tLageLanden: kaart("europa"),
    tHaven: kaart("rd4000"),
    tStad: kaart("rd22000"),
    tDak: kaart("rd600"),
  });
  m.fragmentShader =
    "uniform sampler2D tLageLanden,tHaven,tStad,tDak;\n" +
    m.fragmentShader.replace(
      /vec3 color = mix\(uColor1, uColor2, perlin\);.+?gl_FragColor = vec4\(color, 1.0\);/s,
      `
    // Waarderpolder in Haarlem, RD 105035,489328. RD-noord ligt hier
    // iets gedraaid ten opzichte van de lengtegraad van de satellietkaart.
    vec2 as=(vUv-.5)*vec2(aspect,1.);
    vec2 p=as;
    float hoek=.36*smoothstep(.25,.91,uProgress);
    p=mat2(cos(hoek),sin(hoek),-sin(hoek),cos(hoek))*p;
    float span=470000.*exp(-8.1*uProgress);
    vec2 meter=p*span;
    vec2 uvNL=(vec2(4.6532205,52.3895273)+(meter+.0101304*vec2(-meter.y,meter.x))/vec2(68079.,111273.)-vec2(-10.,43.))/vec2(29.,18.);
    vec3 kaart=texture2D(tLageLanden,uvNL,1.).rgb;
    float bereik=length(meter);
    kaart=mix(kaart,texture2D(tStad,meter/44000.+.5,2.25).rgb,1.-smoothstep(11000.,16500.,bereik));
    kaart=mix(kaart,texture2D(tHaven,meter/8000.+.5,2.25).rgb,1.-smoothstep(2100.,3700.,bereik));
    kaart=mix(kaart,texture2D(tDak,meter/1200.+.5,2.25).rgb,1.-smoothstep(300.,560.,bereik));
    float luma=dot(kaart,vec3(.25,.63,.12));
    float dal=pow(abs(cos(uProgress*12.56637)),2.);
    float kijk=mix(.22,1.,dal)*(1.-smoothstep(.88,.995,uProgress));
    vec2 lucht=as*.31+vec2(time*.004,-time*.015-uProgress*1.93);
    float hoog=texture2D(tPerlin,lucht).r;
    float laag=texture2D(tPerlin,lucht*3.14+hoog*.15).r;
    float wolk=hoog*.52+laag*.31+texture2D(tPerlin,lucht*8.+laag*.22).r*.17;
    float hoeklicht=smoothstep(.35,1.08,-as.x*.48+as.y+.54);
    float vignet=1.-.83*smoothstep(.15,1.28,length(as));
    vec3 grond=vec3(.0006,.001,.002)+vec3(.005,.007,.012)*perlin;
    grond+=vec3(.024,.022,.021)*luma*kijk;
    grond+=vec3(.19,.084,.026)*smoothstep(.42,.89,luma)*kijk*laag;
    vec3 damp=vec3(.006,.007,.009)+vec3(.078,.039,.023)*hoeklicht;
    vec3 color=(grond+damp*smoothstep(.22,.96,wolk))*vignet;
    color+=vec3(.039,.011,.002)*exp(-length(as)*2.65)*wolk;
    color+=getNoise(tBlue, gl_FragCoord.xy, uBlueOffset).rgb*.002;
    // Verre brokjes op verschillende hoogtes bewegen tegen de valrichting in.
    for(int i=0;i<2;i++){
      float z=float(i);
      vec2 uv=as+vec2(z*3.,-uProgress*2.4-time*(.12+.094*z));
      vec2 cel=vec2(uv.x+.135*as.y,uv.y)*vec2(62.-25.*z,8.-z*3.);
      vec2 id=floor(cel);
      float zaad=hash12(id);
      float x=abs(fract(cel.x)-.24-zaad*.49);
      float y=fract(cel.y)-.18-.64*hash12(id+9.);
      float stip=exp(-x*58.-abs(y)*74.);
      float spoor=exp(-x*36.-abs(y)*15.);
      color+=vec3(.57,.177,.034)*step(.81,zaad)*(stip+.17*spoor)*zaad;
    }
    gl_FragColor=vec4(color,1.);
 `,
    );
}

// Hergebruik het vlak en de windtextuur van de rook. De steen kan vrij tuimelen
// terwijl de boeggolf en het spoor in de richting van de val blijven staan.
function plasma(groep, tijd) {
  const vlak = groep.mesh2;
  vlak.frustumCulled = false;
  vlak.position.y = 0;
  const m = vlak.material;
  m.uniforms.uTijd = tijd;
  m.uniformsGroups = [];
  m.uniforms.uHellingshoek = {
    value: [-0.158, 0.124, -0.088][groep.options.index],
  };
  m.depthTest = true;
  m.blending = 2; // THREE.AdditiveBlending
  m.vertexShader = `
    varying vec2 vP;
    void main(){
      vP=position.xy*vec2(2.36,2.1)+vec2(0.,1.42);
      vec4 centrum=modelViewMatrix*vec4(0.,0.,0.,1.);
      gl_Position=projectionMatrix*(centrum+vec4(vP,-.295,0.));
    }`;
  m.fragmentShader = `
    layout(location = 1) out highp vec4 gInfo;
    varying vec2 vP;
    uniform sampler2D tTexture1;
    uniform float uTijd, uHellingshoek, uProgress;

    void main(){
      float t=uTijd-uProgress*2.7;
      vec2 p=vP;
      p.x-=p.y*uHellingshoek;
      float y=max(p.y,0.);
      float buiging=.36*(1.-exp(-y*1.4));
      vec2 uv=vec2(p.x-sign(p.x)*buiging,p.y);
      vec2 lucht=vec2(uv.x*.47,uv.y*.14-t*.38);
      float rook=texture2D(tTexture1,lucht).r;
      float wind=texture2D(tTexture1,lucht*vec2(1.63,2.45)+.18*rook+t*.11).r;
      float stroom=texture2D(tTexture1,uv*vec2(2.4,.258)+vec2(wind*.26,-.97*t)).r;
      float vlam=texture2D(tTexture1,uv*vec2(4.7,.74)+vec2(rook*.24,-2.14*t)).r;
      float r=length(vec2(uv.x,min(p.y,0.)));
      float vlaag=.45*rook+.31*wind+.24*stroom;
      float grens=1.095+(vlaag-.4)*(.32+.20*y);
      float schil=abs(r-grens);
      float golf=exp(-schil*10.)+.56*exp(-schil*3.2);
      float luchtstroom=exp(-schil*6.)*(.14+stroom)*(.15+vlam);
      float spoor=exp(-y*.73)*(1.-smoothstep(3.,4.92,y));
      float rand=1.-smoothstep(2.4,2.93,abs(vP.x));
      rand*=smoothstep(-2.20,-1.47,p.y);
      float verval=rand*(1.-smoothstep(.205,.31,abs(uProgress)));
      float voor=1.-smoothstep(-.85,.61,p.y);
      float kolom=exp(-r*r*.85)*smoothstep(.38,1.58,p.y);
      vec3 vuur=vec3(1.,.139,.008);
      vec3 gloed=vec3(1.,.41,.089);
      vec3 kern=vec3(1.,.77,.41);
      float toon=pow(max(0.,vlaag),1.6);
      vec3 kleur=vuur*(golf*(.026+.63*toon+.21*voor)+kolom*.25*toon);
      kleur+=gloed*(luchtstroom*(.62+1.24*toon)+golf*voor*.36);
      kleur+=kern*exp(-schil*39.)*voor*(.31+2.3*toon);
      kleur+=vuur*.039*exp(-schil*2.2)*wind;
      // Losse vonken wijken bij de hete korst naar buiten uit.
      vec2 vak=vec2(p.x-sign(p.x)*y*.19,p.y-t*2.12)*vec2(18.,2.9);
      vec3 n=fract(floor(vak).xyx*vec3(.1031,.1030,.0973));
      n+=dot(n,n.yzx+33.33);
      vec3 zaad=fract((n.xxy+n.yzz)*n.zyx);
      vec2 punt=abs(fract(vak)-.19-zaad.xy*.62);
      float vuurstof=exp(-punt.x*16.-punt.y*(11.+zaad.y*47.));
      kleur+=gloed*vuurstof*smoothstep(.69,.98,zaad.z)*exp(-schil*2.2)*2.65;
      gl_FragColor=vec4(kleur,spoor*verval);
      gInfo=vec4(0.);
    }`;
  m.needsUpdate = true;
}

// De twee overgangen delen de bestaande schermbuffers. De positie van de snede
// volgt de scrollpositie, de tekens lopen door als de bezoeker even stilhoudt.
export const invoeging = `
  uniform float uAtmosfeer;

  float ruis(vec2 p){
    vec3 n=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
  }

  // Zestien tekens, drie bij vijf pixels per teken.
  float teken(vec2 vak, float code){
    const int alfabet[16]=int[16](31599,11415,29671,29647,23497,31183,31215,29257,
      31727,31689,31725,27566,31015,27438,31207,31204);
    ivec2 ij=ivec2(floor(fract(vak)*vec2(5.,8.)));
    int bit=14-ij.x-3*ij.y;
    if(ij.x>=3 || ij.y>=5) return 0.;
    return float((alfabet[int(code*16.)]>>bit)&1);
  }
  vec2 tekens(vec2 st, float t, float fase){
    vec2 p=st*vec2(88.,55.);
    float kolom=floor(p.x);
    float v=ruis(vec2(kolom,3.8));
    float stap=t*(.16+.42*v)+fase*(.65+.65*v);
    p.y-=stap*4.;
    vec2 blok=floor(p);
    float staart=fract(stap+v*14.35-blok.y*.020);
    float oplicht=exp(-staart*8.5)*smoothstep(.36,.6,v);
    float nr=ruis(blok+floor(stap*7.));
    float inkt=teken(p,nr);
    return vec2(inkt*oplicht,oplicht*oplicht);
  }
`;
const doorgang = `
  if (uAtmosfeer!=0. && uProgress>0. && uDetailProgress<=0.) {
    bool binnen=uAtmosfeer>0.;
    float f=uProgress;
    vec2 st=vec2(vUv.x*aspect,1.-vUv.y);
    float overgang=smoothstep(.04,.40,f)*(1.-smoothstep(.59,.95,f));
    float slag=overgang*(binnen?.91:.87);
    float fase=floor(f*40.+time*2.7);
    float baan=floor(st.y*53.);
    float strook=ruis(vec2(baan,fase));
    float lijn=ruis(vec2(floor(st.y*294.),fase));
    float blok=ruis(floor(st*vec2(12.,53.))+fase);
    float kop=st.y*.51+(vUv.x-.5)*.136;
    float snede=(binnen?.29:.21)+kop+(.5-strook)*.125+(.5-blok)*.08;
    float diepte=f-snede;
    float rand=exp(-abs(diepte)*11.);
    float meng=smoothstep(-.075,.075,diepte);
    float schok=(strook-.5)*step(.32,abs(strook-.5))*.17;
    schok+=(lijn-.5)*.032*step(.85,blok);
    float storing=slag*(.18+rand*1.86)*(.8+.55*uProgressVel);
    float sprong=storing*schok*min(1.,aspect+.25);
    vec2 uv=vUv+vec2(sprong/aspect,storing*(blok-.5)*step(.87,strook)*.024);
    vec2 z=vec2(.0024+.006*lijn,0.)*storing/max(.85,aspect);
    vec2 a=(uv-.5)*(1.-.12*f*f)+.5;
    vec2 b=(uv-.5)*(1.-.1*(1.-f)*(1.-f))+.5;
    vec3 links=texture2D(tScene1,a).rgb;
    vec3 rechts=texture2D(tScene2,b).rgb;
    if(storing>.055){
      links.rb=vec2(texture2D(tScene1,a-z).r,texture2D(tScene1,a+z).b);
      rechts.rb=vec2(texture2D(tScene2,b-z).r,texture2D(tScene2,b+z).b);
    }
    color=mix(links,rechts,meng);
    vec2 code=tekens(st+vec2(sprong*.32,0.),time,f);
    float scan=sin(st.y*1510.)*.034;
    float fout=step(.79,blok)*step(.59,lijn);
    color*=1.-slag*(.18+scan+rand*(.21+fout*.31));
    vec3 koper=vec3(1.,.51,.19);
    vec3 data=mix(vec3(.32,1.,.76),koper,smoothstep(-.16,.13,diepte));
    color+=data*slag*(code.x*(.81+rand*.75)+code.y*.092+fout*rand*.29);
    color+=vec3(.99,.88,.68)*slag*rand*step(.95,lijn)*blok*.34;
    color+=koper*rand*overgang*.048;
    color=clamp(color,0.,1.);
  } else if (uProgress > 0.0) {`;

function overgang(controller, scene) {
  const [station, , loods] = controller.scrollComposers.map(
    (laag) => laag.passes[0].scene,
  );
  const m = controller.material;
  m.uniforms.uAtmosfeer = {
    get value() {
      if (!scene.isSceneVisible) return 0;
      if (station.isSceneVisible) return 1;
      return loods.isSceneVisible ? -1 : 0;
    },
  };
  m.fragmentShader =
    invoeging + m.fragmentShader.replace("if (uProgress > 0.0) {", doorgang);
  m.needsUpdate = true;
}
