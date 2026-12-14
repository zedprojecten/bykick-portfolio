import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const contactAdres = "mailto:hi@bykick.nl";

// Een bestaande link naar /#contact wijst nu de mailactie aan. Alleen een
// bewuste klik op de link zelf mag het mailprogramma openen.
export function useContactAnker({ actief, smal, menuOpen, zetMenuOpen }) {
  const link = useRef(null);
  const [aangevraagd, zetAangevraagd] = useState(false);

  useEffect(() => {
    if (!actief) return;
    const volgAnker = () => zetAangevraagd(location.hash === "#contact");
    volgAnker();
    window.addEventListener("hashchange", volgAnker);
    return () => window.removeEventListener("hashchange", volgAnker);
  }, [actief]);

  useLayoutEffect(() => {
    if (!actief || !aangevraagd) return;
    if (smal && !menuOpen) {
      zetMenuOpen(true);
      return;
    }
    link.current?.focus({ preventScroll: true });
    zetAangevraagd(false);
  }, [actief, aangevraagd, smal, menuOpen, zetMenuOpen]);

  return link;
}
