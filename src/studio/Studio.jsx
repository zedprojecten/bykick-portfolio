import { useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useShellMedia } from "../thema.js";
import { useFormaat } from "../scroll.js";
import { traject } from "./traject.js";
import { verbind } from "./verbinding.js";
import "./rondgang.css";
import "./studio.css";

export function Studio({ begin, sterren, einde, pauze }) {
  const scherm = useRef(null);
  const geluid = useRef(false);
  const lenis = useLenis();
  const { soundEnabled, muziek } = useShellMedia();
  const { height, width } = useFormaat();
  const [mislukt, meld] = useState(false);
  geluid.current = soundEnabled;
  useLayoutEffect(() => {
    if (!lenis || !sterren.current || !einde.current) return;
    return verbind({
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
  }, [lenis, pauze, muziek, begin, sterren, einde]);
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
