import * as T from "three";
import { constructie, maakStoffen } from "./vormen.js";
import { meubel } from "./meubel.js";
import { stoel } from "./stoel.js";
import { accessoires } from "./accessoires.js";
import { apparatuur } from "./apparatuur.js";

const paden = {
  hout: "/warehouse/loods/hout.webp",
  site: "/warehouse/loods/site.webp",
  code: "/warehouse/loods/code.webp",
  worktailored: "/studio/projecten/worktailored/telefoon.webp",
  puntify: "/studio/projecten/puntify/telefoon.webp",
};

export async function bureau() {
  const lader = new T.TextureLoader();
  const beelden = {};
  await Promise.all(
    Object.entries(paden).map(async ([naam, pad]) => {
      const kaart = await lader.loadAsync(pad);
      kaart.name = naam;
      kaart.colorSpace = T.SRGBColorSpace;
      kaart.anisotropy = 4;
      beelden[naam] = kaart;
    }),
  );
  beelden.hout.wrapS = beelden.hout.wrapT = T.RepeatWrapping;
  const vorm = constructie();
  const stoffen = maakStoffen(beelden.hout);
  const tijd = { value: 0 };
  meubel(vorm, stoffen);
  apparatuur(vorm, stoffen, beelden, tijd);
  accessoires(vorm, stoffen);
  stoel(vorm, stoffen);
  const geheel = vorm.bundel();
  geheel.userData.beweeg = (seconden) => {
    tijd.value = seconden;
  };
  return geheel;
}
