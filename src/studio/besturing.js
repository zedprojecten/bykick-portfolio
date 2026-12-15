import * as T from "three";
import { volgLogo } from "./aanraking.js";
import { voertuigInspectie } from "./inspectie.js";
import {
  pad,
  cameraOp,
  wandelen,
  vrij,
  meng,
  opname,
  eersteVak,
  vakken,
  uitbouw,
} from "./route.js";

const { smoothstep, clamp } = T.MathUtils;
const doelen = [
  ["Entrance", 1, 0, 1.52, 13.4],
  ["Tesla Roadster", 2, -3.04, 1.52, 5.6],
  ["Tiger Sport 800", -1, 3.38, 1.78, 4.87],
  ["Studio", 3, 0, 1.97, -4.24],
  ["Sketches", 4, 0, 3.47, -6.02],
  ["Gym", -2, 7.88 + uitbouw, 2.66, 1.27],
  ["Lounge", -3, -7.95 - uitbouw, 2.66, 1.17],
];

export function kijkpunten(links, haltes = vakken) {
  const capsules = haltes.map(({ x, z }, i) => [
    links[i].title,
    eersteVak + i,
    x,
    2.9,
    z,
  ]);
  const punten = [...doelen, ...capsules].map(([naam, i, x, y, z]) => ({
    naam,
    i,
    plek: new T.Vector3(x, y, z),
    scherm: new T.Vector3(),
  }));
  const perHalte = new Map(punten.map((p) => [p.i, p.scherm]));

  // Schuif naburige aanraakvlakken langs de verticale stijl of buis
  // zolang ze op het scherm minder dan één knopbreedte uit elkaar staan.
  function verschuif(a, b, richting) {
    const p = perHalte.get(a),
      q = perHalte.get(b);
    if (p.z < 0 || q.z < 0 || p.z > 1 || q.z > 1) return;
    const dx = Math.abs(p.x - q.x);
    if (dx < 58 && Math.abs(p.y - q.y) < 46) {
      p.y = T.MathUtils.lerp(q.y + richting * 46, p.y, smoothstep(dx, 46, 58));
    }
  }
  function projecteer(camera, breedte, hoogte) {
    for (const { plek, scherm } of punten) {
      scherm.copy(plek).project(camera);
      scherm.x = (scherm.x + 1) * breedte * 0.5;
      scherm.y = (1 - scherm.y) * hoogte * 0.5;
    }
    verschuif(4, 3, -1);
    // Verdeel de knoppen vanaf het bureau naar buiten toe. Op smalle
    // schermen heeft een langere rij soms een derde hoogte nodig.
    const midden = Math.floor(haltes.length / 2);
    for (let i = 0; i < haltes.length; i++) {
      const vak = eersteVak + i;
      const punt = perHalte.get(vak);
      const linksaf = i < midden;
      const afstand = linksaf ? midden - i - 1 : i - midden;
      if (afstand) {
        const buur = perHalte.get(vak + (linksaf ? 1 : -1));
        const dx = Math.abs(punt.x - buur.x);
        const rij = afstand % (dx < 25 ? 3 : 2);
        punt.y -= rij * 46 * (1 - smoothstep(dx, 46, 58));
      } else if (Math.abs(punt.x - perHalte.get(3).x) < 46) {
        verschuif(3, vak, 1);
      }
      if (punt.x >= 12 && punt.x <= breedte - 12)
        punt.x = clamp(punt.x, 22, breedte - 22);
      verschuif(linksaf ? 2 : -1, vak, 1);
      verschuif(linksaf ? -3 : -2, vak, 1);
    }
  }
  return { punten, projecteer };
}

function richting(blik) {
  const c = Math.cos(blik.helling);
  return new T.Vector3(
    -Math.sin(blik.hoek) * c,
    Math.sin(blik.helling),
    -Math.cos(blik.hoek) * c,
  );
}

export function besturing(ruimte, motor, route, links) {
  const c = ruimte.camera;
  const { lengte, haltes } = route;
  const glas = ruimte.children.filter((deel) => deel.userData.vak != null);
  const straal = new T.Raycaster();
  const toetsen = new Set();
  const ui = document.createElement("nav");
  ui.id = "verkennen";
  ui.setAttribute("aria-label", "Studio");
  motor.houder.querySelector("#webgl").append(ui);
  const uitleg = document.createElement("div");
  const aanraak = matchMedia("(pointer:coarse)").matches;
  uitleg.textContent = aanraak
    ? "Swipe left or right to look around"
    : "Drag to look around  /  Click to move";
  ui.append(uitleg);
  let breedte,
    punten,
    laatst = 0,
    vorigeRit,
    actief = false,
    sleep,
    vrijZicht,
    reis,
    nu,
    huidig = -1;
  let laatstActief = -10;
  const inspectie = voertuigInspectie(c, motor, aanraak, vertrek);
  const navigatie = {
    bijGlas: false,
    voertuigen: inspectie.koppel,
    beweeg,
    wissel: (i) => gaNaar(eersteVak + i),
  };
  volgLogo(ruimte, motor, navigatie);
  const posities = kijkpunten(links, haltes);
  const markeringen = posities.punten.map(({ naam, i, plek, scherm }) => {
    const knop = document.createElement("button");
    knop.type = "button";
    knop.dataset.naam = naam;
    knop.setAttribute("aria-label", naam);
    knop.onclick = (e) => {
      e.stopPropagation();
      // Enter en spraakbediening, ook wanneer er geen pointer is.
      if (e.detail === 0) gaNaar(i);
    };
    ui.append(knop);
    return { i, knop, plek, scherm };
  });
  // Bij overlap krijgt de rij voorrang. Behoud de tabvolgorde in de hal.
  markeringen.sort(
    (a, b) => Number(b.i >= eersteVak) - Number(a.i >= eersteVak),
  );

  function onderbreek() {
    motor.stopAutoCenter();
    motor.autoCenter.needed = false;
    motor.scroll.targetY1 =
      motor.scroll.targetY2 =
      motor.autoCenter.lastTarget =
        motor.scroll.y;
    motor.zetPositie(motor.scroll.y);
    reis = null;
    vrijZicht = { ...nu, pos: nu.pos.clone() };
    laatstActief = laatst;
  }
  function planReis(naar, van = nu) {
    const lijst = wandelen(van.pos, naar.pos);
    if (!lijst) return null;
    const afstand = [0];
    for (let n = 1; n < lijst.length; n++)
      afstand.push(afstand[n - 1] + lijst[n - 1].distanceTo(lijst[n]));
    const totaal = afstand.at(-1);
    return {
      naar,
      van,
      lijst,
      afstand,
      totaal,
      start: laatst,
      duur: clamp(0.65 + totaal * 0.133, 0.76, 2.75),
    };
  }
  function vertrek(naar, i, van) {
    const gepland = planReis(naar, van);
    if (!gepland) return;
    onderbreek();
    reis = gepland;
    if (navigatie.bijGlas && i >= eersteVak) {
      reis.sprong = true;
      reis.duur = 0.73 + 0.047 * reis.totaal;
    }
    huidig = i;
    const rit = naar.rit;
    if (rit != null) {
      motor.scroll.y += rit - ruimte.progress * (ruimte.height + 1);
      motor.scroll.targetY1 =
        motor.scroll.targetY2 =
        motor.autoCenter.lastTarget =
          motor.scroll.y;
      vorigeRit = rit;
      motor.zetPositie(motor.scroll.y);
    }
  }
  function gaNaar(i) {
    if (inspectie.actief) return;
    if (i === 2 || i === -1) {
      toetsen.clear();
      // Herbereken de gewone route als het scherm tijdens het kijken draait.
      const hier = nu;
      const opPad = !vrijZicht && !reis;
      inspectie.open(i, (van) => {
        // Sluit weer aan op het pad, ook bij een tweede inspectie.
        if (opPad) vertrek(cameraOp(vorigeRit, punten), 1, van);
        else vertrek({ ...hier, rit: null }, 0, van);
      });
      return;
    }
    // De zijruimtes zijn op eigen initiatief te bezoeken. Ze veranderen
    // de voortgang van de scrollroute niet.
    const smal = c.aspect < 0.94;
    const zijpaden = {
      [-2]: opname(
        null,
        (smal ? 2.54 : 3.54) + uitbouw,
        1.49,
        0.89,
        8.65 + uitbouw,
        1.08,
        1.3,
        smal ? 69 : 53,
      ),
      [-3]: opname(
        null,
        (smal ? -5.36 : -5.91) - uitbouw,
        1.44,
        0.02,
        -8.98 - uitbouw,
        0.84,
        2.64,
        smal ? 74 : 56,
      ),
    };
    vertrek(i < 0 ? zijpaden[i] : punten[i], i);
  }
  function raak(x, y) {
    const voertuig = inspectie.raak(x, y);
    if (voertuig !== undefined) return voertuig;
    straal.setFromCamera(
      {
        x: (x / innerWidth) * 2 - 1,
        y: 1 - (y / innerHeight) * 2,
      },
      c,
    );
    const treffer = straal.intersectObjects(glas, false)[0];
    if (treffer) return eersteVak + treffer.object.userData.vak;
  }
  function vloer(e) {
    const doel = raak(e.clientX, e.clientY);
    if (doel !== undefined) return gaNaar(doel);
    const p = straal.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), 0),
      new T.Vector3(),
    );
    if (p && vrij(p) && p.distanceTo(nu.pos) < 16) {
      p.y = 1.56;
      vertrek({ ...nu, pos: p, fov: 57, helling: 0, rit: null }, 0);
    }
  }
  function los() {
    if (sleep?.blik) motor.scrollBlocked = sleep.voorheen;
    sleep = null;
    ui.classList.remove("pakt");
  }
  let muis;
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (
        !actief ||
        !motor.inBeeld ||
        !motor.houder.contains(e.target) ||
        inspectie.actief ||
        navigatie.bijGlas ||
        e.button !== 0 ||
        !e.isPrimary ||
        e.target.closest("a") ||
        (e.clientX < 180 && (e.clientY < 105 || e.clientY > innerHeight - 115))
      )
        return;
      sleep = {
        x: e.clientX,
        y: e.clientY,
        voorheen: motor.scrollBlocked,
        doel: markeringen.find(({ knop }) => knop === e.target),
      };
    },
    true,
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!sleep && actief && !inspectie.actief && e.pointerType === "mouse") {
        muis = { x: e.clientX, y: e.clientY };
      }
      if (!sleep || !e.isPrimary || !actief) return;
      const dx = e.clientX - sleep.x,
        dy = e.clientY - sleep.y;
      if (!sleep.blik) {
        if (Math.hypot(dx, dy) < 6) return;
        if (e.pointerType !== "mouse" && Math.abs(dy) > Math.abs(dx))
          return los();
        onderbreek();
        sleep.blik = { ...vrijZicht };
        motor.scrollBlocked = true;
        ui.classList.add("pakt");
      }
      vrijZicht.hoek = sleep.blik.hoek + (dx * 4.25) / innerWidth;
      vrijZicht.helling = clamp(
        sleep.blik.helling + (dy * 2.35) / innerHeight,
        -1.34,
        1.34,
      );
    },
    true,
  );
  window.addEventListener(
    "pointerup",
    (e) => {
      if (sleep && !sleep.blik && actief && !navigatie.bijGlas) {
        if (sleep.doel) {
          // Een telefoon kan een tik op het glas aan de stip ernaast geven.
          // Buiten de zichtbare cirkel telt eerst wat er onder de vinger zit.
          const { i, scherm } = sleep.doel;
          const opStip =
            Math.hypot(sleep.x - scherm.x, sleep.y - scherm.y) <= 12;
          gaNaar(i < eersteVak || opStip ? i : (raak(sleep.x, sleep.y) ?? i));
        } else if (!e.target.closest("button,a")) vloer(e);
      }
      los();
    },
    true,
  );
  window.addEventListener("pointercancel", los);
  window.addEventListener("blur", () => {
    los();
    toetsen.clear();
  });
  // In de studio loopt S achteruit. Verwerk die toets vóór de algemene
  // geluidssneltoets, ook nadat een projectpagina is bezocht.
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        !actief ||
        !motor.inBeeld ||
        inspectie.actief ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.defaultPrevented
      )
        return;
      if (e.code === "Escape") gaNaar(1);
      if (["KeyW", "KeyS", "KeyD", "KeyA"].includes(e.code)) {
        e.preventDefault();
        if (!toetsen.size) onderbreek();
        toetsen.add(e.code);
      }
    },
    true,
  );
  window.addEventListener("keyup", (e) => toetsen.delete(e.code));
  // Een horizontaal trackpadgebaar bedient de pijlen van de bestaande
  // galerij. Laat de uitloop van hetzelfde gebaar geen tweede stap zetten.
  let veegTijd = -Infinity,
    veegX = 0,
    gekozen = false;
  window.addEventListener(
    "wheel",
    (e) => {
      if (
        !motor.inBeeld ||
        !ruimte.containerparticles.UI.enabled ||
        e.ctrlKey ||
        Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5
      )
        return;
      if (e.timeStamp - veegTijd > 190) {
        veegX = 0;
        gekozen = false;
      }
      veegTijd = e.timeStamp;
      e.preventDefault();
      e.stopPropagation();
      veegX += e.deltaX * (e.deltaMode === 1 ? 16 : 1);
      if (!gekozen && Math.abs(veegX) > 56) {
        gekozen = true;
        ruimte.containerparticles.UI.changeLink(Math.sign(veegX));
      }
    },
    { capture: true, passive: false },
  );
  function lopen(dt) {
    const vooruit = +toetsen.has("KeyW") - toetsen.has("KeyS");
    const rechts = +toetsen.has("KeyD") - toetsen.has("KeyA");
    const { hoek, pos } = vrijZicht;
    const v = new T.Vector3(rechts, 0, -vooruit).normalize();
    v.applyAxisAngle(new T.Vector3(0, 1, 0), hoek).multiplyScalar(dt * 3.2);
    pos.x += v.x;
    if (!vrij(pos)) pos.x -= v.x;
    pos.z += v.z;
    if (!vrij(pos)) pos.z -= v.z;
    pos.y = T.MathUtils.damp(pos.y, 1.55, 4, dt);
    vrijZicht.fov = T.MathUtils.damp(vrijZicht.fov, 57, 3, dt);
  }
  function onderweg(t, rit) {
    const { van, naar, lijst, afstand, totaal, start, duur } = reis;
    const f = smoothstep(t, start, start + duur);
    const hervatten = reis.terug != null;
    const v = hervatten ? smoothstep(f, 0.58, 1) : 0;
    const doel = hervatten
      ? cameraOp(reis.terug + (rit - reis.terug) * v, punten)
      : naar;
    const camera = meng(van, doel, f);
    const d = (hervatten ? smoothstep(f, 0, 0.58) : f) * totaal;
    let n = 1;
    while (n < afstand.length - 1 && afstand[n] < d) n++;
    camera.pos.lerpVectors(
      lijst[n - 1],
      lijst[n],
      (d - afstand[n - 1]) / Math.max(0.00001, afstand[n] - afstand[n - 1]),
    );
    if (v > 0) camera.pos.copy(doel.pos);
    if (reis.sprong) {
      const boog = Math.sin(f * Math.PI);
      const breed = Math.min(1, totaal / 6);
      camera.pos.z += (0.24 + 0.85 * breed) * boog;
      camera.pos.y += (0.09 + 0.32 * breed) * boog;
      camera.helling -= 0.05 * boog;
      camera.fov += 5 * breed * boog;
      camera.hoek -=
        0.085 * Math.sign(naar.pos.x - van.pos.x) * Math.sin(f * Math.PI * 2);
    }
    if (f >= 1) {
      vrijZicht = !hervatten && huidig <= 0 ? camera : null;
      reis = null;
    }
    return camera;
  }
  // Een klik en de vrije kijkrichting zijn een uitstapje. Bij het eerste
  // nieuwe scrollgebaar vloeit de camera vanzelf terug naar de rondgang.
  function beweeg(rit, t) {
    const dt = Math.min(0.05, t - laatst);
    laatst = t;
    if (c.aspect !== breedte) {
      breedte = c.aspect;
      punten = pad(breedte, route);
    }
    actief =
      ruimte.isSceneVisible &&
      motor.currentSection === "home" &&
      rit > 0.93 &&
      rit < lengte - 0.99;
    if (!actief) {
      inspectie.verberg();
      vrijZicht = reis = null;
      toetsen.clear();
      los();
    }
    const spoor = cameraOp(rit, punten);
    if (
      (vrijZicht || reis) &&
      reis?.terug == null &&
      Math.abs(vorigeRit - rit) > 0.002
    ) {
      los();
      toetsen.clear();
      reis = planReis(cameraOp(vorigeRit, punten));
      if (reis) {
        reis.terug = vorigeRit;
        reis.duur = Math.min(1.69, reis.duur);
      }
      vrijZicht = null;
    }
    vorigeRit = rit;
    if (toetsen.size && vrijZicht) lopen(dt);
    if (reis) nu = onderweg(t, rit);
    else if (inspectie.actief) nu = inspectie.beweeg(dt);
    else nu = vrijZicht || spoor;
    c.position.copy(nu.pos);
    c.target.copy(c.position).add(richting(nu));
    if (nu.boven) c.up.copy(nu.boven);
    else c.up.set(0, 1, 0);
    c.lookAt(c.target);
    c.zoom = 1;
    c.fov = nu.fov;
    c.near = 0.035;
    c.far = 90;
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    navigatie.springt = !!reis?.sprong;
    navigatie.bijGlas =
      actief &&
      ((!vrijZicht && !reis) || navigatie.springt) &&
      rit > haltes[0].rit - 0.1;
    ui.hidden = !actief || navigatie.bijGlas || inspectie.actief;
    if (ui.hidden) {
      muis = null;
      ui.classList.remove("voertuig");
      return;
    }
    const rustig = !reis && !sleep?.blik;
    if (muis && rustig) {
      ui.classList.toggle("voertuig", raak(muis.x, muis.y) !== undefined);
      muis = null;
    } else if (!rustig) ui.classList.remove("voertuig");
    uitleg.hidden = rit > 1.82 || !rustig || t - laatstActief < 2;
    const bezet = [];
    posities.projecteer(c, innerWidth, innerHeight);
    for (const {
      knop,
      plek,
      i,
      scherm: { x, y, z },
    } of markeringen) {
      const afstand = plek.distanceTo(c.position);
      knop.hidden =
        !rustig ||
        z >= 1 ||
        z < 0 ||
        x < 22 ||
        x > innerWidth - 22 ||
        y < 85 ||
        y > innerHeight - 78 ||
        afstand < 3.25 ||
        (afstand < 6.2 && Math.abs((2 * x) / innerWidth - 1) < 0.55) ||
        bezet.some((p) => Math.hypot(x - p.x, y - p.y) < (aanraak ? 44 : 39)) ||
        (vrijZicht && i === huidig && afstand < 6.5);
      if (!knop.hidden) {
        bezet.push({ x, y });
        knop.style.transform =
          "translate3d(" +
          Math.round(x - 22) +
          "px," +
          Math.round(y - 22) +
          "px,0)";
      }
    }
    if (rustig) inspectie.herstelFocus();
  }
  // Deze scène heeft buiten haar scrollgebied geen rendertikken.
  const eerste = motor.scrollComposers.map((d) => d.passes[0].scene);
  for (const andere of eerste)
    if (andere !== ruimte)
      andere.beforeRenderCbs.push(() => {
        if (!ruimte.isSceneVisible || motor.currentSection !== "home") {
          inspectie.verberg();
          ui.hidden = true;
          actief = false;
          los();
          toetsen.clear();
        }
      });
  ui.hidden = true;
  return navigatie;
}
