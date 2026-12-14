import { kristallen } from "./traject.js";

export function leesDetail() {
  const naam = location.hash.slice("#studio-".length);
  return location.hash.startsWith("#studio-") && kristallen.includes(naam)
    ? naam
    : "";
}

// De browser krijgt één geschiedenisregel voor het detail, ook als je
// daarin doorklikt. Het onderliggende scrollvlak blijft op de meteoriet.
export function details(motor, zetLaag, spring) {
  let gevraagd = "";
  let bezig = false;
  let verlaten = false;
  let actief = motor.isDetailOpen ? kristallen[motor.detailIndex] : "";
  async function volg() {
    gevraagd = leesDetail();
    if (bezig || verlaten) return;
    bezig = true;
    try {
      while (actief !== gevraagd && !verlaten) {
        zetLaag(true);
        if (actief) {
          await motor.navigateToSection("home");
          actief = "";
        } else {
          actief = gevraagd;
          spring(2.35 + kristallen.indexOf(actief));
          // Laat de motor eerst de juiste kubus meten.
          await new Promise(requestAnimationFrame);
          if (!verlaten)
            await motor.navigateToSection("project", "/", { project: actief });
        }
      }
    } finally {
      bezig = false;
      if (!verlaten) zetLaag(!!actief);
    }
  }
  window.addEventListener("popstate", volg);
  window.addEventListener("hashchange", volg);
  return {
    volg,
    open(naam) {
      if (verlaten || bezig) return;
      if (!naam && history.state?.studio) {
        history.back();
        return;
      }
      if (!naam && !actief) return;
      if (naam && !kristallen.includes(naam)) return;
      const methode = naam && !actief ? "pushState" : "replaceState";
      const hash = naam ? "#studio-" + naam : "";
      history[methode](
        {
          ...history.state,
          studio: !!naam && (!actief || history.state?.studio),
        },
        "",
        location.pathname + location.search + hash,
      );
      volg();
    },
    los() {
      verlaten = true;
      window.removeEventListener("popstate", volg);
      window.removeEventListener("hashchange", volg);
    },
  };
}
