import React, { useCallback } from "react";
import {
  Overgang,
  FullscreenTransitionProvider,
  useRouteTransitionController,
} from "./overgang.js";
import {
  ShellMediaProvider,
  ThemeModeProvider,
  useShellMedia,
} from "./thema.js";
import { PointerProvider } from "./aanwijzer.js";
import { Scrollvlak } from "./scroll.js";
import { Navigatie, PENDING_SCROLL_ANCHOR_SESSION_KEY } from "./navigatie.js";
import projecten from "./projecten.json";
import { usePathname } from "./route.jsx";
import { Start } from "./scene.js";
import Artikel from "./artikelen/index.jsx";

function Pagina() {
  const pad = usePathname();
  const { fontsReady } = useShellMedia();
  const { startNavigation } = useRouteTransitionController();
  const gaNaar = useCallback(
    (doel: string) => {
      if (doel.startsWith("/#")) {
        sessionStorage.setItem(
          PENDING_SCROLL_ANCHOR_SESSION_KEY,
          doel.slice(1),
        );
        startNavigation("/");
      } else startNavigation(doel);
    },
    [startNavigation],
  );
  React.useEffect(() => {
    const titel = projecten.find((p) => "/" + p.slug === pad)?.naam;
    document.title = [titel, "by Kick | Kick Zürlohe"]
      .filter(Boolean)
      .join(" | ");
  }, [pad]);
  return (
    <>
      <Overgang />
      <div
        className={
          fontsReady ? "" : "invisible pointer-events-none select-none"
        }
        aria-hidden={!fontsReady}
      >
        <Navigatie />
        <Scrollvlak key={pad}>
          {pad === "/" ? <Start /> : <Artikel pad={pad} gaNaar={gaNaar} />}
        </Scrollvlak>
      </div>
    </>
  );
}

export default function App() {
  return (
    <ThemeModeProvider>
      <ShellMediaProvider>
        <PointerProvider>
          <FullscreenTransitionProvider>
            <Pagina />
          </FullscreenTransitionProvider>
        </PointerProvider>
      </ShellMediaProvider>
    </ThemeModeProvider>
  );
}
