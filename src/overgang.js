import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import {
  createContext,
  useState,
  useCallback,
  useMemo,
  useContext,
  useRef,
  useEffect,
  useLayoutEffect,
  useReducer,
} from "react";
import { useRouter, usePathname } from "./route.jsx";
import { useShellMedia, useThemeMode } from "./thema.js";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Color, MathUtils, Uniform, UnsignedByteType } from "three";
import { vloeiend } from "./vorm.js";
import { EffectComposer } from "@react-three/postprocessing";
import { Effect, BlendFunction } from "postprocessing";

export const {
  FullscreenTransitionProvider,
  useFullscreenTransitionController,
  useRouteTransitionController,
} = (() => {
  let d = createContext(null);

  const FullscreenTransitionProvider = function ({ children: a }) {
    let [e, f] = useState(!1),
      [g, h] = useState(null),
      [i, j] = useState(!1),
      [k, l] = useState(0),
      [m, n] = useState(!1),
      o = g?.href ?? null,
      p = g?.replace ?? !1,
      q = useCallback((a, b) => {
        (j(!1),
          l(0),
          h(
            (c) =>
              c ?? {
                href: a,
                replace: b?.replace,
              },
          ));
      }, []),
      r = useCallback(() => {
        h(null);
      }, []),
      s = useMemo(
        () => ({
          menuOpen: e,
          setMenuOpen: f,
          targetHref: o,
          navigationReplace: p,
          startNavigation: q,
          clearNavigation: r,
          readyToLoadHeavy: i,
          setReadyToLoadHeavy: j,
          heavyLoadProgress: k,
          setHeavyLoadProgress: l,
          allowScrambleLines: m,
          setAllowScrambleLines: n,
        }),
        [e, o, p, q, r, i, k, m],
      );
    return jsx(d.Provider, {
      value: s,
      children: a,
    });
  };
  const useFullscreenTransitionController = function () {
    let a = useContext(d);
    if (!a)
      throw Error(
        "useFullscreenTransitionController must be used within FullscreenTransitionProvider",
      );
    return a;
  };
  const useRouteTransitionController = function () {
    let a = useContext(d);
    if (!a)
      throw Error(
        "useRouteTransitionController must be used within FullscreenTransitionProvider",
      );
    return {
      targetHref: a.targetHref,
      navigationReplace: a.navigationReplace,
      startNavigation: a.startNavigation,
      clearNavigation: a.clearNavigation,
      readyToLoadHeavy: a.readyToLoadHeavy,
      setReadyToLoadHeavy: a.setReadyToLoadHeavy,
      heavyLoadProgress: a.heavyLoadProgress,
      setHeavyLoadProgress: a.setHeavyLoadProgress,
      allowScrambleLines: a.allowScrambleLines,
      setAllowScrambleLines: a.setAllowScrambleLines,
    };
  };
  return {
    FullscreenTransitionProvider,
    useFullscreenTransitionController,
    useRouteTransitionController,
  };
})();

export const { Overgang } = (() => {
  function h({ children: a, ...d }) {
    let e = useRef(null);
    return jsx(Canvas, {
      dpr: [1, 2],
      frameloop: "demand",
      gl: {
        alpha: !0,
        antialias: !1,
        premultipliedAlpha: !0,
        depth: !1,
        stencil: !1,
        powerPreference: "high-performance",
        preserveDrawingBuffer: !1,
      },
      className: "z-30 fixed inset-0 pointer-events-none",
      ...d,
      children: a({
        maskMaterialRef: e,
      }),
    });
  }
  let n = ["#191b1b", "#efede7"];
  function o({
    open: a,
    duration: d,
    initialProgress: e,
    resetKey: f,
    onComplete: g,
    materialRef: h,
  }) {
    let { resolvedTheme: p } = useThemeMode(),
      { size: q } = useThree(),
      r = useThree((a) => a.invalidate),
      s = useRef(null),
      t = h ?? s,
      [u, v] = n,
      w = "dark" === p ? u : v,
      x = useMemo(
        () => ({
          uColor: {
            value: new Color(),
          },
          uFeather: {
            value: 0.8,
          },
          uAspect: {
            value: 1,
          },
          uHoleRadius: {
            value: 2,
          },
          uProgress: {
            value: 0,
          },
        }),
        [],
      ),
      y = useMemo(() => {
        let a = q.width / Math.max(1, q.height),
          b = Math.max(a, 1 / a);
        return Math.sqrt(b * b + 1);
      }, [q.width, q.height]);
    (useEffect(() => {
      r();
    }, [w, r]),
      useEffect(() => {
        if (t.current) {
          let a = q.width / Math.max(1, q.height);
          t.current.uniforms.uAspect.value = a;
        }
      }, [q.width, q.height, t]));
    let z = useRef(0),
      A = useRef(null),
      B = useRef(0),
      C = useRef(0),
      D = useRef(!1),
      E = useRef(!1);
    return (
      useLayoutEffect(() => {
        if (E.current || ((E.current = !0), "number" != typeof e)) return;
        let a = MathUtils.clamp(e, 0, 1);
        ((z.current = a), (B.current = a));
        let b = MathUtils.lerp(y, 0, a);
        t.current &&
          ((t.current.uniforms.uHoleRadius.value = b),
          (t.current.uniforms.uProgress.value = a));
      }, [e, y, t]),
      useLayoutEffect(() => {
        ((B.current = z.current),
          (C.current = +!!a),
          (A.current = null),
          (D.current = !1),
          r());
      }, [a, f, r]),
      useFrame((b) => {
        let c = b.clock.getElapsedTime();
        null === A.current && (A.current = c);
        let e = c - A.current,
          f = MathUtils.clamp(e / Math.max(1e-6, d), 0, 1),
          h = vloeiend(f);
        z.current = MathUtils.lerp(B.current, C.current, h);
        let i = MathUtils.lerp(y, 0, z.current);
        (t.current &&
          ((t.current.uniforms.uHoleRadius.value = i),
          (t.current.uniforms.uProgress.value = z.current),
          t.current.uniforms.uColor.value.set(w)),
          !D.current && f >= 1 - 1e-6 && ((D.current = !0), g?.(a)),
          !D.current && f < 1 - 1e-6 && b.invalidate());
      }),
      jsxs("mesh", {
        renderOrder: 2e3,
        frustumCulled: !1,
        children: [
          jsx("planeGeometry", {
            args: [2, 2],
          }),
          jsx("shaderMaterial", {
            ref: t,
            transparent: !0,
            premultipliedAlpha: !0,
            depthTest: !1,
            depthWrite: !1,
            toneMapped: !1,
            uniforms: x,
            vertexShader:
              "varying vec2 vUv;\n\nvoid main() {\n  vUv = position.xy * 0.5 + 0.5;\n  gl_Position = vec4(position.xy, 0.0, 1.0);\n}\n",
            fragmentShader:
              "precision highp float;\n\nuniform vec3 uColor;\nuniform float uFeather;\nuniform float uAspect;\nuniform float uHoleRadius;\nuniform float uProgress;\n\nvarying vec2 vUv;\n\nvoid main() {\n  vec2 p = vUv * 2.0 - 1.0;\n  if (uAspect > 1.0) {\n    p.x *= uAspect;\n  } else {\n    p.y /= max(uAspect, 0.0001);\n  }\n\n  float d = length(p);\n\n  float edge = max(uFeather, uHoleRadius * 0.12);\n\n  // 洞内为 0，洞外为 1。\n  float alphaHole = smoothstep(uHoleRadius, uHoleRadius + edge, d);\n\n  // 只在动画结束前一小段把“针孔”补满，让洞像是彻底消失。\n  float fillMix = smoothstep(0.92, 1.0, uProgress);\n  float alpha = mix(alphaHole, 1.0, fillMix);\n  // 预乘 alpha，避免透明像素携带 rgb 导致后期采样出现黑边/暗圈。\n  gl_FragColor = vec4(uColor * alpha, alpha);\n  #include <colorspace_fragment>\n}\n",
          }),
        ],
      })
    );
  }
  class r extends Effect {
    pixelSize;
    feather;
    aspect;
    holeRadius;
    progress;
    overlayColor;
    _uPixelSize;
    _uFeather;
    _uAspect;
    _uHoleRadius;
    _uProgress;
    _uOverlayColor;
    _dirty = !0;
    constructor({
      pixelSize: a = 32,
      feather: b = 0.5,
      aspect: c = 1,
      holeRadius: d = 2,
      progress: e = 0,
      overlayColor: f = new Color(1, 1, 1),
    } = {}) {
      let g = new Map([
        ["pixelSize", new Uniform(a)],
        ["uFeather", new Uniform(b)],
        ["uAspect", new Uniform(c)],
        ["uHoleRadius", new Uniform(d)],
        ["uProgress", new Uniform(e)],
        ["uOverlayColor", new Uniform(f.clone())],
      ]);
      (super(
        "MaskedDotsEffect",
        "uniform float pixelSize;\n\nuniform float uFeather;\nuniform float uAspect;\nuniform float uHoleRadius;\nuniform float uProgress;\nuniform vec3 uOverlayColor;\n\nvoid dotsMainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {\n    vec2 normalizedPixelSize = pixelSize / resolution;\n    // 用传入的 inputColor.a 驱动圆点大小：越不透明圆点越大，越透明圆点越小。\n    float a = clamp(inputColor.a, 0.0, 1.0);\n\n    vec2 cellUV = fract(uv / normalizedPixelSize);\n\n    // 透明度 -> 圆点半径：a=1 时覆盖整个 cell，避免蒙版填充区漏出底图。\n    // sqrt(2)/2 是单位正方形中心到角的距离。\n    float radius = 0.8 * a;\n    vec2 circleCenter = vec2(0.5, 0.5);\n\n    float distanceFromCenter = distance(cellUV, circleCenter);\n    float aa = fwidth(distanceFromCenter) * 1.5;\n    float circleMask = smoothstep(radius, radius - aa, distanceFromCenter);\n\n    // 输出为 mask：rgb/alpha 都是 circleMask，供后期用来替换 opacity。\n    outputColor = vec4(vec3(circleMask), circleMask);\n}\n\nfloat radialMaskAlpha(vec2 uv) {\n  vec2 p = uv * 2.0 - 1.0;\n  if (uAspect > 1.0) {\n    p.x *= uAspect;\n  } else {\n    p.y /= max(uAspect, 0.0001);\n  }\n\n  float d = length(p);\n  float edge = max(uFeather, uHoleRadius * 0.12);\n\n  // 洞内为 0，洞外为 1。\n  float alphaHole = smoothstep(uHoleRadius, uHoleRadius + edge, d);\n\n  // 与 radial_mask.frag.glsl 保持一致：末段补满针孔。\n  float fillMix = smoothstep(0.92, 1.0, uProgress);\n  return mix(alphaHole, 1.0, fillMix);\n}\n\nvoid mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {\n  // 用蒙版 alpha 直接驱动点阵大小（0=最小，1=最大），不再只处理过渡带。\n  // 为了让点阵在一个 cell 内保持一致：用 cell 中心点的 alpha 驱动圆点大小。\n  vec2 normalizedPixelSize = pixelSize / resolution;\n  vec2 cellId = floor(uv / normalizedPixelSize);\n  vec2 uvCellCenter = (cellId + vec2(0.5)) * normalizedPixelSize;\n  float cellAlpha = clamp(radialMaskAlpha(uvCellCenter), 0.0, 1.0);\n\n  vec4 dotOut;\n  dotsMainImage(vec4(0.0, 0.0, 0.0, cellAlpha), uv, dotOut);\n  float dotMask = clamp(dotOut.a, 0.0, 1.0);\n\n  float finalAlpha = dotMask;\n\n  // 直接输出 overlay 颜色（预乘 alpha），避免颜色混合导致点边黑描边。\n  vec3 outRgb = uOverlayColor * finalAlpha;\n  outputColor = vec4(outRgb, finalAlpha);\n}\n",
        {
          uniforms: g,
          blendFunction: BlendFunction.SRC,
        },
      ),
        (this.pixelSize = a),
        (this.feather = b),
        (this.aspect = c),
        (this.holeRadius = d),
        (this.progress = e),
        (this.overlayColor = f.clone()),
        (this._uPixelSize = g.get("pixelSize")),
        (this._uFeather = g.get("uFeather")),
        (this._uAspect = g.get("uAspect")),
        (this._uHoleRadius = g.get("uHoleRadius")),
        (this._uProgress = g.get("uProgress")),
        (this._uOverlayColor = g.get("uOverlayColor")));
    }
    setParams(a) {
      let b = !1;
      ("number" == typeof a.pixelSize &&
        a.pixelSize !== this.pixelSize &&
        ((this.pixelSize = a.pixelSize), (b = !0)),
        "number" == typeof a.feather &&
          a.feather !== this.feather &&
          ((this.feather = a.feather), (b = !0)),
        "number" == typeof a.aspect &&
          a.aspect !== this.aspect &&
          ((this.aspect = a.aspect), (b = !0)),
        "number" == typeof a.holeRadius &&
          a.holeRadius !== this.holeRadius &&
          ((this.holeRadius = a.holeRadius), (b = !0)),
        "number" == typeof a.progress &&
          a.progress !== this.progress &&
          ((this.progress = a.progress), (b = !0)),
        a.overlayColor &&
          !this.overlayColor.equals(a.overlayColor) &&
          (this.overlayColor.copy(a.overlayColor), (b = !0)),
        b && (this._dirty = !0));
    }
    update() {
      this._dirty &&
        ((this._dirty = !1),
        (this._uPixelSize.value = this.pixelSize),
        (this._uFeather.value = this.feather),
        (this._uAspect.value = this.aspect),
        (this._uHoleRadius.value = this.holeRadius),
        (this._uProgress.value = this.progress),
        this._uOverlayColor.value.copy(this.overlayColor));
    }
  }
  function s({ maskMaterialRef: a, pixelSize: d }) {
    let e = useMemo(() => new r(), []),
      f = useThree((a) => a.viewport.dpr);
    return (
      useEffect(
        () => () => {
          e.dispose();
        },
        [e],
      ),
      useFrame(() => {
        let b = a.current;
        b &&
          e.setParams({
            pixelSize: d * f,
            feather: b.uniforms.uFeather.value,
            aspect: b.uniforms.uAspect.value,
            holeRadius: b.uniforms.uHoleRadius.value,
            progress: b.uniforms.uProgress.value,
            overlayColor: b.uniforms.uColor.value,
          });
      }, 1),
      jsx(EffectComposer, {
        multisampling: 0,
        autoClear: !0,
        renderPriority: 999,
        frameBufferType: UnsignedByteType,
        children: jsx("primitive", {
          object: e,
        }),
      })
    );
  }
  let t = {
      entryLoading: {
        enabled: !1,
      },
      routeLoading: {
        enabled: !1,
      },
    },
    u = {
      "/": {
        entryLoading: {
          enabled: !0,
        },
        routeLoading: {
          enabled: !0,
        },
      },
    };
  function v(a, b, c) {
    return Math.min(c, Math.max(b, a));
  }
  function w(a) {
    let b = u[a];
    return b
      ? {
          entryLoading: {
            enabled: b.entryLoading?.enabled ?? t.entryLoading.enabled,
          },
          routeLoading: {
            enabled: b.routeLoading?.enabled ?? t.routeLoading.enabled,
          },
        }
      : t;
  }
  function x({ progress: a, fading: c }) {
    let d = v(a, 0, 100);
    return jsx("div", {
      className: `left-1/2 top-1/2 z-40 fixed flex h-4 w-[140px] -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-none ${c ? "opacity-0" : "opacity-100"}`,
      style: {
        transition: "opacity 250ms cubic-bezier(0.25, 1, 0.5, 1)",
      },
      "aria-hidden": "true",
      children: jsx("div", {
        className: "relative h-1.5 w-full overflow-hidden rounded-full bg-l3",
        children: jsx("div", {
          className: "absolute inset-y-0 left-0 rounded-full bg-l1",
          style: {
            width: `${d}%`,
            transition: "width 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: "width",
          },
        }),
      }),
    });
  }
  function y(a, b) {
    switch (b.type) {
      case "transition":
        return {
          ...a,
          transition: b.transition,
        };
      case "canvas/set":
        return {
          ...a,
          shouldRenderCanvas: b.value,
        };
      case "canvas/ensure":
        return a.shouldRenderCanvas
          ? a
          : {
              ...a,
              shouldRenderCanvas: !0,
            };
      default:
        return a;
    }
  }

  const Overgang = function () {
    let a = useRouter(),
      g = usePathname(),
      {
        targetHref: i,
        navigationReplace: j,
        clearNavigation: k,
        readyToLoadHeavy: l,
        heavyLoadProgress: m,
        setAllowScrambleLines: n,
      } = useRouteTransitionController(),
      { menuOpen: p } = useFullscreenTransitionController(),
      { fontsReady: q } = useShellMedia(),
      r = useRef({
        routeFromPath: null,
        coverDone: !1,
      }),
      [{ transition: t, shouldRenderCanvas: u }, z] = useReducer(y, {
        transition: {
          mode: "entry",
          phase: "wait",
        },
        shouldRenderCanvas: !0,
      }),
      A = useMemo(() => w(g), [g]),
      B = useMemo(
        () =>
          (function (a) {
            if (!a) return null;
            if (a.startsWith("/")) {
              let [b] = a.split("?");
              return b || "/";
            }
            try {
              return new URL(a, window.location.origin).pathname || "/";
            } catch {
              return null;
            }
          })(i),
        [i],
      ),
      C = useMemo(() => (B ? w(B) : A), [B, A]),
      [D, E] = useState(!1),
      [F, G] = useState(!1),
      H = v(m, 0, 100),
      I = useMemo(
        () =>
          A.entryLoading.enabled ? v(50 * !!q + (H / 100) * 50, 0, 100) : H,
        [A.entryLoading.enabled, q, H],
      ),
      J =
        "entry" === t.mode &&
        A.entryLoading.enabled &&
        ("wait" === t.phase || "reveal" === t.phase) &&
        !F,
      K = "idle" === t.mode ? "idle" : `${t.mode}:${t.phase}`,
      L = `${K}:${i ?? ""}:${p ? "1" : "0"}`;
    (useEffect(() => {
      i &&
        "idle" === t.mode &&
        ((r.current.routeFromPath = g),
        (r.current.coverDone = !1),
        z({
          type: "transition",
          transition: {
            mode: "route",
            phase: "cover",
          },
        }));
    }, [i, t.mode, g]),
      useEffect(() => {
        "entry" !== t.mode ||
          "wait" !== t.phase ||
          ((!A.entryLoading.enabled || (l && q)) &&
            z({
              type: "transition",
              transition: {
                mode: "entry",
                phase: "reveal",
              },
            }));
      }, [t, l, q, A]),
      useEffect(() => {
        "route" === t.mode &&
          "wait" === t.phase &&
          r.current.coverDone &&
          r.current.routeFromPath &&
          g !== r.current.routeFromPath &&
          (!C.routeLoading.enabled || (l && q)) &&
          z({
            type: "transition",
            transition: {
              mode: "route",
              phase: "reveal",
            },
          });
      }, [t, l, q, g, C]),
      useEffect(() => {
        let a;
        if (!J || D || I < 100) return;
        let b = window.setTimeout(() => {
          (E(!0),
            (a = window.setTimeout(() => {
              G(!0);
            }, 250)));
        }, 250);
        return () => {
          (window.clearTimeout(b), a && window.clearTimeout(a));
        };
      }, [I, J, D]));
    let M = "idle" === t.mode ? p : "reveal" !== t.phase,
      N = "entry" === t.mode && "wait" === t.phase ? 1 : void 0,
      O =
        ("route" === t.mode && "cover" === t.phase) ||
        ("entry" === t.mode && "reveal" === t.phase) ||
        ("route" === t.mode && "reveal" === t.phase) ||
        "idle" === t.mode
          ? (b) => {
              (b &&
                "route" === t.mode &&
                "cover" === t.phase &&
                ((r.current.coverDone = !0),
                i &&
                  "route" === t.mode &&
                  "cover" === t.phase &&
                  (n(!1),
                  j ? a.replace(i) : a.push(i),
                  z({
                    type: "transition",
                    transition: {
                      mode: "route",
                      phase: "wait",
                    },
                  }))),
                !b &&
                  "idle" !== t.mode &&
                  "reveal" === t.phase &&
                  (z({
                    type: "transition",
                    transition: {
                      mode: "idle",
                    },
                  }),
                  k(),
                  (r.current.routeFromPath = null),
                  (r.current.coverDone = !1),
                  p ||
                    z({
                      type: "canvas/set",
                      value: !1,
                    })),
                b ||
                  "idle" !== t.mode ||
                  p ||
                  z({
                    type: "canvas/set",
                    value: !1,
                  }));
            }
          : void 0;
    (useEffect(() => {
      (p || "idle" !== t.mode) &&
        z({
          type: "canvas/ensure",
        });
    }, [p, t.mode]),
      useEffect(() => {
        if ("idle" === t.mode) return void n(!0);
        if ("reveal" !== t.phase) return;
        let a = window.setTimeout(() => {
          n(!0);
        }, 100);
        return () => window.clearTimeout(a);
      }, [t, n]));
    let P = u || "idle" !== t.mode || p;
    return jsxs(Fragment, {
      children: [
        P &&
          jsx(h, {
            children: ({ maskMaterialRef: a }) =>
              jsxs(Fragment, {
                children: [
                  jsx(o, {
                    open: M,
                    duration: 0.8,
                    initialProgress: N,
                    resetKey: L,
                    onComplete: O,
                    materialRef: a,
                  }),
                  jsx(s, {
                    maskMaterialRef: a,
                    pixelSize: 16,
                  }),
                ],
              }),
          }),
        J &&
          jsx(x, {
            progress: I,
            fading: D,
          }),
      ],
    });
  };
  return { Overgang };
})();
