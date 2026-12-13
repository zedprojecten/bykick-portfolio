import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { Link, usePathname } from "./route.jsx";
import {
  useRouteTransitionController,
  useFullscreenTransitionController,
} from "./overgang.js";
import { scroll, useFormaat, volgPositie, useBijEinde } from "./scroll.js";
import { witteStippel, stippel, witteRand, rand } from "./vorm.js";
import {
  useState,
  useEffect,
  useMemo,
  useRef,
  useLayoutEffect,
  useCallback,
} from "react";
import { useInBeeld, Tekst } from "./letters.js";
import { AnimatePresence, motion } from "framer-motion";
import {
  Themaknop,
  Geluidknop,
  useBrowser,
  useShellMedia,
  useThemeMode,
} from "./thema.js";
import {
  usePointerPosition,
  useSmal,
  useSchaal,
  overgangKleur,
  leesSchaal,
} from "./aanwijzer.js";
import { werkId } from "./werk.jsx";
import { contactId } from "./contact.js";

export const { PaginaLink } = (() => {
  const PaginaLink = function ({
    href: a,
    children: h,
    className: i,
    dotted: j = !1,
    dottedTone: k = "default",
    useActiveClass: l = !1,
    activeClass: m,
    style: n,
    onClick: o,
    ...p
  }) {
    let { startNavigation: q } = useRouteTransitionController(),
      r = usePathname(),
      s = "string" == typeof a ? a : a?.pathname || "",
      t = "white" === k ? witteStippel : stippel,
      u = "white" === k ? witteRand : rand,
      v = [j && t, j && s === r && l && (void 0 !== m ? m : u), i]
        .filter(Boolean)
        .join(" ");
    return jsx(Link, {
      href: a,
      className: v,
      style: n,
      onClick: (b) => {
        if (
          ("function" == typeof o && o(b),
          !b.defaultPrevented &&
            0 === b.button &&
            !(b.metaKey || b.altKey || b.ctrlKey || b.shiftKey))
        ) {
          b.preventDefault();
          let c = "string" == typeof a ? a : a?.pathname || "";
          if (c) {
            if (c === r)
              return void scroll.lenisScrollTo(0, {
                lerp: 0.1,
              });
            q(c);
          }
        }
      },
      ...p,
      children: h,
    });
  };
  return { PaginaLink };
})();

export const { Wereldbol, useLaden, Raster } = (() => {
  let e = "M24 23C11.8497 23 2 18.0751 2 12C2 5.92487 11.8497 1 24 1",
    f = {
      stroke: "currentColor",
      strokeWidth: 1,
      vectorEffect: "non-scaling-stroke",
    };
  function i() {
    let a = usePathname(),
      { readyToLoadHeavy: b } = useRouteTransitionController();
    return "/" === a && !b;
  }
  let k = "rgba(255, 255, 255, 0.1)";

  const Wereldbol = function ({ className: a }) {
    let { ref: g, hasEnteredViewport: h } = useInBeeld({
        threshold: 0.1,
      }),
      i = (function () {
        let [a, b] = useState(!1);
        return (
          useEffect(() => {
            let a = window.matchMedia("(prefers-reduced-motion: reduce)"),
              c = () => b(a.matches);
            return (
              c(),
              a.addEventListener("change", c),
              () => a.removeEventListener("change", c)
            );
          }, []),
          a
        );
      })();
    return jsx("div", {
      ref: g,
      className: a,
      style: i
        ? void 0
        : {
            opacity: +!!h,
            transitionProperty: "opacity",
            transitionDuration: "300ms",
            transitionTimingFunction: "ease",
            transitionDelay: h ? "600ms" : "0ms",
            willChange: "opacity",
          },
      children: jsxs("svg", {
        width: "48",
        height: "24",
        viewBox: "0 0 48 24",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        "aria-hidden": "true",
        children: [
          jsx("ellipse", {
            ...f,
            strokeWidth: 1,
            cx: "24",
            cy: "12",
            rx: "22",
            ry: "11",
          }),
          jsx("path", {
            ...f,
            d: "M2 12H46",
          }),
          i || !h
            ? jsx("path", {
                ...f,
                d: e,
              })
            : Array.from(
                {
                  length: 6,
                },
                (a, c) =>
                  jsx(
                    "g",
                    {
                      transform: "translate(24 12)",
                      children: jsxs("g", {
                        children: [
                          jsx("animateTransform", {
                            attributeName: "transform",
                            type: "scale",
                            dur: "2600ms",
                            repeatCount: "indefinite",
                            values: "1 1;-1 1",
                            keyTimes: "0;1",
                            calcMode: "spline",
                            keySplines: "0.42 0 0.58 1",
                            begin: `-${(2600 * c) / 6}ms`,
                          }),
                          jsx("path", {
                            ...f,
                            d: e,
                            transform: "translate(-24 -12)",
                          }),
                        ],
                      }),
                    },
                    `m-${c}`,
                  ),
              ),
        ],
      }),
    });
  };
  const useLaden = i;
  const Raster = () => {
    let { width: a, height: d } = useFormaat(),
      e = i(),
      f = a < 1024 ? 16 : 56,
      {
        verticalPath: g,
        horizontalPath: h,
        crossPath: l,
      } = useMemo(() => {
        let b = Math.max(0, a - 2 * f),
          c = Math.max(0, d / 3 - 12),
          e = c + 24,
          g = e + c,
          h = a < 1280 ? 2 : 3,
          i = Array.from(
            {
              length: h + 1,
            },
            (a, c) => f + (c / h) * b,
          ).map((a) => Math.round(a) + 0.5),
          j = [
            {
              startY: 0,
              endY: c,
            },
            {
              startY: e,
              endY: g,
            },
            {
              startY: g + 24,
              endY: d,
            },
          ],
          k = [c + 12, g + 12],
          l = j
            .map(({ startY: a, endY: b }) =>
              i.map((c) => `M${c} ${a}V${b}`).join(""),
            )
            .join("");
        return {
          verticalPath: l,
          horizontalPath: k
            .map((b) => {
              if (i.length < 2) return "";
              let c = i[0],
                d = i[i.length - 1],
                e = i.slice(0, -1).map((a, c) => {
                  let d = i[c + 1];
                  return `M${a + 12} ${b}H${d - 12}`;
                });
              return [`M0 ${b}H${c - 12}`, ...e, `M${d + 12} ${b}H${a}`].join(
                "",
              );
            })
            .join(""),
          crossPath: i
            .flatMap((a) =>
              k.flatMap((b) => [
                `M${a} ${b - 6}V${b + 6}`,
                `M${a - 6} ${b}H${a + 6}`,
              ]),
            )
            .join(""),
        };
      }, [d, f, a]);
    return e
      ? null
      : jsx("div", {
          className:
            "z-20 fixed inset-0 w-full h-full pointer-events-none mix-blend-difference",
          children: jsxs("svg", {
            viewBox: `0 0 ${a} ${d}`,
            className: "block shape-rendering-crispEdges",
            children: [
              jsx("path", {
                d: g,
                stroke: k,
                strokeWidth: "1",
                fill: "none",
              }),
              jsx("path", {
                d: h,
                stroke: k,
                strokeWidth: "1",
                fill: "none",
              }),
              jsx("path", {
                d: l,
                stroke: "#FFFFFF",
                strokeWidth: "1",
                fill: "none",
                opacity: 0.4,
              }),
            ],
          }),
        });
  };
  return { Wereldbol, useLaden, Raster };
})();

export const { Schuifbalk } = (() => {
  let f = 2 * Math.PI * 12;
  function g(a, b, c) {
    return Math.min(c, Math.max(b, a));
  }
  let h = {
    SVG_HEIGHT: 200,
    TRACK_END: 194,
    TRACK_LENGTH: 188,
    HIDE_DELAY: 2e3,
    INITIAL_SHOW_DURATION: 3e3,
    TRACK_START: 6,
  };

  const Schuifbalk = ({ hidden: a = !1 }) => {
    let i = scroll.useContainerEl(),
      [j, k] = useState(!1),
      l = useRef(null),
      m = useRef(null),
      [n, o] = useState(!0),
      [p, q] = useState(!1),
      r = useRef(null),
      s = useRef(null),
      t = useRef(!1),
      u = useRef({
        startY: 0,
        startScrollTop: 0,
      });
    useLayoutEffect(
      () => () => {
        (s.current?.abort(), (s.current = null));
      },
      [],
    );
    let v = useCallback((a = h.HIDE_DELAY) => {
      (o(!0),
        r.current && clearTimeout(r.current),
        (r.current = setTimeout(() => {
          o(!1);
        }, a)));
    }, []);
    (useEffect(() => {
      if (!i) return;
      r.current = setTimeout(() => o(!1), h.INITIAL_SHOW_DURATION);
      let a = requestAnimationFrame(() => q(!0));
      return () => {
        (cancelAnimationFrame(a), r.current && clearTimeout(r.current));
      };
    }, [i]),
      useEffect(() => {
        if (!i) return;
        let a = () => {
          let a = scroll.getScrollTopPx(),
            b = a >= 36;
          k((a) => (a === b ? a : b));
          let c = Math.max(1, i.scrollHeight),
            e = Math.max(1, i.clientHeight),
            j = g(a / Math.max(1, c - e), 0, 1),
            n = h.TRACK_LENGTH,
            o = Math.max(20, n * g(e / c, 0, 1)),
            p = h.TRACK_START + j * (n - o);
          (l.current?.setAttribute("d", `M 16 ${p} V ${p + o}`),
            m.current?.setAttribute("stroke-dashoffset", String(f * (1 - j))));
        };
        a();
        let b = volgPositie(() => {
            (a(), t.current || v(h.HIDE_DELAY));
          }),
          c =
            "u" > typeof ResizeObserver ? new ResizeObserver(() => a()) : null;
        c?.observe(i);
        let j = i.firstElementChild;
        j instanceof HTMLElement && c?.observe(j);
        let n = [],
          o = 3,
          p = () => {
            (a(), (o -= 1) > 0 && n.push(requestAnimationFrame(p)));
          };
        n.push(requestAnimationFrame(p));
        let q = () => a();
        return (
          window.addEventListener("load", q, {
            passive: !0,
          }),
          () => {
            for (let a of (b(),
            c?.disconnect(),
            window.removeEventListener("load", q),
            n))
              cancelAnimationFrame(a);
          }
        );
      }, [i, v]));
    let w = useCallback(() => {
        scroll.scrollToTop("smooth");
      }, []),
      x = useCallback(() => {
        let a = scroll.getContainerEl(),
          b = a
            ? a.scrollHeight
            : Math.max(
                document.documentElement.scrollHeight,
                document.body.scrollHeight,
                1,
              ),
          c = a
            ? a.clientHeight
            : Math.max(
                1,
                window.innerHeight ||
                  document.documentElement.clientHeight ||
                  1,
              );
        return {
          el: a,
          totalH: b,
          clientH: c,
          validH: Math.max(1, b - c),
        };
      }, []),
      y = useCallback(
        (a) => {
          if (!t.current) return;
          let b = a.clientY - u.current.startY,
            { totalH: c, clientH: e, validH: f } = x(),
            i = h.TRACK_LENGTH,
            j = Math.max(20, i * (c > 0 ? g(e / c, 0, 1) : 1)),
            k = i - j;
          if (k <= 0) return;
          let l = u.current.startScrollTop + (f / k) * b;
          scroll.lenisScrollTo(l, {
            immediate: !0,
          });
        },
        [x],
      ),
      z = useCallback(() => {
        ((t.current = !1),
          s.current?.abort(),
          (s.current = null),
          (document.body.style.userSelect = ""),
          r.current && clearTimeout(r.current),
          (r.current = setTimeout(() => {
            o(!1);
          }, h.HIDE_DELAY)));
      }, []);
    return jsxs(Fragment, {
      children: [
        i &&
          jsx("div", {
            className: `pointer-events-auto top-1/2 right-0 bottom-0 z-30 fixed w-14 px-3 h-50 -translate-y-1/2 hidden lg:block ${p ? "transition-opacity duration-500" : ""} ${n ? "opacity-100" : "opacity-0"}${a ? " hidden!" : ""}`,
            "aria-hidden": a,
            onMouseEnter: () => {
              (o(!0), r.current && clearTimeout(r.current));
            },
            onMouseLeave: () => {
              (r.current && clearTimeout(r.current),
                (r.current = setTimeout(() => {
                  o(!1);
                }, h.HIDE_DELAY)));
            },
            children: jsxs("svg", {
              width: "32",
              height: "200",
              viewBox: "0 0 32 200",
              fill: "none",
              xmlns: "http://www.w3.org/2000/svg",
              onClick: (a) => {
                let b = a.currentTarget.getBoundingClientRect(),
                  c = a.clientY - b.top,
                  e = h.SVG_HEIGHT / b.height,
                  f = h.TRACK_START,
                  i = h.TRACK_END,
                  j = i - f,
                  k = (g(c * e, f, i) - f) / j,
                  { validH: l } = x();
                scroll.lenisScrollTo(k * l, {
                  immediate: !1,
                });
              },
              children: [
                jsx("path", {
                  d: "M 16 6 V 194",
                  stroke: "currentColor",
                  strokeOpacity: 0.2,
                  strokeWidth: "6",
                  strokeLinejoin: "round",
                  strokeLinecap: "round",
                }),
                jsx("path", {
                  ref: l,
                  d: "M 16 6 V 6",
                  stroke: "currentColor",
                  strokeWidth: "6",
                  strokeLinejoin: "round",
                  strokeLinecap: "round",
                  onMouseDown: (a) => {
                    (a.preventDefault(),
                      a.stopPropagation(),
                      (t.current = !0),
                      (u.current = {
                        startY: a.clientY,
                        startScrollTop: scroll.getScrollTopPx(),
                      }),
                      r.current && clearTimeout(r.current),
                      o(!0),
                      (document.body.style.userSelect = "none"),
                      s.current?.abort(),
                      (s.current = new AbortController()));
                    let b = s.current.signal;
                    (document.addEventListener("mousemove", y, {
                      signal: b,
                    }),
                      document.addEventListener("mouseup", z, {
                        signal: b,
                      }));
                  },
                  onClick: (a) => a.stopPropagation(),
                }),
              ],
            }),
          }),
        i &&
          jsx("div", {
            className: `pointer-events-auto lg:hidden right-0 bottom-0 z-30 fixed flex justify-center items-center px-6 py-6${a ? " hidden" : ""}`,
            role: "button",
            tabIndex: a ? -1 : 0,
            "aria-label": "Scroll to top",
            "aria-hidden": a,
            onClick: w,
            onKeyDown: (a) => {
              ("Enter" === a.key || " " === a.key) && (a.preventDefault(), w());
            },
            children: jsxs("svg", {
              width: "24px",
              height: "24px",
              viewBox: "0 0 32 32",
              className: `${j ? "scale-100" : "scale-50"} transition-all duration-[0.66s] ease-66 pointer-events-none`,
              children: [
                jsx("circle", {
                  r: "12",
                  cy: "16",
                  cx: "16",
                  fill: "none",
                  strokeLinejoin: "round",
                  strokeLinecap: "round",
                  strokeWidth: j ? "4" : "8",
                  stroke: "currentColor",
                  strokeOpacity: j ? 0.2 : 1,
                  transform: "rotate(-90 16 16)",
                  style: {
                    transition:
                      "stroke-opacity 0.66s cubic-bezier(0.66, 0, 0.01, 1), stroke-width 0.66s cubic-bezier(0.66, 0, 0.01, 1)",
                  },
                }),
                jsx("circle", {
                  ref: m,
                  r: "12",
                  cy: "16",
                  cx: "16",
                  fill: "none",
                  strokeLinejoin: "round",
                  strokeLinecap: "round",
                  strokeWidth: j ? "4" : "8",
                  stroke: "currentColor",
                  strokeDashoffset: f,
                  strokeDasharray: f,
                  transform: "rotate(-90 16 16)",
                  style: {
                    transition:
                      "stroke-opacity 0.66s cubic-bezier(0.66, 0, 0.01, 1), stroke-width 0.66s cubic-bezier(0.66, 0, 0.01, 1)",
                  },
                }),
              ],
            }),
          }),
      ],
    });
  };
  return { Schuifbalk };
})();

export const { PENDING_SCROLL_ANCHOR_SESSION_KEY, Navigatie } = (() => {
  let C = "blue:pendingScrollAnchor",
    D = new Set(["l", "d", "a", "s", "t", "b"]);

  const PENDING_SCROLL_ANCHOR_SESSION_KEY = C;
  const Navigatie = function () {
    let a = usePathname(),
      { menuOpen: E, setMenuOpen: F } = useFullscreenTransitionController(),
      { startNavigation: G } = useRouteTransitionController(),
      H = useLaden(),
      I = useRef(!1),
      [J, K] = useState(0),
      L = useCallback(() => {
        K((a) => a + 1);
      }, []),
      M = useCallback(() => {
        K((a) => Math.max(0, a - 1));
      }, []),
      N = useCallback(() => {
        K(0);
      }, []),
      { theme: O } = useThemeMode(),
      { soundEnabled: P } = useShellMedia(),
      Q = useRef({
        theme: O,
        soundEnabled: P,
      });
    (useEffect(() => {
      let a = Q.current;
      (a.theme !== O || a.soundEnabled !== P) &&
        ((Q.current = {
          theme: O,
          soundEnabled: P,
        }),
        K((a) => (a > 0 ? 0 : a)));
    }, [O, P]),
      useEffect(() => {
        E || (I.current = !1);
      }, [E]),
      useEffect(() => {
        let a = (a) => {
          if (
            a.defaultPrevented ||
            a.metaKey ||
            a.ctrlKey ||
            a.altKey ||
            ((a) => {
              if (!(a instanceof HTMLElement)) return !1;
              let b = a.tagName;
              return (
                "INPUT" === b ||
                "TEXTAREA" === b ||
                "SELECT" === b ||
                a.isContentEditable
              );
            })(a.target)
          )
            return;
          let b = 1 === a.key.length ? a.key.toLowerCase() : "";
          D.has(b) && N();
        };
        return (
          window.addEventListener("keydown", a),
          () => window.removeEventListener("keydown", a)
        );
      }, [N]));
    let R = usePointerPosition(),
      { width: S, height: T } = useFormaat(),
      U = useSmal(),
      V = useBrowser(),
      W = useSchaal(),
      X = W ? witteStippel : stippel,
      Y = E ? "bg-l1" : W ? "bg-white" : "bg-l1",
      Z = `h-0.5 ${Y} absolute transition-all duration-[1200ms] ease-66`,
      $ = E && I.current,
      _ = $ ? witteStippel : stippel,
      aa = `${stippel} p-2 text-l1 uppercase cursor-pointer pointer-events-auto ${overgangKleur}`,
      ab = useBijEinde(0.5);
    scroll.useScrollEdgeShortcuts();
    let ac = (b) => {
      (F(!1), "/" === a)
        ? scroll.lenisScrollTo(b, {
            lerp: 0.1,
          })
        : (sessionStorage.setItem(C, b), G("/"));
    };
    (useEffect(() => {
      H && F(!1);
    }, [H, F]),
      useEffect(() => {
        U || F(!1);
      }, [U, F]));
    let ad = Math.round(R.x * S),
      ae = Math.round((1 - R.y) * T),
      af = ad.toString().padStart(4, "0"),
      ag = ae.toString().padStart(4, "0"),
      [ah, ai] = useState("--:--");
    useEffect(() => {
      const klok = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", hour: "2-digit", minute: "2-digit" });
      let a = () => {
        ai(klok.format(new Date()));
      };
      a();
      let b = window.setInterval(a, 6e4);
      return () => window.clearInterval(b);
    }, []);
    let aj = new Date().getFullYear();
    return jsxs(Fragment, {
      children: [
        jsxs("header", {
          className: `z-50 fixed inset-0 flex flex-col justify-between font-mono-2 pointer-events-none ${overgangKleur} ${W ? "text-white" : "text-l1"}`,
          children: [
            jsxs("div", {
              className:
                "flex justify-between items-center px-4 lg:px-14 py-4 lg:py-7 text-base",
              children: [
                jsxs(PaginaLink, {
                  dotted: !0,
                  dottedTone: E ? "default" : W ? "white" : "default",
                  className: `beeldmerk p-2 font-sans font-bold pointer-events-auto ${overgangKleur} ${E ? "text-l1" : ""}`,
                  style: {
                    fontVariationSettings: '"wght" 700, "wdth" 120',
                  },
                  "aria-label": "by Kick",
                  href: "/",
                  children: [
                    jsx(Tekst, {
                      text: "by",
                      startDelayMs: 300,
                      scrambleColors: !1,
                    }),
                    jsx(Tekst, {
                      text: " Kick",
                      startDelayMs: 300,
                      scrambleColors: !1,
                    }),
                  ],
                }),
                jsxs("div", {
                  className:
                    "hidden lg:flex flex-wrap justify-between items-center gap-x-3 gap-y-2 pointer-events-auto basis-1/2 xl:basis-1/3",
                  children: [
                    jsx("button", {
                      type: "button",
                      className: `${X} p-2 uppercase cursor-pointer`,
                      onClick: () => ac(`#${werkId}`),
                      children: jsx(Tekst, {
                        text: "Work",
                        startDelayMs: 300,
                        scrambleColors: !1,
                      }),
                    }),
                    jsx("button", {
                      type: "button",
                      className: `${X} p-2 uppercase cursor-pointer`,
                      onClick: () => ac(`#${contactId}`),
                      children: jsx(Tekst, {
                        text: "Contact",
                        startDelayMs: 300,
                        scrambleColors: !1,
                      }),
                    }),
                    jsx(Themaknop, {
                      className: `${X} p-2 uppercase cursor-pointer pointer-events-auto`,
                      light: "THEME[L]",
                      dark: "THEME[D]",
                      system: "THEME[A]",
                      startDelayMs: 300,
                      scrambleColors: !1,
                      onPointerEnter: L,
                      onPointerLeave: M,
                      onPointerDown: N,
                    }),
                    jsx(Geluidknop, {
                      className: `${X} p-2 uppercase cursor-pointer pointer-events-auto`,
                      startDelayMs: 300,
                      scrambleColors: !1,
                      onPointerEnter: L,
                      onPointerLeave: M,
                      onPointerDown: N,
                    }),
                  ],
                }),
                !H &&
                  jsx("div", {
                    className:
                      "lg:hidden flex flex-row justify-end items-center gap-4 col-span-6 p-2 cursor-pointer pointer-events-auto",
                    onClick: () =>
                      F((a) => {
                        let b = !a;
                        return (b && (I.current = leesSchaal()), b);
                      }),
                    children: jsxs("div", {
                      className: "relative w-6 h-6",
                      children: [
                        jsx("div", {
                          className: `${E ? "w-0 delay-150 opacity-0" : "w-6"} top-1.5 ${Z}`,
                        }),
                        jsx("div", {
                          className: `${E ? "w-0 opacity-0" : "w-6 delay-150"} bottom-1.5 ${Z}`,
                        }),
                        jsx("div", {
                          className: `${E ? "w-6 delay-150" : "w-0 opacity-0"} right-0 rotate-45 ${Z} top-2.75`,
                        }),
                        jsx("div", {
                          className: `${E ? "w-6" : "w-0 opacity-0 delay-150"} right-0 -rotate-45 ${Z} bottom-2.75`,
                        }),
                      ],
                    }),
                  }),
              ],
            }),
            jsxs("div", {
              className: "flex justify-between px-4 lg:px-14 py-4 lg:py-7",
              children: [
                "/" === a && ab
                  ? jsx(
                      Tekst,
                      {
                        className: "p-2 uppercase",
                        text: `Kick Zürlohe (c) ${aj}`,
                        startDelayMs: 300,
                        letterDelayMs: 40,
                        scrambleColors: !1,
                      },
                      "copy",
                    )
                  : jsxs(Fragment, {
                      children: [
                        jsx(
                          Tekst,
                          {
                            className: `lg:hidden p-2 uppercase ${overgangKleur} ${E ? "text-l1" : ""}`,
                            text: `NL ${ah}`,
                            startDelayMs: 300,
                            letterDelayMs: 40,
                            scrambleColors: !1,
                          },
                          "time-mobile",
                        ),
                        jsx(
                          Tekst,
                          {
                            className: "hidden lg:inline p-2 uppercase",
                            text: `Amsterdam NL ${ah}`,
                            startDelayMs: 300,
                            letterDelayMs: 40,
                            scrambleColors: !1,
                          },
                          "time-desktop",
                        ),
                      ],
                    }),
                jsx(Tekst, {
                  className: `${X} hidden lg:inline lg:bottom-7 lg:left-1/2 lg:fixed p-2 lg:-translate-x-1/2 cursor-pointer pointer-events-auto`,
                  onClick: () => scroll.scrollToTop("smooth"),
                  onPointerEnter: L,
                  onPointerLeave: M,
                  onPointerDown: N,
                  text: `${af} X ${ag} Y`,
                  startDelayMs: 300,
                  letterDelayMs: 40,
                  scrambleColors: !1,
                }),
                !H &&
                  jsx(Wereldbol, {
                    className: "hidden lg:block p-2 shrink-0",
                  }),
                E &&
                  jsxs(Fragment, {
                    children: [
                      jsx(Themaknop, {
                        className: aa,
                        light: "THEME[L]",
                        dark: "THEME[D]",
                        system: "THEME[A]",
                        startDelayMs: 300,
                        scrambleColors: !1,
                      }),
                      jsx(Geluidknop, {
                        className: aa,
                        startDelayMs: 300,
                        scrambleColors: !1,
                      }),
                    ],
                  }),
              ],
            }),
            !H &&
              jsx(Schuifbalk, {
                hidden: E,
              }),
          ],
        }),
        "/" === a && jsx(Raster, {}),
        jsx(AnimatePresence, {
          children:
            J > 0 &&
            jsx(
              motion.div,
              {
                className:
                  "hidden top-24 right-0 left-0 z-50 fixed lg:flex flex-row-reverse px-4 lg:px-14 w-full pointer-events-none",
                initial: {
                  opacity: 0,
                },
                animate: {
                  opacity: 1,
                },
                exit: {
                  opacity: 0,
                },
                transition: {
                  duration: 0.4,
                  ease: [0.25, 1, 0.5, 1],
                },
                children: jsxs("div", {
                  className:
                    "*:z-1 *:relative flex flex-col bg-be p-2 font-mono-2 text-l1 xl:basis-1/3 basis-1/2",
                  children: [
                    jsx(Tekst, {
                      text: "Press [L] for light mode, [D] for dark mode, [A] for auto mode, or click THEME. Press [S] to pause or resume background music, or click SOUND; your choice is saved in this browser. [T] scroll to top, [B] scroll to bottom.",
                      startDelayMs: 0,
                      letterDelayMs: 10,
                    }),
                    jsx("br", {}),
                    jsxs("span", {
                      className: "flex flex-row justify-between",
                      children: [
                        jsx(Tekst, {
                          text: V,
                          startDelayMs: 200,
                          letterDelayMs: 10,
                        }),
                        jsx(Tekst, {
                          text: `${S} \xd7 ${T}`,
                          startDelayMs: 200,
                          letterDelayMs: 10,
                        }),
                      ],
                    }),
                  ],
                }),
              },
              "nav-hint-panel",
            ),
        }),
        E &&
          jsxs("div", {
            className:
              "lg:hidden z-40 fixed inset-0 flex flex-col justify-center items-start px-6 lg:px-16 py-6 lg:py-8 font-mono-2 text-[10svw] text-l1",
            children: [
              jsx(PaginaLink, {
                dotted: !0,
                dottedTone: $ ? "white" : "default",
                useActiveClass: !0,
                href: "/",
                activeClass: "",
                className: "uppercase",
                onClick: () => F(!1),
                children: jsx(Tekst, {
                  text: "Home",
                  startDelayMs: 300,
                }),
              }),
              jsx("button", {
                type: "button",
                className: `${_} uppercase text-left cursor-pointer`,
                onClick: () => ac(`#${werkId}`),
                children: jsx(Tekst, {
                  text: "Work",
                  startDelayMs: 400,
                }),
              }),
              jsx("button", {
                type: "button",
                className: `${_} uppercase text-left cursor-pointer`,
                onClick: () => ac(`#${contactId}`),
                children: jsx(Tekst, {
                  text: "Contact",
                  startDelayMs: 500,
                }),
              }),
            ],
          }),
      ],
    });
  };
  return { PENDING_SCROLL_ANCHOR_SESSION_KEY, Navigatie };
})();
