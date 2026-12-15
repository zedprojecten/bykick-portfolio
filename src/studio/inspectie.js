import { MathUtils, Raycaster, Vector2 } from "three";
import { draai } from "./route.js";
import { detailopname, meetVoertuig } from "./omloop.js";

const { clamp, damp } = MathUtils;
const maximum = 6;

export function voertuigInspectie(camera, motor, aanraak, vertrek) {
  const ui = document.createElement("section");
  ui.id = "inspectie";
  ui.hidden = true;
  ui.innerHTML = `
    <button type="button" class="terug" aria-label="Back to studio">Back</button>
    <div class="lens">
      <button type="button" aria-label="Zoom out">&#8722;</button>
      <button type="button" aria-label="Reset view" title="Reset view">1.0x</button>
      <button type="button" aria-label="Zoom in">+</button>
    </div>
    <div class="tip">${aanraak ? "Drag to rotate  /  Pinch to zoom" : "Drag to rotate  /  Scroll to zoom"}</div>`;
  motor.houder.querySelector("#webgl").append(ui);
  const [terug, min, schaal, plus] = ui.querySelectorAll("button");
  const straal = new Raycaster();
  const modellen = new Map();
  const vingers = new Map();
  const rustig = matchMedia("(prefers-reduced-motion: reduce)");
  let maat, start, doel, blik, sluiting, voorheen, terugreis, vorigeKnop, tik;

  function koppel(roadster, tiger) {
    modellen.set(2, meetVoertuig(roadster));
    modellen.set(-1, meetVoertuig(tiger));
  }
  function richt(x, y) {
    straal.setFromCamera(
      { x: (x * 2) / innerWidth - 1, y: 1 - (y * 2) / innerHeight },
      camera,
    );
  }
  function raak(x, y) {
    richt(x, y);
    let afstand = Infinity,
      nummer;
    for (const [i, voertuig] of modellen) {
      if (!straal.ray.intersectsBox(voertuig.doos)) continue;
      const treffer = straal.intersectObject(voertuig.model, true)[0];
      if (treffer && treffer.distance < afstand) {
        afstand = treffer.distance;
        nummer = i;
      }
    }
    return nummer;
  }
  function open(i, bijTerugkeer) {
    if (maat || !modellen.has(i)) return;
    maat = modellen.get(i);
    start = maat.begin;
    terugreis = bijTerugkeer;
    voorheen = motor.scrollBlocked;
    motor.scrollBlocked = true;
    blik = { ...start, focus: start.focus.clone() };
    doel = { ...start };
    sluiting = null;
    vorigeKnop = document.activeElement;
    ui.hidden = false;
    motor.inspecteer(true);
    ui.setAttribute(
      "aria-label",
      i === 2 ? "Tesla Roadster" : "Triumph Tiger Sport 800",
    );
    ui.classList.remove("gewend");
    if (vorigeKnop?.matches("#verkennen button:focus-visible")) {
      terug.focus({ preventScroll: true });
    }
    vertrek(detailopname(maat, start, camera.aspect), 0);
    toonZoom();
  }
  function verberg() {
    if (!maat) return;
    vingers.clear();
    ui.hidden = true;
    ui.classList.remove("pakt");
    motor.scrollBlocked = voorheen;
    motor.inspecteer(false);
    maat = null;
  }
  function terugNaarHal(van) {
    verberg();
    terugreis(van);
  }
  function herstel() {
    doel = { ...start, hoek: blik.hoek + draai(blik.hoek, start.hoek) };
    toonZoom();
  }
  function sluit() {
    if (!maat || sluiting) return;
    herstel();
    const verschil = Math.max(
      Math.abs(blik.hoek - doel.hoek),
      Math.abs(blik.hoogte - doel.hoogte),
      Math.log(blik.zoom),
    );
    // De heenweg is vrij van obstakels. Gebruik ook op de terugweg
    // dit vertrekpunt, zelfs na een volledige omloop of een bovenaanzicht.
    if (verschil < 0.012) return terugNaarHal();
    if (rustig.matches)
      return terugNaarHal(detailopname(maat, start, camera.aspect));
    sluiting = {
      begin: performance.now(),
      duur: 300 + 160 * verschil,
      van: { ...blik, focus: blik.focus.clone() },
    };
    vingers.clear();
  }

  function toonZoom() {
    schaal.textContent = doel.zoom.toFixed(1) + "x";
    min.disabled = doel.zoom <= 1;
    plus.disabled = doel.zoom >= maximum;
  }
  function zoom(factor, x, y) {
    if (!maat || sluiting) return;
    const oud = doel.zoom,
      nieuw = clamp(oud * factor, 1, maximum);
    if (oud === nieuw) return;
    if (nieuw <= 1) doel.focus = start.focus;
    else if (x != null && nieuw > oud) {
      richt(x, y);
      const raakpunt = straal.intersectObject(maat.model, true)[0]?.point;
      if (raakpunt) {
        // Verplaats het scherpstelpunt mee met de lens zodat je naar
        // een hendel of wiel kunt zoomen zonder eerst het beeld te schuiven.
        const gewicht = (nieuw - oud) / (nieuw - 1);
        doel.focus = doel.focus.clone().lerp(raakpunt, gewicht);
      }
    }
    doel.zoom = nieuw;
    toonZoom();
    ui.classList.add("gewend");
  }
  function draaiOm(dx, dy) {
    if (!maat || sluiting) return;
    doel.hoek -= dx;
    doel.hoogte = clamp(doel.hoogte + dy, -0.075, 1.34);
    ui.classList.add("gewend");
  }
  function midden() {
    const [a, b] = vingers.values();
    return { punt: a.clone().lerp(b, 0.5), afstand: a.distanceTo(b) };
  }
  // De rondgang annuleert normaal gesproken de browserklik op touchstart.
  // Laat knoppen in de inspectie hun eigen native tik en focus afhandelen.
  for (const naam of ["touchstart", "touchmove", "touchend", "touchcancel"])
    ui.addEventListener(naam, (e) => e.stopPropagation(), { passive: true });
  ui.addEventListener("pointerdown", (e) => {
    if (
      e.button !== 0 ||
      e.target.closest("button") ||
      sluiting ||
      vingers.size >= 2
    )
      return;
    ui.setPointerCapture(e.pointerId);
    vingers.set(e.pointerId, new Vector2(e.clientX, e.clientY));
    tik = vingers.size === 1 ? vingers.get(e.pointerId).clone() : null;
    ui.classList.add("pakt");
  });
  ui.addEventListener("pointermove", (e) => {
    const v = vingers.get(e.pointerId);
    if (!v) return;
    if (vingers.size === 1) {
      if (tik && Math.hypot(e.clientX - tik.x, e.clientY - tik.y) < 4) return;
      tik = null;
      const k = 1 / Math.sqrt(doel.zoom);
      draaiOm(
        ((e.clientX - v.x) * k * 5.2) / innerWidth,
        ((e.clientY - v.y) * k * 2.35) / innerHeight,
      );
      v.set(e.clientX, e.clientY);
    } else {
      const a = midden();
      v.set(e.clientX, e.clientY);
      const b = midden();
      if (a.afstand > 4 && b.afstand > 4)
        zoom(b.afstand / a.afstand, b.punt.x, b.punt.y);
    }
  });
  function laatLos(e) {
    if (e.type === "pointerup" && tik && vingers.has(e.pointerId)) {
      richt(tik.x, tik.y);
      const punt = straal.intersectObject(maat.model, true)[0]?.point;
      if (punt) {
        doel.focus = punt;
        doel.zoom = Math.max(doel.zoom, 2.5);
        toonZoom();
        ui.classList.add("gewend");
      }
    }
    tik = null;
    vingers.delete(e.pointerId);
    if (!vingers.size) ui.classList.remove("pakt");
  }
  for (const naam of ["pointerup", "pointercancel", "lostpointercapture"])
    ui.addEventListener(naam, laatLos);
  window.addEventListener("blur", () => {
    vingers.clear();
    tik = null;
    ui.classList.remove("pakt");
  });
  window.addEventListener(
    "wheel",
    (e) => {
      if (!maat) return;
      e.preventDefault();
      e.stopPropagation();
      const eenheid =
        e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      const delta = e.deltaY * eenheid * (e.ctrlKey ? 0.012 : 0.002);
      zoom(Math.exp(-clamp(delta, -0.72, 0.72)), e.clientX, e.clientY);
    },
    { capture: true, passive: false },
  );
  terug.onclick = sluit;
  plus.onclick = () => zoom(1.42);
  min.onclick = () => zoom(1 / 1.42);
  schaal.onclick = herstel;
  window.addEventListener(
    "keydown",
    (e) => {
      if (!maat || sluiting || e.ctrlKey || e.metaKey || e.altKey) return;
      switch (e.key) {
        case "Escape":
        case "Home":
          sluit();
          break;
        case "ArrowLeft":
          draaiOm(0.18, 0);
          break;
        case "ArrowRight":
          draaiOm(-0.18, 0);
          break;
        case "ArrowUp":
          draaiOm(0, 0.1);
          break;
        case "ArrowDown":
          draaiOm(0, -0.1);
          break;
        case "+":
        case "=":
          zoom(1.25);
          break;
        case "-":
          zoom(0.8);
          break;
        case "0":
          herstel();
          break;
        default:
          return;
      }
      e.stopPropagation();
      e.preventDefault();
    },
    true,
  );
  function beweeg(dt) {
    if (sluiting) {
      const { begin, duur, van } = sluiting;
      const t = MathUtils.smoothstep(performance.now() - begin, 0, duur);
      if (t >= 1) {
        const eind = detailopname(maat, doel, camera.aspect);
        terugNaarHal(eind);
        return eind;
      }
      for (const veld of ["hoek", "hoogte", "zoom"])
        blik[veld] = MathUtils.lerp(van[veld], doel[veld], t);
      blik.focus.lerpVectors(van.focus, doel.focus, t);
    } else {
      for (const veld of ["hoek", "hoogte", "zoom"])
        blik[veld] = rustig.matches
          ? doel[veld]
          : damp(blik[veld], doel[veld], 16, dt);
      blik.focus.lerp(doel.focus, rustig.matches ? 1 : 1 - Math.exp(-16 * dt));
    }
    return detailopname(maat, blik, camera.aspect);
  }
  function herstelFocus() {
    if (!maat && vorigeKnop) {
      if (document.activeElement === document.body)
        vorigeKnop.focus({ preventScroll: true });
      vorigeKnop = null;
    }
  }
  return {
    koppel,
    raak,
    open,
    verberg,
    beweeg,
    herstelFocus,
    get actief() {
      return !!maat;
    },
  };
}
