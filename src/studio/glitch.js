// De bestaande meteorietpoort levert tScene1, ruis en het 3x5-alfabet.
// Breek de echte lichtkraag open in dezelfde schermpass. De gaten laten
// de draaiende Hello-scène eronder zien, zonder een kopie van het canvas.
const breuk = `
  if (uTerug > 0.) {
    float f = uTerug;
    vec2 st = vec2(vUv.x * aspect, 1. - vUv.y);
    // De snede begint bij de bovenring. Iedere strook heeft een vast
    // omslagpunt zodat dezelfde pixels bij terugscrollen weer dichtvallen.
    float rij = floor(st.y * 53.);
    float dun = floor(st.y * 294.);
    vec2 vak = vec2(floor(st.x * 11.), rij);
    float boog = abs(st.y - .42) * .76 + .42 * (vUv.x - .5) * (vUv.x - .5);
    float tand = .135 * (ruis(vec2(rij, 7.)) - .5)
               + .095 * (ruis(vak) - .5) + .038 * (ruis(vec2(dun, 3.)) - .5);
    float afstand = f - .282 - boog - tand;
    float rand = exp(-abs(afstand) * 12.);
    float open = smoothstep(-.04, .045, afstand);
    float slag = smoothstep(0., .2, f) * (1. - smoothstep(.62, .94, f));

    // Twee lagen haperende beeldstroken, met de grootste afwijking
    // aan de breukrand. De scrollpositie is de enige klok.
    float fase = floor(f * 26.);
    float strook = ruis(vec2(rij, fase));
    float lijn = ruis(vec2(dun, fase));
    float blok = ruis(vak + fase);
    float kracht = slag * (.38 + 1.75 * rand);
    float sprong = (strook - .5) * (.02 + .21 * step(.275, abs(strook - .5)));
    sprong += (lijn - .5) * .043 * step(.63, blok);
    vec2 uv = (vUv - .5) * (1. - .14 * f) + .5;
    uv += kracht * vec2(sprong / max(.86, aspect), .038 * (blok - .5) * step(.8, strook));
    vec2 split = vec2(kracht * (.004 + .01 * lijn) / max(.86, aspect), 0.);
    vec3 kleur = vec3(texture2D(tScene1, uv - split).r,
                      texture2D(tScene1, uv).g,
                      texture2D(tScene1, uv + split).b);
    float fout = step(.75, blok) * step(.56, lijn);
    float scan = sin(st.y * uHoogte * 1.795) * .09;
    kleur *= 1. - slag * (.34 + scan + .34 * rand + .22 * fout);

    vec2 code = tekens(st + vec2(sprong * .23 * slag, 0.), 0., f * .7);
    float regen = slag * (code.x * (1.25 + .96 * rand) + code.y * .12);
    float spoor = slag * rand * (.28 * fout + .7 * step(.945, lijn) * blok);
    vec3 inkt = mix(vec3(.18, 1., .73), vec3(.018, .205, 1.),
                    smoothstep(-.1, .1, afstand));
    vec3 licht = inkt * (regen + spoor) + vec3(.31, .75, 1.) * rand * slag * .033;
    // Na deze stap zet de motor het lineaire beeld naar sRGB om.
    // Verzwak de kleur mee met de dekking, anders wordt de rand wit.
    float dekking = max(1. - open, min(1., regen + spoor + slag * rand * .14));
    vec3 beeld = min(vec3(dekking), kleur * (1. - open) + licht);
    gl_FragColor = vec4(beeld * dekking, dekking);
    return;
  }
`;

// De studio wordt één keer opgebouwd. Bereid de breuk samen met de
// meteorietpoort voor zodat bij de laatste capsule geen shader meer hoeft
// te compileren. Buiten de terugkeer gebruikt de motor de normale scène.
export function bereidGlitchVoor(materiaal) {
  const positie = { value: 0 };
  const maat = { value: 1 };
  materiaal.uniforms.uTerug = positie;
  materiaal.uniforms.uHoogte = maat;
  materiaal.fragmentShader =
    "uniform float uTerug, uHoogte;\n" +
    materiaal.fragmentShader.replace("void main() {", "void main() {" + breuk);
  materiaal.needsUpdate = true;
  return (terug, hoogte) => {
    positie.value = terug;
    maat.value = hoogte;
  };
}
