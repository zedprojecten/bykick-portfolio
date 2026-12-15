import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useRouteTransitionController } from "../overgang.js";
import { useShellMedia } from "../thema.js";
import { useFormaat } from "../scroll.js";
import { traject } from "./traject.js";
import { verbind } from "./verbinding.js";
import "./rondgang.css";
import "./studio.css";

export function Studio({ begin, sterren, einde, pauze }) {
  const scherm = useRef(null);
  const geluid = useRef(false);
  const verbinding = useRef(null);
  const lenis = useLenis();
  const { soundEnabled, muziek, fontsReady } = useShellMedia();
  const { readyToLoadHeavy } = useRouteTransitionController();
  const { height, width } = useFormaat();
  const [mislukt, meld] = useState(false);
  geluid.current = soundEnabled;
  useLayoutEffect(() => {
    if (!lenis || !sterren.current || !einde.current) return;
    verbinding.current = verbind({
      lenis,
      pauze,
      muziek,
      geluid,
      meld,
      begin: begin.current,
      sterren: sterren.current,
      einde: einde.current,
      scherm: scherm.current,
    });
    return () => {
      verbinding.current.los();
      verbinding.current = null;
    };
  }, [lenis, pauze, muziek, begin, sterren, einde]);
  useEffect(() => {
    // De openingsscène en letters krijgen voorrang. De onthulling van Hello
    // hoeft zelf niet te wachten op de modellen en texturen van de Studio.
    if (readyToLoadHeavy && fontsReady) verbinding.current?.laad();
  }, [readyToLoadHeavy, fontsReady, lenis]);
  return (
    <section
      ref={einde}
      data-studioroute=""
      aria-label="Studio"
      style={{ height: traject(0, height, width).hoogte }}
    >
      <div ref={scherm} className="studio-laag" />
      {mislukt && (
        <div className="studio-alternatief">
          <a href="https://webdesign.bykick.nl/warehouse/">Explore Studio</a>
          <button
            onClick={() => lenis.scrollTo(0, { immediate: true, force: true })}
          >
            Back to Hello
          </button>
        </div>
      )}
      <a
        className="studio-bronnen"
        href="/warehouse/bronnen.txt"
        target="_blank"
        rel="noopener"
      >
        Sources &amp; credits
      </a>
    </section>
  );
}
