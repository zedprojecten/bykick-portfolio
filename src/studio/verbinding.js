import { laadStudio } from "./motor.js";
import { details, leesDetail } from "./details.js";
import {
  traject,
  station,
  laatste,
  einde as slot,
  kristallen,
  verloop,
  landing,
} from "./traject.js";

const blad = document.documentElement;
const minder = matchMedia("(prefers-reduced-motion: reduce)");
const direct = { immediate: true, force: true };
const standen = ["data-terug", "data-detail", "data-studio"];

export function verbind({
  lenis,
  pauze,
  muziek,
  geluid,
  meld,
  begin,
  sterren,
  einde,
  scherm,
}) {
  const invoer = lenis.options.virtualScroll;
  const vlak = lenis.options.wrapper;
  let baan, motor, studio, artikel;
  let bezig = false,
    mislukt = false,
    halKlaar = false,
    weg = false;
  let inspectie = false,
    open = false,
    stil = false,
    richting;
  let hoogte,
    breedte,
    boven,
    negeerTot = 0,
    wissel = 0,
    wachtTimer,
    wachtpunt;
  let frame, wijziging, laatsteVolume, laatsteInvoer;
  let vorige = -1;
  let rond = false;

  function meet() {
    const y = baan?.positie(lenis.scroll);
    const oud = hoogte;
    hoogte = sterren.offsetHeight / 8;
    breedte = vlak.clientWidth;
    boven = einde.offsetTop;
    baan = traject(boven, hoogte, breedte);
    if (oud && y >= station && !rond) {
      lenis.resize();
      lenis.scrollTo(baan.pixel(Math.min(y, slot)), direct);
    }
    vorige = -1;
    teken();
  }

  function spring(y) {
    if (weg) return;
    motor.autoCenter.needed = false;
    motor.scroll.targetY2 = y;
    lenis.scrollTo(baan.pixel(y), direct);
  }

  function centreer(y, duur) {
    if (weg || !motor.inBeeld || inspectie) return;
    const nu = baan.positie(lenis.scroll);
    // De aanloop en de laatste lichtbaan blijven vrij om halverwege te stoppen.
    if (!open && (nu < station || nu > laatste + 0.002 || lenis.isScrolling))
      return;
    if (y < station - 0.02 || y > laatste + 0.002) return;
    if (!duur || minder.matches) return spring(y);
    if (Math.abs(nu - y) < 0.002) return;
    lenis.scrollTo(baan.pixel(y), {
      duration: duur,
      easing: (t) => t * t * (3 - 2 * t),
      force: true,
    });
  }

  function detail(aan) {
    blad.toggleAttribute("data-detail", aan);
    if (aan) lenis.scrollTo(lenis.scroll, direct);
  }
  function inspecteer(aan) {
    inspectie = aan;
    detail(aan);
  }
  function laag(aan) {
    open = aan;
    detail(aan);
  }

  function fout(foutmelding) {
    if (weg || mislukt) return;
    console.warn("Studio is niet beschikbaar", foutmelding);
    mislukt = true;
    vorige = -1;
    teken();
  }

  // Alleen bij een heel snelle sprong of trage verbinding moet het laatste
  // volledige beeld even blijven staan. Bewaar ook het doel van de beweging.
  function wachtOp(positie) {
    wachtTimer ??= setTimeout(
      () => fout("De studio is niet op tijd geladen."),
      45000,
    );
    const doel = Math.max(lenis.scroll, lenis.targetScroll);
    wachtpunt = { positie, doel };
    lenis.scrollTo(positie, direct);
  }

  function hervat() {
    clearTimeout(wachtTimer);
    wachtTimer = null;
    const wacht = wachtpunt;
    wachtpunt = null;
    // Een beweging terug naar het portfolio heeft altijd voorrang.
    if (
      wacht &&
      Math.abs(lenis.scroll - wacht.positie) <= 1 &&
      Math.abs(lenis.targetScroll - wacht.positie) <= 1
    )
      lenis.scrollTo(wacht.doel, direct);
    vorige = -1;
    teken();
  }

  async function laad() {
    if (bezig || weg) return;
    bezig = true;
    try {
      const { wereld, hal } = laadStudio(scherm);
      hal.then(() => {
        if (weg || mislukt) return;
        halKlaar = true;
        hervat();
      }, fout);
      studio = await wereld;
      if (weg || mislukt) return;
      motor = studio.motor;
      artikel = details(motor, laag, spring);
      studio.verbind(scherm, {
        spring,
        centreer,
        inspecteer,
        open: artikel.open,
      });
      if (leesDetail()) {
        spring(2.35 + kristallen.indexOf(leesDetail()));
        artikel.volg();
      }
      hervat();
    } catch (error) {
      fout(error);
    }
  }

  function mengGeluid(studioAandeel) {
    const niveau = geluid.current && !document.hidden ? studioAandeel : 0;
    if (muziek.current) muziek.current.volume = 0.35 * (1 - studioAandeel);
    if (laatsteVolume !== niveau) studio?.geluid(niveau);
    laatsteVolume = niveau;
  }

  function naarBegin() {
    // De openingsscène staat al in dezelfde compositie achter het glas.
    // Verplaats alleen het echte scrollvlak en verwijder de tijdelijke offset.
    rond = false;
    negeerTot = performance.now() + 180;
    lenis.scrollTo(0, direct);
    if (einde.contains(document.activeElement))
      vlak.focus({ preventScroll: true });
    vorige = -1;
    teken();
  }

  function teken() {
    if (weg || !baan || hoogte <= 1) return;
    const px = lenis.scroll;
    const hoorbaar = geluid.current && !document.hidden;
    if (px === vorige && hoorbaar === laatsteInvoer && !rond) return;
    vorige = px;
    laatsteInvoer = hoorbaar;
    const { vlucht, y, nadering, vertrek, terug } = baan.stand(px);
    if (!bezig && (vlucht >= -2 || leesDetail())) laad();
    if (mislukt) {
      const toon = vlucht > 6.5;
      scherm.removeAttribute("data-actief");
      studio?.teken(false);
      meld(toon);
      pauze(toon);
      mengGeluid(0);
      standen.forEach((naam) => blad.removeAttribute(naam));
      return;
    }
    if (!motor) {
      if (vlucht > 6.65) wachtOp(Math.floor(boven - 1.36 * hoogte));
      return;
    }
    if (!halKlaar && y > landing) {
      wachtOp(Math.floor(baan.pixel(landing)));
      return;
    }
    const zichtbaar = vlucht > 6.5;
    const volledig = vlucht >= 8 && y < laatste - 0.06;
    if (stil !== volledig) {
      stil = volledig;
      pauze(stil);
    }
    const entree = verloop(vlucht, 6.5, 7.96);
    mengGeluid(entree * (1 - terug));
    const aankomst = y >= laatste - 0.06;
    if (aankomst !== blad.hasAttribute("data-terug")) {
      blad.toggleAttribute("data-terug", aankomst);
      wissel = 0;
    }
    if (aankomst) {
      begin.style.setProperty("--lift", vlak.scrollTop + "px");
      begin.style.setProperty("--tekst", String(verloop(terug, 0.62, 0.98)));
    } else {
      begin.style.removeProperty("--lift");
      begin.style.removeProperty("--tekst");
    }
    blad.toggleAttribute("data-studio", zichtbaar && terug < 0.61);
    const interactie = vlucht >= 7.86 && vertrek < 0.03;
    scherm.toggleAttribute("data-actief", zichtbaar);
    scherm.toggleAttribute("data-interactie", interactie);
    scherm.inert = !interactie;
    motor.inBeeld = interactie;
    studio.teken(zichtbaar);
    sterren.style.opacity = String(1 - verloop(vlucht, 6.18, 6.83));
    motor.glitch(minder.matches ? 0 : terug, hoogte);
    if (!zichtbaar) {
      rond = false;
      return;
    }
    if (!studio.klaar) return fout("De grafische context is onderbroken.");
    motor.nadering = minder.matches ? 1 : nadering;
    motor.scroll.targetY2 = y;
    // De centrale opening volgt het verdwijnpunt van de sterren. Bij aankomst
    // vult het echte WebGL-beeld alle hoeken, ook in een liggende uitsnede.
    if (entree < 1 && !minder.matches) {
      const straal = Math.hypot(breedte, hoogte) * 0.5;
      const rand = (0.035 + 0.985 * entree) * straal;
      scherm.style.maskImage =
        "radial-gradient(circle,#000 " +
        rand +
        "px,transparent " +
        (rand + 0.32 * straal) +
        "px)";
    } else scherm.style.removeProperty("mask-image");
    const uit = minder.matches ? terug : verloop(terug, 0.83, 1);
    scherm.style.opacity = String(
      (minder.matches ? entree : verloop(vlucht, 6.5, 6.99)) * (1 - uit),
    );
    rond = px >= baan.pixel(slot) - 1 && !open && !inspectie;
  }

  function stap() {
    if (weg) return;
    // Een uitlopende native scroll kan de laatste pixel nogmaals schrijven
    // terwijl Lenis de eigen sprong naar nul afschermt. Beide posities
    // moeten dan nul zijn, ook als de browser geen nieuw event stuurt.
    if (
      performance.now() < negeerTot &&
      lenis.actualScroll >= baan.pixel(slot) - 1
    ) {
      vlak.scrollTop = 0;
      naarBegin();
    }
    teken();
    if (rond && ++wissel >= 3) naarBegin();
    frame = requestAnimationFrame(stap);
  }
  function toets(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (
      (open || inspectie) &&
      [
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
        "PageUp",
        "PageDown",
        " ",
        "t",
        "T",
        "b",
        "B",
      ].includes(e.key)
    ) {
      e.preventDefault();
    }
  }
  lenis.options.virtualScroll = (data) => {
    const { event, deltaX, deltaY } = data;
    if (event.type === "touchstart") {
      richting = null;
      negeerTot = 0;
    }
    if (
      event.type === "touchmove" &&
      !richting &&
      Math.hypot(deltaX, deltaY) > 2
    )
      richting = Math.abs(deltaX) > Math.abs(deltaY) ? "zij" : "omlaag";
    const uitloop = event.type === "wheel" && performance.now() < negeerTot;
    if (uitloop) negeerTot = performance.now() + 110;
    if (
      uitloop ||
      open ||
      inspectie ||
      (motor?.inBeeld &&
        (motor.scrollBlocked ||
          (richting === "zij" && event.type.startsWith("touch"))))
    ) {
      if (event.cancelable && event.type !== "touchstart")
        event.preventDefault();
      return false;
    }
    return invoer?.(data) ?? true;
  };
  const pasAan = new ResizeObserver(() => {
    cancelAnimationFrame(wijziging);
    wijziging = requestAnimationFrame(meet);
  });
  pasAan.observe(sterren);
  pasAan.observe(vlak);
  pasAan.observe(einde.parentElement);
  window.addEventListener("keydown", toets, true);
  const stop = lenis.on("scroll", teken);
  meet();
  stap();
  function los() {
    weg = true;
    stop();
    pasAan.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(wijziging);
    clearTimeout(wachtTimer);
    lenis.options.virtualScroll = invoer;
    window.removeEventListener("keydown", toets, true);
    standen.forEach((naam) => blad.removeAttribute(naam));
    artikel?.los();
    studio?.los();
    if (muziek.current) muziek.current.volume = 0.35;
  }
  return { laad, los };
}
