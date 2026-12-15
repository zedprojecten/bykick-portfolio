import { bereidGlitchVoor } from "./glitch.js";
import { station, kristallen } from "./traject.js";

// Eén instantie per document. Projectpagina's ontkoppelen de houder en
// pauzeren de motor. Zo blijven ook de shaderprogramma's bruikbaar bij terug.
let instantie;
export function laadStudio(doel) {
  if (!instantie) {
    // Haal de inrichting op terwijl de motor de drie werelden voorbereidt.
    // Station kan al starten als de voertuigen of de hal nog niet klaar zijn.
    const wereld = voorbereiden(doel);
    const route = import("./rondgang.js").then(async ({ inrichting, rondgang }) => {
      await inrichting;
      return rondgang;
    });
    const hal = Promise.all([wereld, route]).then(([{ motor }, rondgang]) =>
      motor.richtIn(rondgang),
    );
    instantie = { wereld, hal };
  }
  return instantie;
}

async function voorbereiden(doel) {
  const pad = "/warehouse/assets/wereld.js";
  const {
    default: Wereld,
    gebeurtenissen,
    pauzeer,
    scherm,
  } = await import(/* @vite-ignore */ pad);
  const houder = document.createElement("div");
  houder.className = "studio-licht";
  doel.append(houder);
  const wereld = new Wereld({ target: houder });
  const motor = await wereld.ready;
  if (!motor?.scrollComposers) throw Error("Dit toestel kan Studio niet tonen");
  const ruimte = motor.scrollComposers[0].passes[0].scene;
  ruimte.introTL.progress(1, true).pause();
  motor.isFirstNavigation = false;
  motor.currentSection = "home";
  motor.mainMesh.material = motor.material;
  motor.glitch = bereidGlitchVoor(motor.material);
  motor.enableScroll = () => {};
  motor.houder = houder;
  motor.scroll.y =
    motor.scroll.targetY1 =
    motor.scroll.targetY2 =
    motor.autoCenter.lastTarget =
      station;
  motor.nadering = 0;
  motor.inBeeld = false;
  let volume = 0;
  let actief = false;
  let koppeling;
  function geluid(niveau) {
    if (volume === niveau) return;
    volume = niveau;
    gebeurtenissen.emit("webgl_audio_global_volume", niveau);
  }
  function teken(aan) {
    if (aan === actief) return;
    actief = aan;
    pauzeer(!aan);
    if (!aan) geluid(0);
  }
  gebeurtenissen.on("webgl_switch_scene", (adres) => {
    if (motor.inBeeld) koppeling?.open(adres.split("/")[1]);
  });
  gebeurtenissen.on("studio_link", (url) => {
    const volgende = url.split("/warehouse/portfolio/")[1];
    if (kristallen.includes(volgende)) koppeling?.open(volgende);
    else window.open(url, "_blank", "noopener,noreferrer");
  });
  motor.centerScroll = (y, duur) => koppeling?.centreer(y, duur);
  motor.zetPositie = (y) => koppeling?.spring(y);
  motor.inspecteer = (aan) => koppeling?.inspecteer(aan);

  // Wacht ook op de eerste samengestelde afbeelding vóór de overdracht.
  const klaar = new Promise((resolve) =>
    gebeurtenissen.once("webgl_postrender", resolve),
  );
  teken(true);
  await klaar;
  teken(false);
  return {
    motor,
    teken,
    geluid,
    verbind(doel, bediening) {
      if (houder.parentElement !== doel) doel.append(houder);
      koppeling = bediening;
    },
    los() {
      koppeling = null;
      motor.inBeeld = false;
      teken(false);
      houder.remove();
    },
    get klaar() {
      return !scherm.renderer.webgl.getContext().isContextLost();
    },
  };
}
