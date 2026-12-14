import inhoud from "./inhoud.js";
import { maakRoute } from "./route.js";

export const station = 0.66;
export const landing = 4.35;
export const route = maakRoute(inhoud.links.length);
export const laatste = landing + route.haltes.at(-1).rit;
// De eigen herhaling van de motor begint op lengte - 1. Blijf ervoor,
// ook na het afronden van de Lenis-positie naar een fysieke pixel.
export const einde = landing + route.lengte - 1.02;
export const kristallen = inhoud.cubes.map(({ hash }) => hash);

export function verloop(waarde, begin, eind) {
  const x = Math.min(1, Math.max(0, (waarde - begin) / (eind - begin)));
  return x * x * (3 - 2 * x);
}

export function traject(boven, hoogte, breedte) {
  const maat =
    breedte < hoogte
      ? Math.max(620, hoogte)
      : Math.max(760, Math.min(1333, 1.35 * hoogte));
  const pixel = (y) => boven + (y - station) * maat;
  const positie = (px) => station + (px - boven) / maat;
  function stand(px) {
    const vlucht = 8 + (px - boven) / hoogte;
    const y = Math.max(station, Math.min(einde, positie(px)));
    return {
      vlucht,
      y,
      nadering: verloop(vlucht, 6.54, 8),
      vertrek: verloop(y, laatste + 0.035, einde),
      terug: verloop(y, laatste + 0.27, einde - 0.08),
    };
  }
  return {
    pixel,
    positie,
    stand,
    hoogte: Math.ceil(pixel(einde) - boven) + hoogte,
  };
}
