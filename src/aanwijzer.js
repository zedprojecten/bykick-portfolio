import { jsx } from "react/jsx-runtime";
import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useEffect,
  useSyncExternalStore,
  useCallback,
} from "react";
import { Vector2 } from "three";
import { useMobiel } from "./scroll.js";

export const { PointerProvider, usePointer, usePointerPosition } = (() => {
  let e = {
      x: 0.5,
      y: 0.5,
      inside: !1,
    },
    f = createContext(null),
    g = () => {
      let a = useContext(f);
      if (!a) throw Error("usePointer must be used within PointerProvider");
      return a;
    };

  const PointerProvider = function ({ children: a }) {
    let g = useMemo(() => new Vector2(0.5, 0.5), []),
      h = useRef(!1),
      i = useRef(e),
      j = useRef(new Set()),
      k = useRef(null),
      l = useMemo(
        () => ({
          uv: g,
          insideRef: h,
          subscribe: (a) => (
            j.current.add(a),
            () => {
              j.current.delete(a);
            }
          ),
          getSnapshot: () => i.current,
          getServerSnapshot: () => e,
        }),
        [g],
      );
    return (
      useEffect(() => {
        let a = () => {
            for (let a of ((k.current = null), j.current)) a();
          },
          b = (b) => {
            let c = i.current;
            (c.x !== b.x || c.y !== b.y || c.inside !== b.inside) &&
              ((i.current = b),
              (h.current = b.inside),
              g.set(b.x, b.y),
              null === k.current &&
                (k.current = window.requestAnimationFrame(a)));
          },
          c = (a) => {
            let c = Math.max(1, window.innerWidth),
              d = Math.max(1, window.innerHeight);
            b({
              x: a.clientX / c,
              y: 1 - a.clientY / d,
              inside: !0,
            });
          },
          d = () => {
            b({
              x: 0.5,
              y: 0.5,
              inside: !1,
            });
          },
          e = {
            capture: !0,
            passive: !0,
          };
        return (
          window.addEventListener("pointermove", c, e),
          window.addEventListener("pointerdown", c, e),
          window.addEventListener("pointerover", c, e),
          window.addEventListener("blur", d, e),
          document.addEventListener("mouseleave", d, e),
          document.addEventListener("visibilitychange", d, e),
          () => {
            (window.removeEventListener("pointermove", c, !0),
              window.removeEventListener("pointerdown", c, !0),
              window.removeEventListener("pointerover", c, !0),
              window.removeEventListener("blur", d, !0),
              document.removeEventListener("mouseleave", d, !0),
              document.removeEventListener("visibilitychange", d, !0),
              null !== k.current && window.cancelAnimationFrame(k.current));
          }
        );
      }, [h, g]),
      jsx(f.Provider, {
        value: l,
        children: a,
      })
    );
  };
  const usePointer = g;
  const usePointerPosition = () => {
    let a = g();
    return useSyncExternalStore(
      a.subscribe,
      a.getSnapshot,
      a.getServerSnapshot,
    );
  };
  return { PointerProvider, usePointer, usePointerPosition };
})();

export const { useSmal, leesSchaal, schaal, overgangKleur, useSchaal } =
  (() => {
    function d(a, b, c) {
      return "gte" === a ? b >= c : b <= c;
    }
    let e = 0,
      f = new Set();
    function g() {
      for (let a of f) a();
    }
    let h = {
      getSnapshot: () => e,
      subscribe: (a) => (
        f.add(a),
        () => {
          f.delete(a);
        }
      ),
      setDampedScaleT(a) {
        let b = Math.min(1, Math.max(0, a));
        0.001 >= Math.abs(b - e) || ((e = b), g());
      },
      reset() {
        0 !== e && ((e = 0), g());
      },
    };

    const useSmal = () => useMobiel();
    const leesSchaal = function (a = 0.5) {
      return h.getSnapshot() >= a;
    };
    const schaal = h;
    const overgangKleur =
      "transition-colors duration-300 ease-out motion-reduce:transition-none";
    const useSchaal = function (a = 0.5, b) {
      return (function (a, b, e) {
        let f = e?.mode ?? "gte",
          g = e?.getServerSnapshot ?? (() => d(f, 0, b)),
          { subscribe: h, getSnapshot: i } = a;
        return useSyncExternalStore(
          useCallback(
            (a) => {
              let c = d(f, i(), b);
              return h(() => {
                let e = d(f, i(), b);
                e !== c && ((c = e), a());
              });
            },
            [h, i, b, f],
          ),
          () => d(f, i(), b),
          g,
        );
      })(h, a, b);
    };
    return { useSmal, leesSchaal, schaal, overgangKleur, useSchaal };
  })();
