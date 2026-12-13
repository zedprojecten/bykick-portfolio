import { jsx } from "react/jsx-runtime";
import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useThemeMode } from "./thema.js";
import { useRouteTransitionController } from "./overgang.js";

export const { useInBeeld, Tekst } = (() => {
  function d(a) {
    let {
        once: b = !0,
        threshold: d = 0.1,
        root: e = null,
        rootMargin: f,
      } = a ?? {},
      [g, h] = useState(null),
      [i, j] = useState(!1),
      k = useCallback((a) => {
        h(a);
      }, []);
    return (
      useEffect(() => {
        if (!g || (b && i)) return;
        let a = new IntersectionObserver(
          (c) => {
            let [d] = c;
            d && (d.isIntersecting ? (j(!0), b && a.disconnect()) : b || j(!1));
          },
          {
            threshold: d,
            root: e,
            rootMargin: f,
          },
        );
        return (
          a.observe(g),
          () => {
            a.disconnect();
          }
        );
      }, [g, b, i, d, e, f]),
      {
        ref: k,
        hasEnteredViewport: i,
      }
    );
  }
  let g = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*+-=?/<>[]{}",
    h = {
      light: ["#c0fe04", "#607F02"],
      dark: ["#c0fe04", "#DFFF81"],
    },
    i = new Set(),
    j = null,
    k = () => {
      let a = Math.floor(Math.random() * g.length);
      return g[a];
    },
    l = (a) =>
      a.map((a, c) => {
        if ("text" === a.kind) {
          let d, e;
          return jsx(
            "span",
            {
              children:
                ((d = a.value),
                (e = `text-${c}`),
                d
                  .split("\n")
                  .flatMap((a, c, d) =>
                    c < d.length - 1 ? [a, jsx("br", {}, `${e}-br-${c}`)] : [a],
                  )),
            },
            `text-${c}`,
          );
        }
        return jsx(
          "span",
          {
            children: a.settled,
          },
          `slot-${c}`,
        );
      });

  const useInBeeld = d;
  const Tekst = function ({
    text: a,
    parts: g,
    className: m,
    style: n,
    onClick: o,
    onMouseEnter: p,
    onMouseLeave: q,
    onPointerEnter: r,
    onPointerLeave: s,
    onPointerDown: t,
    onFocus: u,
    onBlur: v,
    colors: w = h,
    startDelayMs: x = 0,
    letterDelayMs: y = 80,
    reverse: z = !1,
    scrambleColors: A = !0,
  }) {
    let [B, C] = useState(0),
      [D, E] = useState(!1),
      { resolvedTheme: F } = useThemeMode(),
      { allowScrambleLines: G } = useRouteTransitionController(),
      { ref: H, hasEnteredViewport: I } = d({
        threshold: 0.1,
      }),
      J = useRef(0),
      K = useRef(!1),
      L = useMemo(
        () =>
          (g ?? [a ?? ""]).map((a) => {
            if ("string" == typeof a)
              return {
                kind: "text",
                value: a,
              };
            let b = a.scramble ?? (a.length > 0 ? " ".repeat(a.length) : "");
            return {
              kind: "slot",
              length: a.length,
              scramble: b.slice(0, a.length).padEnd(a.length, " "),
              settled: a.settled,
              className: a.className,
            };
          }),
        [g, a],
      ),
      M = useMemo(
        () =>
          L.reduce(
            (a, b) => a + ("text" === b.kind ? b.value.length : b.length),
            0,
          ),
        [L],
      ),
      N = 2 * y,
      O = 2 * N,
      P = useMemo(() => x + (M > 0 ? (M - 1) * y : 0) + O, [M, x, y, O]);
    useEffect(() => {
      var a;
      if (D || !I || !G || K.current) return;
      ((K.current = !0), (J.current = performance.now()), C(J.current));
      let b =
        ((a = (a) => {
          (C(a), a - J.current >= P && (E(!0), b?.(), (b = null)));
        }),
        i.add(a),
        null === j &&
          (j = window.setInterval(() => {
            let a = performance.now();
            for (let b of i) b(a);
          }, 40)),
        () => {
          (i.delete(a),
            i.size > 0 || null === j || (window.clearInterval(j), (j = null)));
        });
      return () => {
        (b?.(), (b = null));
      };
    }, [I, G, P, D]);
    let Q = Math.max(0, B - (J.current + x)),
      R = G && I && B >= J.current + x,
      S = useMemo(
        () =>
          Array.isArray(w)
            ? w
            : "dark" === F
              ? (w.dark ?? w.light ?? [])
              : (w.light ?? w.dark ?? []),
        [w, F],
      ),
      T = {
        onClick: o,
        onMouseEnter: p,
        onMouseLeave: q,
        onPointerEnter: r,
        onPointerLeave: s,
        onPointerDown: t,
        onFocus: u,
        onBlur: v,
      };
    if (D)
      return jsx("span", {
        ref: H,
        className: m,
        style: n,
        ...T,
        children: l(L),
      });
    if (!R)
      return jsx("span", {
        ref: H,
        className: m,
        style: {
          ...n,
          opacity: 0,
        },
        ...T,
        children: l(L),
      });
    let U = 0;
    return jsx("span", {
      ref: H,
      className: m,
      style: n,
      ...T,
      children: L.map((a, c) => {
        if ("text" === a.kind) {
          let d = a.value.split("");
          return jsx(
            "span",
            {
              children: d.map((a, d) => {
                if ("\n" === a)
                  return ((U += 1), jsx("br", {}, `newline-${c}-${d}`));
                let e = z ? M - 1 - U : U;
                if (((U += 1), " " === a))
                  return jsx(
                    "span",
                    {
                      children: " ",
                    },
                    `space-${c}-${d}`,
                  );
                let f = e * y,
                  g = f + O;
                if (Q < f)
                  return jsx(
                    "span",
                    {
                      style: {
                        opacity: 0,
                      },
                      children: a,
                    },
                    `char-${c}-${d}`,
                  );
                if (Q < g) {
                  let a = Math.min(1, Math.floor((Q - f) / N)),
                    e = A ? S[a] : void 0;
                  return jsx(
                    "span",
                    {
                      style: e
                        ? {
                            color: e,
                          }
                        : void 0,
                      children: k(),
                    },
                    `char-${c}-${d}`,
                  );
                }
                return jsx(
                  "span",
                  {
                    children: a,
                  },
                  `char-${c}-${d}`,
                );
              }),
            },
            `text-${c}`,
          );
        }
        let d = a.scramble.split("");
        return jsx(
          "span",
          {
            className: a.className,
            children: d.map((a, d) => {
              let e = z ? M - 1 - U : U;
              U += 1;
              let f = e * y,
                g = f + O;
              if (Q < f)
                return jsx(
                  "span",
                  {
                    style: {
                      opacity: 0,
                    },
                    children: a,
                  },
                  `slot-char-${c}-${d}`,
                );
              if (Q < g) {
                let a = Math.min(1, Math.floor((Q - f) / N)),
                  e = A ? S[a] : void 0;
                return jsx(
                  "span",
                  {
                    style: e
                      ? {
                          color: e,
                        }
                      : void 0,
                    children: k(),
                  },
                  `slot-char-${c}-${d}`,
                );
              }
              return jsx(
                "span",
                {
                  children: a,
                },
                `slot-char-${c}-${d}`,
              );
            }),
          },
          `slot-${c}`,
        );
      }),
    });
  };
  return { useInBeeld, Tekst };
})();
