import {
  useSyncExternalStore,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { jsxs, jsx } from "react/jsx-runtime";
import { useLenis, ReactLenis } from "lenis/react";
import { addEffect } from "@react-three/fiber";
import { usePathname } from "./route.jsx";

export const {
  useScherm,
  volgFormaat,
  useMobiel,
  leesFormaat,
  volgScroll,
  leesScroll,
  koppelLenis,
  scroll,
} = (() => {
  let c = {
      width: 1,
      height: 1,
      visualViewportHeight: 1,
      dpr: 1,
      orientation: "portrait",
    },
    d = c,
    e = !1,
    f = null,
    g = new Set(),
    h = () => {
      let a,
        b,
        c,
        e =
          ((a = Math.max(1, window.innerWidth || 1)),
          (b = Math.max(1, window.innerHeight || 1)),
          (c = Math.max(1, window.visualViewport?.height ?? b)),
          {
            width: a,
            height: b,
            visualViewportHeight: c,
            dpr: Math.max(1, window.devicePixelRatio || 1),
            orientation: a >= b ? "landscape" : "portrait",
          });
      if (
        e.width !== d.width ||
        e.height !== d.height ||
        e.visualViewportHeight !== d.visualViewportHeight ||
        e.dpr !== d.dpr ||
        e.orientation !== d.orientation
      )
        for (let a of ((d = e), g)) a();
    },
    i = (a) => (
      g.add(a),
      (() => {
        if (e) return;
        e = !0;
        let a = () => h();
        (window.addEventListener("resize", a, {
          passive: !0,
        }),
          window.addEventListener("orientationchange", a, {
            passive: !0,
          }));
        let b = window.visualViewport;
        (b?.addEventListener("resize", a, {
          passive: !0,
        }),
          h(),
          (f = () => {
            (window.removeEventListener("resize", a),
              window.removeEventListener("orientationchange", a),
              b?.removeEventListener("resize", a),
              (f = null),
              (e = !1));
          }));
      })(),
      () => {
        (g.delete(a), g.size > 0 || f?.());
      }
    ),
    j = () => d,
    k = () => c,
    l = () => useSyncExternalStore(i, j, k);
  let m = new Set(),
    n = null,
    o = null,
    p = null,
    q = {
      scrollTop: 0,
      limit: 1,
      progress: 0,
      velocity: 0,
      direction: 0,
      viewportHeight: 1,
    },
    r = () => {
      let a = j();
      return a.height > 1 ? a.height : Math.max(1, window.innerHeight || 1);
    },
    s = () => {
      for (let a of m) a();
    },
    t = (a, b) => ("number" == typeof a && Number.isFinite(a) ? a : b),
    u = (a, b = !1) => {
      let c = b ? q.scrollTop : t(a?.scroll, n?.scroll ?? q.scrollTop),
        d = Math.max(1, b ? q.limit : t(a?.limit, n?.limit ?? q.limit)),
        e = Math.min(1, Math.max(0, b ? q.progress : t(a?.progress, c / d))),
        f = b ? q.velocity : t(a?.velocity, n?.velocity ?? 0),
        g = b ? q.direction : t(a?.direction, n?.direction ?? 0),
        h = r();
      (q.scrollTop !== c ||
        q.limit !== d ||
        q.progress !== e ||
        q.velocity !== f ||
        q.direction !== g ||
        q.viewportHeight !== h) &&
        ((q = {
          scrollTop: c,
          limit: d,
          progress: e,
          velocity: f,
          direction: g,
          viewportHeight: h,
        }),
        s());
    },
    v = () => q;
  let w = null,
    x = null,
    y = new Set(),
    z = (a) => {
      if (!(a instanceof HTMLElement)) return !1;
      let b = a.tagName;
      return (
        "INPUT" === b ||
        "TEXTAREA" === b ||
        "SELECT" === b ||
        a.isContentEditable
      );
    },
    A = {
      setContainerEl: (a) => {
        for (let b of ((w = a), y)) b(w);
      },
      setLenisInstance: (a) => {
        x = a;
      },
      lenisScrollTo: (a, b) => {
        if (x)
          return void x.scrollTo(a, {
            force: !0,
            ...b,
          });
        if ("number" != typeof a) return;
        let c = b?.immediate ? "auto" : "smooth",
          d = w;
        d
          ? d.scrollTo({
              top: a,
              left: 0,
              behavior: c,
            })
          : window.scrollTo({
              top: a,
              left: 0,
              behavior: c,
            });
      },
      getContainerEl: () => w,
      subscribeContainerEl: (a) => (
        y.add(a),
        () => {
          y.delete(a);
        }
      ),
      useContainerEl: () => {
        let [a, c] = useState(() => A.getContainerEl());
        return (
          useEffect(() => {
            let a = A.subscribeContainerEl((a) => c(a));
            return () => a();
          }, []),
          a
        );
      },
      useScrollEdgeShortcuts: ({
        topKey: a = "t",
        bottomKey: c = "b",
        behavior: d = "smooth",
      } = {}) => {
        let e = useRef(null);
        useEffect(() => {
          let b = a.toLowerCase(),
            f = c.toLowerCase(),
            g = (a) => {
              if (
                a.defaultPrevented ||
                a.metaKey ||
                a.ctrlKey ||
                a.altKey ||
                z(a.target)
              )
                return;
              let c = a.key.toLowerCase();
              (c !== b && c !== f) ||
                (e.current !== c &&
                  ((e.current = c),
                  A.scrollToEdge(c === b ? "top" : "bottom", d)));
            },
            h = (a) => {
              if (
                a.defaultPrevented ||
                a.metaKey ||
                a.ctrlKey ||
                a.altKey ||
                z(a.target)
              )
                return;
              let b = a.key.toLowerCase();
              e.current === b && (e.current = null);
            };
          return (
            window.addEventListener("keydown", g),
            window.addEventListener("keyup", h),
            () => {
              (window.removeEventListener("keydown", g),
                window.removeEventListener("keyup", h));
            }
          );
        }, [d, c, a]);
      },
      getScrollTopPx: () => {
        if (null != x) return v().scrollTop;
        let a = w;
        return a
          ? a.scrollTop
          : (window.scrollY ?? document.documentElement.scrollTop ?? 0);
      },
      getScrollLeftPx: () => {
        let a = w;
        return a
          ? a.scrollLeft
          : (window.scrollX ?? document.documentElement.scrollLeft ?? 0);
      },
      getViewportHeightPx: () => {
        let a = w;
        return a
          ? Math.max(1, a.clientHeight || 1)
          : Math.max(1, window.innerHeight || 1);
      },
      scrollToEdge: (a, b = "smooth") => {
        let c = w,
          d = ((a, b) => {
            if ("top" === b) return 0;
            if (a) return Math.max(0, a.scrollHeight - a.clientHeight);
            let c = document.documentElement,
              d = document.body;
            return Math.max(
              0,
              Math.max(
                c?.scrollHeight ?? 0,
                d?.scrollHeight ?? 0,
                c?.offsetHeight ?? 0,
                d?.offsetHeight ?? 0,
              ) - window.innerHeight,
            );
          })(c, a);
        x
          ? x.scrollTo(d, {
              force: !0,
              immediate: "auto" === b,
            })
          : c
            ? c.scrollTo({
                top: d,
                left: 0,
                behavior: b,
              })
            : window.scrollTo({
                top: d,
                left: 0,
                behavior: b,
              });
      },
      scrollToTop: (a = "smooth") => {
        A.scrollToEdge("top", a);
      },
      scrollToBottom: (a = "smooth") => {
        A.scrollToEdge("bottom", a);
      },
    };

  const useScherm = l;
  const volgFormaat = i;
  const useMobiel = () => l().width < 1024;
  const leesFormaat = j;
  const volgScroll = (a) => (
    m.add(a),
    () => {
      m.delete(a);
    }
  );
  const leesScroll = v;
  const koppelLenis = (a) => {
    if (n === a) return;
    if ((o?.(), (o = null), p?.(), (p = null), (n = a), !a)) {
      ((q = {
        ...q,
        velocity: 0,
        direction: 0,
        viewportHeight: r(),
      }),
        s());
      return;
    }
    p = i(() => {
      u(void 0, !0);
    });
    let b = (a) => {
      u(a);
    };
    (a.on("scroll", b),
      (o = () => {
        a.off("scroll", b);
      }),
      u());
  };
  const scroll = A;
  return {
    useScherm,
    volgFormaat,
    useMobiel,
    leesFormaat,
    volgScroll,
    leesScroll,
    koppelLenis,
    scroll,
  };
})();

export const { Scrollvlak } = (() => {
  function i() {
    let a = useLenis();
    return (
      useEffect(
        () => (
          koppelLenis(a ?? null),
          scroll.setLenisInstance(a ?? null),
          () => {
            (koppelLenis(null), scroll.setLenisInstance(null));
          }
        ),
        [a],
      ),
      useEffect(() => {
        if (a)
          return addEffect((b) => {
            a.raf(b);
          });
      }, [a]),
      null
    );
  }
  function j({ children: a }) {
    let e = useRef(null);
    return (
      useEffect(
        () => (
          scroll.setContainerEl(e.current?.wrapper ?? null),
          () => scroll.setContainerEl(null)
        ),
        [],
      ),
      jsxs(ReactLenis, {
        ref: e,
        options: {
          lerp: 0.1,
          smoothWheel: !0,
          syncTouch: !0,
          anchors: !0,
          autoRaf: !1,
        },
        className:
          "w-full h-full overflow-y-auto overscroll-contain no-scrollbar",
        children: [jsx(i, {}), a],
      })
    );
  }
  function k({ children: a }) {
    let d = useRef(null);
    return (
      useEffect(
        () => (
          scroll.setContainerEl(d.current),
          () => scroll.setContainerEl(null)
        ),
        [],
      ),
      jsx("div", {
        ref: d,
        className:
          "w-full h-full overflow-y-auto overscroll-contain no-scrollbar",
        children: a,
      })
    );
  }

  const Scrollvlak = function ({ children: a }) {
    let d = usePathname(),
      e = "/" === d,
      h = scroll.useContainerEl();
    return (
      useEffect(() => {
        "scrollRestoration" in history &&
          (history.scrollRestoration = "manual");
        let a = () => {
          if (!window.location.hash) {
            if (h) {
              (h.scrollTo({
                top: 0,
                left: 0,
                behavior: "auto",
              }),
                requestAnimationFrame(() =>
                  h.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: "auto",
                  }),
                ));
              return;
            }
            (window.scrollTo(0, 0),
              requestAnimationFrame(() => window.scrollTo(0, 0)));
          }
        };
        a();
        let b = (b) => {
          b.persisted && a();
        };
        return (
          window.addEventListener("pageshow", b),
          () => window.removeEventListener("pageshow", b)
        );
      }, [h]),
      useEffect(() => {
        if (!h || !window.location.hash) return;
        let a = window.location.hash.slice(1),
          b = a;
        try {
          b = decodeURIComponent(a);
        } catch {}
        let c = () => {
          let a = document.getElementById(b);
          if (!a) return;
          let c =
            a.getBoundingClientRect().top -
            h.getBoundingClientRect().top +
            h.scrollTop -
            96;
          scroll.lenisScrollTo(Math.max(0, c), {
            immediate: !0,
          });
        };
        requestAnimationFrame(() => requestAnimationFrame(c));
      }, [d, h]),
      jsx("div", {
        className: "fixed inset-0 w-full h-full",
        children: e
          ? jsx(j, {
              children: a,
            })
          : jsx(k, {
              children: a,
            }),
      })
    );
  };
  return { Scrollvlak };
})();

export const { useBijEinde, volgPositie, usePositie } = (() => {
  let e = () => 0,
    f = () => leesScroll().scrollTop,
    g = (a) => {
      let { scrollTop: b, limit: d, viewportHeight: e } = leesScroll();
      return Math.max(0, d - b) <= e * Math.min(1, Math.max(0, a));
    };

  const useBijEinde = (a = 0.5) =>
    useSyncExternalStore(
      useCallback(
        (b) => {
          let d = g(a);
          return volgScroll(() => {
            let c = g(a);
            c !== d && ((d = c), b());
          });
        },
        [a],
      ),
      () => g(a),
      () => !1,
    );
  const volgPositie = (a) => {
    let b = volgScroll(a),
      e = null,
      f = (b) => {
        e?.();
        let c = b ?? window;
        (c.addEventListener("scroll", a, {
          passive: !0,
        }),
          (e = () => {
            c.removeEventListener("scroll", a);
          }));
      };
    f(scroll.getContainerEl());
    let g = scroll.subscribeContainerEl((b) => {
      (f(b), a());
    });
    return () => {
      (b(), g(), e?.(), (e = null));
    };
  };
  const usePositie = () => useSyncExternalStore(volgScroll, f, e);
  return { useBijEinde, volgPositie, usePositie };
})();

export const { useFormaat } = (() => {
  const useFormaat = () => {
    let { width: a, height: c } = useScherm();
    return {
      width: a,
      height: c,
    };
  };
  return { useFormaat };
})();
