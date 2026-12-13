import React, { createRef, useEffect, useMemo, useRef, useState } from "react";
import { PaginaLink } from "./navigatie.js";
import projecten from "./projecten.json";

export const werkId = "selected-work";

// Twee reeksen met dezelfde uitsnedes als de eerste tien kaarten.
// De laatste drie projecten vormen samen één rij op grote schermen.
const indeling = [
  ["col-span-12 lg:col-span-8 lg:col-start-5", "16 / 9"],
  ["col-span-12 lg:col-start-1 lg:col-span-6 xl:col-span-5", "16 / 9"],
  [
    "col-span-12 lg:col-span-6 xl:col-span-5 lg:col-start-7 xl:col-start-7",
    "16 / 9",
  ],
  [
    "col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-6 xl:col-span-3",
    "20 / 13",
  ],
  [
    "col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-10 xl:col-span-3",
    "20 / 13",
  ],
  [
    "col-span-12 lg:col-start-1 lg:col-span-4 xl:col-start-1 xl:col-span-3",
    "133 / 187",
  ],
  ["col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-5 xl:col-span-3", "1"],
  ["col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-9 xl:col-span-3", "1"],
  ["col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-6 xl:col-span-3", "1"],
  [
    "col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-10 xl:col-span-3",
    "1",
  ],
];

function maakKaart(project, i) {
  const basis = "/work/" + project.id;
  const [kolommen, verhouding] = indeling[i < 20 ? i % 10 : i - 15];
  return {
    ...project,
    kolommen,
    verhouding,
    href: "/" + project.slug,
    imageUrl: basis + ".webp",
    hoverImageUrl: basis + "-hover.webp",
    beweging: i % 5,
    uitgesteld: i > 2,
    targetRef: createRef(),
  };
}

export function Werk({ onImagesChange }) {
  const kaarten = useMemo(() => projecten.map(maakKaart), []);
  const raster = useRef(null);
  const [ruimte, zetRuimte] = useState(0);

  useEffect(() => {
    onImagesChange(kaarten);
    return () => onImagesChange([]);
  }, [kaarten, onImagesChange]);

  useEffect(() => {
    const element = raster.current;
    const meet = () => zetRuimte(element.clientWidth / 12);
    meet();
    const observer = new ResizeObserver(meet);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={werkId}
      aria-label="Selected work"
      className="px-4 lg:px-14 py-18 lg:py-24 w-full"
    >
      <div
        ref={raster}
        className="grid grid-cols-12 w-full"
        style={{ rowGap: ruimte }}
      >
        {kaarten.map((kaart) => (
          <article key={kaart.id} className={kaart.kolommen}>
            <PaginaLink
              href={kaart.href}
              className="group block space-y-3 p-2"
              aria-label={kaart.naam + " · " + kaart.branche}
            >
              <div
                ref={kaart.targetRef}
                aria-hidden="true"
                className="relative w-full pointer-events-none select-none"
                style={{ aspectRatio: kaart.verhouding }}
              >
                {kaart.label && (
                  <span className="top-0 right-0 z-10 absolute bg-selection px-1 font-mono-2 text-black text-xs uppercase pointer-events-none select-none">
                    {kaart.label}
                  </span>
                )}
              </div>
              <div className="werkregel flex justify-between items-center gap-3 min-w-0 text-xs lg:text-sm uppercase">
                <span>{kaart.naam}</span>
                <span className="font-mono-2 whitespace-nowrap shrink-0">
                  {kaart.soort}
                </span>
              </div>
            </PaginaLink>
          </article>
        ))}
      </div>
    </section>
  );
}
