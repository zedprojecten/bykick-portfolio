import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import {
  useMemo,
  useLayoutEffect,
  useEffect,
  forwardRef,
  useRef,
  useImperativeHandle,
  createElement,
  useCallback,
  createContext,
  useContext,
  Suspense,
  useState,
  memo,
  useId,
} from "react";
import { Link } from "./route.jsx";
import { useLenis } from "lenis/react";
import { Contact } from "./contact.js";
import { useThree, useFrame, Canvas, useLoader } from "@react-three/fiber";
import {
  WebGLRenderTarget,
  LinearFilter,
  HalfFloatType,
  DepthTexture,
  FloatType,
  Color,
  Vector3,
  Vector2,
  MathUtils,
  DataTexture,
  RGBAFormat,
  RepeatWrapping,
  CanvasTexture,
  ShaderMaterial,
  NoBlending,
  Scene,
  OrthographicCamera,
  PlaneGeometry,
  Mesh,
  TextureLoader,
  Texture,
  Raycaster,
  Plane,
  Object3D,
  SRGBColorSpace,
  ClampToEdgeWrapping,
  InstancedBufferAttribute,
  FrontSide,
  Vector4,
  LinearMipmapLinearFilter,
  BufferGeometry,
  AdditiveBlending,
  Points,
  UnsignedByteType,
} from "three";
import {
  usePointer,
  useSmal,
  schaal,
  useSchaal,
  overgangKleur,
} from "./aanwijzer.js";
import { kubisch, vloeiend } from "./vorm.js";
import { useThemeMode } from "./thema.js";
import {
  scroll,
  useFormaat,
  usePositie,
  leesScroll,
  volgScroll,
  volgFormaat,
} from "./scroll.js";
import { EffectComposer } from "@react-three/postprocessing";
import { Pass } from "postprocessing";
import { useRouteTransitionController } from "./overgang.js";
import { Tekst, useInBeeld } from "./letters.js";
import { Werk } from "./werk.jsx";
import werkShader from "./werkbeeld.frag?raw";
import { PENDING_SCROLL_ANCHOR_SESSION_KEY } from "./navigatie.js";
import { useGLTF as lv } from "@react-three/drei/core/Gltf";
import { mergeGeometries as lw } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// Vaste instellingen voor de camera, de reflecties en de lichtbronnen.
const groepInstellingen = (waarden) => ({
  groep: waarden,
});
function instellingenVan(schema, instellingen = {}) {
  for (const [naam, veld] of Object.entries(schema)) {
    if (veld.groep) instellingenVan(veld.groep, instellingen);
    else instellingen[naam] = veld.value ?? veld;
  }
  return instellingen;
}
export const { Start } = (() => {
  let b, c, d, e, f, g;
  function jM() {
    return (jM = Object.assign.bind()).apply(null, arguments);
  }
  function useDoelbuffer(a, b, c) {
    let d = useThree((a) => a.size),
      e = useThree((a) => a.viewport),
      f = "number" == typeof a ? a : d.width * e.dpr,
      g = "number" == typeof b ? b : d.height * e.dpr,
      h = ("number" == typeof a ? c : a) || {},
      { samples: j = 0, depth: k, ...l } = h,
      m = null != k ? k : h.depthBuffer,
      n = useMemo(() => {
        let a = new WebGLRenderTarget(f, g, {
          minFilter: LinearFilter,
          magFilter: LinearFilter,
          type: HalfFloatType,
          ...l,
        });
        return (
          m && (a.depthTexture = new DepthTexture(f, g, FloatType)),
          (a.samples = j),
          a
        );
      }, []);
    return (
      useLayoutEffect(() => {
        (n.setSize(f, g), j && (n.samples = j));
      }, [j, n, f, g]),
      useEffect(() => () => n.dispose(), []),
      n
    );
  }
  let Camera = forwardRef(
    (
      {
        envMap: a,
        resolution: b = 256,
        frames: c = 1 / 0,
        makeDefault: d,
        children: e,
        ...f
      },
      g,
    ) => {
      let h = useThree(({ set: a }) => a),
        j = useThree(({ camera: a }) => a),
        k = useThree(({ size: a }) => a),
        l = useRef(null);
      useImperativeHandle(g, () => l.current, []);
      let m = useRef(null),
        n = useDoelbuffer(b);
      (useLayoutEffect(() => {
        f.manual || (l.current.aspect = k.width / k.height);
      }, [k, f]),
        useLayoutEffect(() => {
          l.current.updateProjectionMatrix();
        }));
      let o = 0,
        p = null,
        q = "function" == typeof e;
      return (
        useFrame((b) => {
          q &&
            (1 / 0 === c || o < c) &&
            ((m.current.visible = !1),
            b.gl.setRenderTarget(n),
            (p = b.scene.background),
            a && (b.scene.background = a),
            b.gl.render(b.scene, l.current),
            (b.scene.background = p),
            b.gl.setRenderTarget(null),
            (m.current.visible = !0),
            o++);
        }),
        useLayoutEffect(() => {
          if (d)
            return (
              h(() => ({
                camera: l.current,
              })),
              () =>
                h(() => ({
                  camera: j,
                }))
            );
        }, [l, d, h]),
        createElement(
          Fragment,
          null,
          createElement(
            "perspectiveCamera",
            jM(
              {
                ref: l,
              },
              f,
            ),
            !q && e,
          ),
          createElement(
            "group",
            {
              ref: m,
            },
            q && e(n.texture),
          ),
        )
      );
    },
  );
  let jX = {
    solidEffect: {
      opaqueThreshold: 0.9,
      opaqueTolerance: 0,
      hysteresis: 0.9 - 0.82,
    },
    refractiveEffect: {
      opaqueThreshold: 0.99,
      opaqueTolerance: 0.005,
      hysteresis: 0.02,
    },
  };
  function jY(a) {
    return Math.min(1, Math.max(0, a));
  }
  function jZ(a) {
    return void 0 === a ? 0 : jY(a > 1 ? a / 100 : a);
  }
  function j$(a, b, c) {
    let d,
      e = jY(c?.opaqueThreshold ?? 0.99),
      f = jY(c?.opaqueTolerance ?? 0.005),
      g = jY(c?.hysteresis ?? 0.02),
      h = jY(e - f),
      i = jY(h - g);
    return ((d = jZ(b)), (!a && d >= h) || ((!a || !(d <= i)) && a));
  }
  function j_(a, b) {
    if (b) return 3;
    let c = jZ(a);
    return c > 0.75 ? 4 : c > 0.5 ? 2 : 1;
  }
  function j0(a, b, c) {
    return Math.min(c, Math.max(b, a));
  }
  let j1 = 0,
    j2 = {
      light: {
        bg: "#ffead6",
        vignette: "#6196ff",
        output: "#acffb9",
      },
      afternoon: {
        bg: "#ffd399",
        vignette: "#580038",
        output: "#ff007c",
      },
      dark: {
        bg: "#2c4bd5",
        vignette: "#00000d",
        output: "#00344C",
      },
    },
    j3 = {
      light: {
        outputMix: 0.65,
        edgeIntensity: -0.16,
      },
      dark: {
        outputMix: 0.95,
        edgeIntensity: -0.82,
      },
    },
    j4 = (a) => {
      let b = new Color(a);
      return new Vector3(b.r, b.g, b.b);
    };
  function j5(a) {
    return {
      bg: j4(a.bg),
      vignette: j4(a.vignette),
      output: j4(a.output),
    };
  }
  let j6 = new Vector2(0.5, -0.1),
    j7 = (a) => MathUtils.clamp(a, 0, 1),
    j8 = (a, b) => {
      a.uniforms.tInput && (a.uniforms.tInput.value = b);
    },
    j9 = ({ material: a }) =>
      jsxs("mesh", {
        frustumCulled: !1,
        renderOrder: -10,
        children: [
          jsx("planeGeometry", {
            args: [2, 2],
          }),
          jsx("primitive", {
            object: a,
            attach: "material",
          }),
        ],
      }),
    Lichtvelden = ({ ks: a }) => {
      let b = useThree((a) => a.gl),
        c = useThree((a) => a.size),
        { resolvedTheme: d } = useThemeMode(),
        e = useSmal(),
        f = useMemo(() => new Vector2(1, 1), []),
        g = useMemo(() => new Vector2(0.5, 0.5), []),
        j = useMemo(
          () => ({
            value: 0,
          }),
          [],
        ),
        { texture: k, resolution: l } = ((a = 128) => {
          let b = useMemo(
              () =>
                ((a) => {
                  let b = new Uint8ClampedArray(a * a * 4);
                  for (let a = 0; a < b.length; a += 4) {
                    let c = Math.floor(255 * Math.random());
                    ((b[a] = c),
                      (b[a + 1] = c),
                      (b[a + 2] = c),
                      (b[a + 3] = 255));
                  }
                  if ("u" < typeof document) {
                    let c = new DataTexture(b, a, a, RGBAFormat);
                    return (
                      (c.needsUpdate = !0),
                      (c.wrapS = RepeatWrapping),
                      (c.wrapT = RepeatWrapping),
                      c
                    );
                  }
                  let c = document.createElement("canvas");
                  ((c.width = a), (c.height = a));
                  let d = c.getContext("2d"),
                    e = d.createImageData(a, a);
                  (e.data.set(b), d.putImageData(e, 0, 0));
                  let f = new CanvasTexture(c);
                  return (
                    (f.wrapS = RepeatWrapping),
                    (f.wrapT = RepeatWrapping),
                    f
                  );
                })(a),
              [a],
            ),
            c = useMemo(() => new Vector2(a, a), [a]);
          return (
            useEffect(() => () => b.dispose(), [b]),
            {
              texture: b,
              resolution: c,
            }
          );
        })(128),
        m = ((a) => {
          let {
              lightBg: b,
              lightVignette: c,
              lightOutput: d,
              darkBg: e,
              darkVignette: f,
              darkOutput: g,
            } = instellingenVan({
              bokehColors: groepInstellingen(
                {
                  lightBg: {
                    value: j2.light.bg,
                    label: "Light BG",
                  },
                  lightVignette: {
                    value: j2.light.vignette,
                    label: "Light Vignette",
                  },
                  lightOutput: {
                    value: j2.light.output,
                    label: "Light Output",
                  },
                  darkBg: {
                    value: j2.dark.bg,
                    label: "Dark BG",
                  },
                  darkVignette: {
                    value: j2.dark.vignette,
                    label: "Dark Vignette",
                  },
                  darkOutput: {
                    value: j2.dark.output,
                    label: "Dark Output",
                  },
                },
                {
                  collapsed: !0,
                },
              ),
            }),
            h = useMemo(() => j5(j2[a]), [a]);
          return useMemo(() => {
            let i =
              "light" === a
                ? {
                    bg: b,
                    vignette: c,
                    output: d,
                  }
                : {
                    bg: e,
                    vignette: f,
                    output: g,
                  };
            return {
              hex: i,
              initial: h,
              vec: j5(i),
              mix: j3[a],
            };
          }, [a, h, b, c, d, e, f, g]);
        })(d),
        { initial: n, mix: o } = m,
        p = useMemo(() => {
          let b, c, d, e, h, i, m, p, q;
          return (
            (c = (b = (a, b = {}) =>
              new ShaderMaterial({
                vertexShader:
                  "precision mediump float;\nprecision mediump int;\n\nvarying vec2 vUv;\n\nvoid main() {\n  vUv = uv;\n  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}",
                fragmentShader: a,
                uniforms: {
                  tInput: {
                    value: null,
                  },
                  uResolution: {
                    value: f,
                  },
                  uTime: j,
                  uPos: {
                    value: g,
                  },
                  uMousePos: {
                    value: new Vector2(0.5, 0.5),
                  },
                  uTrackMouse: {
                    value: 1,
                  },
                  ...b,
                },
                transparent: !1,
                blending: NoBlending,
                depthTest: !1,
                depthWrite: !1,
                toneMapped: !1,
              }))(
              "precision mediump float;\nprecision mediump int;\nvarying vec2 vUv;\nuniform float uRadius;\nuniform float uFalloff;\nuniform float uMix;\nuniform float uDisplace;\nuniform float uSkew;\nuniform float uAngle;\nuniform vec3 uVignetteColor;\nuniform vec2 uPos; // 动态中心（跟随指针，如原始实现）\nuniform vec2 uResolution;\nuniform vec3 uClearColor;\n// 边缘明暗强度：[-1,1]，负值加深暗角，正值提亮边缘\nuniform float uEdgeIntensity;\n\nmat2 rot(float a) {\n  return mat2(cos(a),-sin(a),sin(a),cos(a));\n}\nvoid main() {\n  vec2 uv = vUv;\n  vec4 color = vec4(vec3(1.), 0.);\n  float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));\n  float displacement = (luma - 0.5) * uDisplace * 0.5;\n  vec2 aspectRatio = vec2(uResolution.x/uResolution.y, 1.0);\n  vec2 skew = vec2(uSkew, 1.0 - uSkew);\n  float halfRadius = uRadius * 0.5;\n  float innerEdge = halfRadius - uFalloff * halfRadius * 0.5;\n  float outerEdge = halfRadius + uFalloff * halfRadius * 0.5;\n  // 使用动态指针位置作为暗角中心（原始方案）\n  vec2 pos = uPos;\n  vec2 scaledUV = uv * aspectRatio * rot(uAngle * 6.28318530718) * skew;\n  vec2 scaledPos = pos * aspectRatio * rot(uAngle * 6.28318530718) * skew;\n  float radius = distance(scaledUV, scaledPos);\n  float falloff = smoothstep(innerEdge + displacement, outerEdge + displacement, radius);\n  // 原始实现不额外乘 uMix（保留 uniform 以兼容但不使用）\n\n  // 根据 uEdgeIntensity 调整边缘亮暗：\n  // uEdgeIntensity > 0 推向 0（提亮边缘），< 0 推向 1（加深暗角）\n  float brighten = max(uEdgeIntensity, 0.0);\n  float darken = max(-uEdgeIntensity, 0.0);\n  falloff = mix(falloff, 0.0, brighten);\n  falloff = mix(falloff, 1.0, darken);\n\n  vec3 mixed = mix(uClearColor, uVignetteColor, falloff);\n  gl_FragColor = vec4(mixed, falloff);\n}\n",
              {
                uRadius: {
                  value: a.vignette.radius,
                },
                uFalloff: {
                  value: a.vignette.falloff,
                },
                uMix: {
                  value: a.vignette.mix,
                },
                uDisplace: {
                  value: a.vignette.displace,
                },
                uSkew: {
                  value: a.vignette.skew,
                },
                uAngle: {
                  value: a.vignette.angle,
                },
                uEdgeIntensity: {
                  value: o.edgeIntensity,
                },
                uVignetteColor: {
                  value: n.vignette.clone(),
                },
                uColorAlpha: {
                  value: 1,
                },
                uClearColor: {
                  value: n.bg.clone(),
                },
                uTrackMouse: {
                  value: 1,
                },
              },
            )),
            (d = b(
              "precision mediump float;\nprecision mediump int;\nvarying vec2 vUv;\nuniform vec2 uResolution;\nuniform sampler2D tInput;\nuniform float uRadius;\nuniform float uAngle;\nuniform float uPhase;\nuniform float uTime;\nuniform float uMix;\nuniform vec2 uPos;\n\nvoid main() {\n  vec2 uv = vUv;\n  float angle = uAngle * 10.;\n  vec2 originalUV = uv;\n  vec2 pos = uPos;\n  uv -= pos;\n  vec2 R = vec2(uv.x * uResolution.x / uResolution.y, uv.y);\n  float distanceToCenter = length(R);\n  if (distanceToCenter <= uRadius) {\n    float rot = atan(R.y, R.x) + angle * smoothstep(uRadius, 0., distanceToCenter);\n    uv = vec2(cos(rot + uTime / 20. + uPhase * 6.28318530718), sin(rot + uTime / 20. + uPhase * 6.28318530718));\n    uv = distanceToCenter * uv + pos;\n  }\n  float t = smoothstep(0., uRadius, distanceToCenter);\n  vec2 mixedUV = mix(uv, originalUV, t);\n  gl_FragColor = texture2D(tInput, mix(vUv, mixedUV, uMix));\n}\n",
              {
                uRadius: {
                  value: a.swirl.radius,
                },
                uAngle: {
                  value: a.swirl.angle,
                },
                uPhase: {
                  value: a.swirl.phase,
                },
                uMix: {
                  value: a.swirl.mix,
                },
                uPinch: {
                  value: a.swirl.pinch,
                },
              },
            )),
            (e = b(
              "precision mediump float;\nprecision mediump int;\nvarying vec2 vUv;\nuniform sampler2D tInput;\nuniform float uMixRadius;\nuniform vec2 uPos;\nuniform float uFrequency;\nuniform float uAmplitude;\nuniform float uRotation;\nuniform float uTime;\nuniform vec2 uResolution;\nuniform vec2 uMousePos;\nuniform float uTrackMouse;\n\nvoid main() {\n  vec2 uv = vUv;\n  vec2 waveCoord = vUv.xy * 2.0 - 1.0;\n  float time = uTime * 0.25;\n  float frequency = 20.0 * uFrequency;\n  float amp = uAmplitude * 0.2;\n  float waveX = sin((waveCoord.y + uPos.y) * frequency + (time)) * amp;\n  float waveY = sin((waveCoord.x - uPos.x) * frequency + (time)) * amp;\n  waveCoord.xy += vec2(mix(waveX, 0., uRotation), mix(0., waveY, uRotation));\n  vec2 finalUV = waveCoord * 0.5 + 0.5;\n  float aspectRatio = uResolution.x/uResolution.y;\n  vec2 mPos = uPos + mix(vec2(0.), (uMousePos-0.5), uTrackMouse);\n  float dist = (max(0.,1.-distance(uv * vec2(aspectRatio, 1.), mPos * vec2(aspectRatio, 1.)) * 4. * (1. - uMixRadius)));\n  uv = mix(uv, finalUV, dist);\n  gl_FragColor = texture2D(tInput, uv);\n}\n",
              {
                uMixRadius: {
                  value: a.sine.mixRadius,
                },
                uFrequency: {
                  value: a.sine.frequency,
                },
                uAmplitude: {
                  value: a.sine.amplitude,
                },
                uRotation: {
                  value: a.sine.rotation,
                },
              },
            )),
            (h = b(
              "precision mediump float;\nprecision mediump int;\nvarying vec2 vUv;\nuniform sampler2D tInput;\nuniform float uAmount;\nuniform float uSpread;\nuniform float uAngle;\nuniform float uTime;\nuniform float uSkew;\nuniform float uCellScale;\nuniform vec2 uPos;\nuniform vec2 uResolution;\nuniform float uMixRadius;\nuniform int uMixRadiusInvert;\nuniform int uEasing;\nuniform vec2 uMousePos;\nuniform float uTrackMouse;\nuniform float uRoundness;\n\nvec2 random2( vec2 p ) {\n  return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);\n}\nmat2 rot(float a) { return mat2(cos(a),-sin(a),sin(a),cos(a)); }\n\nfloat ease(int mode, float t){\n  if(mode==1){ return 1.0 - (1.0 - t)*(1.0 - t); }\n  if(mode==2){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0)/2.0; }\n  return t;\n}\n\nvoid main(){\n  vec2 uv = vUv;\n  float aspectRatio = uResolution.x / uResolution.y;\n  vec2 skew = mix(vec2(1.0), vec2(1.0, 0.0), uSkew);\n  vec2 st = (uv - uPos) * vec2(aspectRatio, 1.0) * uCellScale * uAmount;\n  st = st * rot(uAngle * 2.0 * 3.14159265359) * skew;\n  vec2 i_st = floor(st);\n  vec2 f_st = fract(st);\n\n  float m_dist = 15.0;\n  float m_dist2 = 15.0;\n  vec2 m_point = vec2(0.0);\n  vec2 diffBest = vec2(0.0);\n  for(int j=-1;j<=1;j++){\n    for(int i=-1;i<=1;i++){\n      vec2 neighbor = vec2(float(i), float(j));\n      vec2 point = random2(i_st + neighbor);\n      point = 0.5 + 0.5 * sin(5.0 + uTime * 0.2 + 6.2831 * point);\n      vec2 diff = neighbor + point - f_st;\n      float dist = length(diff);\n      if(dist < m_dist){\n        m_dist2 = m_dist;\n        m_dist = dist;\n        m_point = point;\n        diffBest = diff;\n      } else if (dist < m_dist2) {\n        m_dist2 = dist;\n      }\n    }\n  }\n\n  vec2 offset = (m_point * 0.2 * uSpread * 2.0) - (uSpread * 0.2);\n  // soften offsets near cell edges to get rounder pieces\n  // Use F2-F1 (second nearest minus nearest) to detect corners and soften further\n  float cornerSoft = smoothstep(0.0, max(0.0001, uRoundness) * 2.0, m_dist2 - m_dist);\n  float edgeSoft = smoothstep(0.0, max(0.0001, uRoundness), m_dist) * cornerSoft;\n  offset *= edgeSoft;\n\n  vec2 mPos = uPos + mix(vec2(0.0), (uMousePos - 0.5), uTrackMouse);\n  vec2 pos = mix(uPos, mPos, floor(uMixRadius));\n\n  float rawDist = max(0.0, 1.0 - distance(uv * vec2(aspectRatio,1.0), mPos * vec2(aspectRatio,1.0)) * 4.0 * (1.0 - uMixRadius));\n  if(uMixRadiusInvert == 1){ rawDist = 1.0 - rawDist; }\n  float dist = ease(uEasing, rawDist);\n\n  vec4 color = texture2D(tInput, uv + offset * dist);\n  gl_FragColor = color;\n}\n",
              {
                uAmount: {
                  value: a.shatter.amount,
                },
                uSpread: {
                  value: a.shatter.spread,
                },
                uAngle: {
                  value: a.shatter.angleDeg / 360,
                },
                uSkew: {
                  value: a.shatter.skew,
                },
                uCellScale: {
                  value: 16,
                },
                uMixRadius: {
                  value: a.shatter.mixRadius,
                },
                uMixRadiusInvert: {
                  value: a.shatter.mixRadiusInvert,
                },
                uEasing: {
                  value: 1,
                },
                uTrackMouse: {
                  value: 0,
                },
                uPos: {
                  value: new Vector2(0.5, 0.5),
                },
                uRoundness: {
                  value: 0.02,
                },
              },
            )),
            (i = b(
              "precision mediump float;\nprecision mediump int;\nvarying vec2 vUv;\nuniform sampler2D tInput;\nuniform sampler2D tBlueNoise;\nuniform float uAmount;\nuniform float uTilt;\nuniform float uTime;\nuniform vec2 uPos;\nuniform vec2 uResolution;\nuniform vec2 uBlueNoiseResolution;\nuniform vec2 uMousePos;\nuniform float uTrackMouse;\n\n#define PI 3.14159265\n#define PI2 6.28318530718\n// 优化：降低采样迭代次数 (原 50.0 -> 24.0) 以大幅提升性能\n#define ITERATIONS 32.0\n#define GOLDEN_ANGLE 2.39996323\n\nvec2 Sample(in float theta, inout float r) {\n  r += 1.0 / r;\n  return (r - 1.0) * vec2(cos(theta), sin(theta));\n}\n\nfloat getBlueNoiseOffset(vec2 st) {\n  vec2 texSize = uBlueNoiseResolution;\n  vec2 uv = fract(st * (uResolution/texSize) * vec2(texSize.x/texSize.y, 1.0));\n  vec4 blueNoise = texture2D(tBlueNoise, uv);\n  return mod((blueNoise.r - 0.5) * PI2, PI2);\n}\n\nvec4 Bokeh(sampler2D tex, vec2 uv, float blurRadius) {\n  vec3 accumulatedColor = vec3(0.0);\n  vec3 accumulatedWeights = vec3(0.0);\n  float accumulatedAlpha = 0.0;\n  float aspectRatio = uResolution.x / uResolution.y;\n  vec2 basePixelSize = vec2(1.0 / aspectRatio, 1.0) * 0.04 * 0.075;\n  float r = 1.0;\n  float noiseOffset = (getBlueNoiseOffset(uv) - 0.5) * 0.01;\n  float noiseAngle = noiseOffset * PI2;\n  mat2 rotationMatrix = mat2(\n    cos(noiseAngle), -sin(noiseAngle),\n    sin(noiseAngle),  cos(noiseAngle)\n  );\n  for (float j = 0.0; j < GOLDEN_ANGLE * ITERATIONS; j += GOLDEN_ANGLE) {\n    vec2 offset = Sample(j, r) * basePixelSize * blurRadius;\n    float jitterAmount = 0.05 * (sin(j * 0.1) * 0.5 + 0.5);\n    offset *= 1.0 + jitterAmount * sin(j * 0.7 + noiseOffset);\n    vec2 sampleOffset = rotationMatrix * offset;\n    vec4 colorSample = texture2D(tex, uv + sampleOffset);\n    // Render targets are in Three.js working space (linear) by default.\n    vec3 linearSample = colorSample.rgb;\n    vec3 bokehWeight = vec3(5.0) + pow(linearSample, vec3(9.0)) * 150.0;\n    accumulatedAlpha += colorSample.a;\n    accumulatedColor += linearSample * bokehWeight;\n    accumulatedWeights += bokehWeight;\n  }\n  vec3 linearOut = accumulatedColor / accumulatedWeights;\n  return vec4(linearOut, accumulatedAlpha / ITERATIONS);\n}\n\nvoid main() {\n  vec2 uv = vUv;\n  if(uAmount == 0.0) { gl_FragColor = vec4(0.0); return; }\n  vec2 pos = uPos + mix(vec2(0.0), (uMousePos - 0.5), uTrackMouse);\n  float dis = distance(uv, pos) * 1000.0;\n  float tilt = mix(1.0 - dis * 0.001, dis * 0.001, uTilt);\n  float blurRadius = uAmount * tilt;\n  gl_FragColor = Bokeh(tInput, uv, blurRadius);\n}\n",
              {
                tBlueNoise: {
                  value: k,
                },
                uBlueNoiseResolution: {
                  value: l.clone(),
                },
                uAmount: {
                  value: 3.125 * a.bokeh.radius,
                },
                uTilt: {
                  value: a.bokeh.tilt,
                },
                uPos: {
                  value: new Vector2(0.5, 0.5),
                },
                uTrackMouse: {
                  value: a.bokeh.trackMouse,
                },
              },
            )),
            ((m = b(
              "precision mediump float;\nprecision mediump int;\nvarying vec2 vUv;\nuniform sampler2D tInput;\nuniform vec3 uBgColor;\nuniform vec3 uOutputColor;\nuniform int uLoaded;\n// 可调输出混合权重（0.0~1.0），用于替代固定 0.6\nuniform float uOutputMix;\n// 方案A：更接近 before.js 的合成逻辑 (base * mix(1, blend, 0.26))\n\nvec3 overlay(vec3 base, vec3 blend){\n  return mix(2.0 * base * blend, 1.0 - 2.0 * (1.0 - base) * (1.0 - blend), step(0.5, base));\n}\n\nvoid main(){\n  if(uLoaded!=1){\n    gl_FragColor = vec4(197./255.,136./255.,122./255.,1.);\n    return;\n  }\n\n  // uBgColor/uOutputColor are provided in Three.js working space (linear).\n  vec3 bgTex = vec3(1.0); // 无背景贴图时近似常量\n  vec3 base = mix(uBgColor, overlay(uBgColor, bgTex), 0.61);\n\n  vec4 inTex = texture2D(tInput, vUv);\n  // 作为 tint 加色，不依赖 alpha，保证 OUTPUT_COLOR 可见\n  vec3 tint = uOutputColor * 0.35;\n  vec3 blend = clamp(inTex.rgb + tint, 0.0, 1.0);\n  vec3 finalColor = base * mix(vec3(1.0), blend, clamp(uOutputMix, 0.0, 1.0));\n  \n  gl_FragColor = vec4(finalColor, 1.0);\n  \n  #include <colorspace_fragment>\n}",
              {
                uBgColor: {
                  value: n.bg.clone(),
                },
                uOutputColor: {
                  value: n.output.clone(),
                },
                uLoaded: {
                  value: 1,
                },
                uOutputMix: {
                  value: o.outputMix,
                },
              },
            )).vertexShader =
              "precision mediump float;\nprecision mediump int;\n\nvarying vec2 vUv;\n\nvoid main() {\n  vUv = uv;\n  // Render in clip-space to fill the screen, ignoring camera transforms\n  gl_Position = vec4(position, 1.0);\n}\n"),
            (m.depthTest = !1),
            (m.depthWrite = !1),
            (m.toneMapped = !1),
            (m.transparent = !1),
            (m.blending = NoBlending),
            (q = (p = [
              {
                name: "vignette",
                material: c,
              },
              {
                name: "swirl",
                material: d,
              },
              {
                name: "sine",
                material: e,
              },
              {
                name: "shatter",
                material: h,
              },
              {
                name: "bokeh",
                material: i,
              },
            ]).filter((a) => "shatter" !== a.name)),
            {
              prePasses: p,
              outputMaterial: m,
              vignetteMaterial: c,
              shatterMaterial: h,
              mouseConsumers: q,
            }
          );
        }, [a, f, g, j, k, l, n, o]),
        q = useRef({
          read: new WebGLRenderTarget(1, 1, {
            depthBuffer: !1,
          }),
          write: new WebGLRenderTarget(1, 1, {
            depthBuffer: !1,
          }),
        });
      (useEffect(() => {
        let d = Math.max(1, Math.floor(c.width * a.resolutionScale)),
          e = Math.max(1, Math.floor(c.height * a.resolutionScale));
        (f.set(d, e),
          q.current.read.dispose(),
          q.current.write.dispose(),
          (q.current = {
            read: new WebGLRenderTarget(d, e, {
              depthBuffer: !1,
            }),
            write: new WebGLRenderTarget(d, e, {
              depthBuffer: !1,
            }),
          }),
          b.setRenderTarget(q.current.read),
          b.setClearColor(m.hex.bg, 1),
          b.clear(),
          b.setRenderTarget(null),
          (z.current = 0),
          (p.outputMaterial.uniforms.tInput.value = q.current.read.texture));
      }, [b, a.resolutionScale, f, c.height, c.width, m.hex.bg, p]),
        useEffect(
          () => () => {
            (q.current.read.dispose(), q.current.write.dispose());
          },
          [],
        ));
      let r = useMemo(() => new Scene(), []),
        s = useMemo(() => new OrthographicCamera(-1, 1, 1, -1, 0, 1), []),
        t = useRef(null);
      (useEffect(() => {
        let a = new PlaneGeometry(2, 2),
          b = new Mesh(a, p.prePasses[0]?.material);
        return (
          r.add(b),
          (t.current = b),
          () => {
            (r.remove(b), a.dispose());
          }
        );
      }, [p, r]),
        useEffect(
          () => () => {
            (p.prePasses.forEach((a) => a.material.dispose()),
              p.outputMaterial.dispose());
          },
          [p],
        ),
        useEffect(() => {
          let a = +!e;
          (p.prePasses.forEach((b) => {
            b.material.uniforms.uTrackMouse &&
              (b.material.uniforms.uTrackMouse.value = a);
          }),
            p.vignetteMaterial.uniforms.uPos &&
              p.vignetteMaterial.uniforms.uPos.value.copy(j6),
            p.shatterMaterial.uniforms.uPos &&
              p.shatterMaterial.uniforms.uPos.value.copy(j6));
          let b = p.prePasses.find((a) => "bokeh" === a.name);
          b &&
            b.material.uniforms.uPos &&
            b.material.uniforms.uPos.value.copy(j6);
        }, [e, p]));
      let u = useMemo(() => new Vector2(0.5, 0.5), []),
        v = useMemo(() => new Vector2(0.5, 0.5), []),
        w = useMemo(() => new Vector2(0.5, 0.5), []),
        x = useMemo(() => new Vector2(0.5, 0.5), []),
        y = usePointer(),
        z = useRef(0),
        A = useMemo(() => n.bg.clone(), [n]),
        B = useMemo(() => n.bg.clone(), [n]),
        C = useMemo(() => n.vignette.clone(), [n]),
        D = useMemo(() => n.vignette.clone(), [n]),
        E = useMemo(() => n.output.clone(), [n]),
        F = useMemo(() => n.output.clone(), [n]);
      return (
        useEffect(() => {
          (B.copy(m.vec.bg), D.copy(m.vec.vignette), F.copy(m.vec.output));
        }, [m, B, D, F]),
        useFrame((b) => {
          let c = q.current,
            d = t.current;
          if (!c || !d) return;
          if (((j.value = b.clock.getElapsedTime()), e))
            (g.copy(j6),
              p.mouseConsumers.forEach((a) => {
                a.material.uniforms.uMousePos &&
                  a.material.uniforms.uMousePos.value.copy(j6);
              }),
              p.shatterMaterial.uniforms.uPos.value.copy(j6));
          else {
            (x.set(j7(y.uv.x), j7(y.uv.y)),
              y.insideRef.current ? v.copy(x) : v.copy(w));
            let b = y.insideRef.current ? a.smoothing : a.leaveSmoothing;
            (u.lerp(v, b),
              g.copy(u),
              p.mouseConsumers.forEach((a) => {
                a.material.uniforms.uMousePos &&
                  a.material.uniforms.uMousePos.value.copy(u);
              }),
              p.shatterMaterial.uniforms.uPos.value.copy(w));
          }
          (A.lerp(B, a.smoothing),
            C.lerp(D, a.smoothing),
            E.lerp(F, a.smoothing),
            p.vignetteMaterial.uniforms.uVignetteColor.value.copy(C),
            p.vignetteMaterial.uniforms.uClearColor.value.copy(A),
            p.outputMaterial.uniforms.uBgColor.value.copy(A),
            p.outputMaterial.uniforms.uOutputColor.value.copy(E));
          let f = b.gl,
            h = jZ(j1);
          if (!(h >= 0.98)) {
            if (z.current++ % Math.max(j_(h, !1), 2) == 0) {
              for (let a of p.prePasses) {
                (j8(a.material, c.read.texture),
                  (d.material = a.material),
                  f.setRenderTarget(c.write),
                  f.render(r, s),
                  f.setRenderTarget(null));
                let b = c.read;
                ((c.read = c.write), (c.write = b));
              }
              j8(p.outputMaterial, c.read.texture);
            }
          }
        }, -2),
        jsx(j9, {
          material: p.outputMaterial,
        })
      );
    };
  function Achtergrond() {
    let a = useMemo(
      () => ({
        resolutionScale: 0.3,
        vignette: {
          radius: 0.354,
          falloff: 1,
          mix: 1,
          displace: 0,
          skew: 0.54,
          angle: 0,
          edgeIntensity: 0,
        },
        swirl: {
          radius: 0.25,
          angle: 0.1,
          phase: 0,
          mix: 0.5,
          pinch: 0,
        },
        sine: {
          mixRadius: 1,
          frequency: 0.35,
          amplitude: 1.18,
          rotation: 0,
        },
        shatter: {
          amount: 1,
          spread: 0.9,
          angleDeg: -45,
          skew: 0.9,
          mixRadius: 1,
          mixRadiusInvert: 0,
        },
        bokeh: {
          radius: 0.754,
          tilt: 0.5,
          trackMouse: 0,
        },
        smoothing: 0.1,
        leaveSmoothing: 0.05,
      }),
      [],
    );
    return jsx(Lichtvelden, {
      ks: a,
    });
  }
  let kd = !1,
    ke = new Map(),
    kf = (a) => {
      let b = a.name;
      if (b && kd) {
        let a = ke.get(b);
        if (a) return a;
      }
      let c = a.ref?.current;
      if (!c) {
        let c = {
          topDocY: a.y,
          height: a.height,
        };
        return (b && kd && ke.set(b, c), c);
      }
      let d = c.getBoundingClientRect(),
        e = scroll.getContainerEl(),
        f = e
          ? {
              topDocY:
                d.top - e.getBoundingClientRect().top + scroll.getScrollTopPx(),
              height: d.height,
            }
          : {
              topDocY: d.top + scroll.getScrollTopPx(),
              height: d.height,
            };
      return (b && kd && ke.set(b, f), f);
    },
    kg = (a, b) => (a ? (a.find((a) => a.name === b) ?? null) : null),
    kh = (a, b, c) => {
      let { topDocY: d, height: e } = kf(a),
        f = d - b;
      return f + e > 0 && f < c;
    },
    secties = {
      getScrollTopPx: scroll.getScrollTopPx,
      getScrollLeftPx: scroll.getScrollLeftPx,
      getViewportHeightPx: scroll.getViewportHeightPx,
      findSection: kg,
      beginSectionLayoutFrame: () => {
        (ke.clear(), (kd = !0));
      },
      getSectionContentCenterDocY: (a) => {
        let { topDocY: b, height: c } = kf(a);
        return b + 0.5 * c;
      },
      readSectionContentLayout: kf,
      sectionCenterInViewportPx: (a, b, c = 0) => {
        let { topDocY: d, height: e } = kf(a);
        return d - b + e / 2 + c;
      },
      isSectionInViewport: kh,
      anySectionInViewport: (a, b) => {
        if (!a || !b || 0 === b.length) return !0;
        let c = scroll.getViewportHeightPx(),
          d = scroll.getScrollTopPx();
        for (let e of b) {
          let b = kg(a, e);
          if (b && kh(b, d, c)) return !0;
        }
        return !1;
      },
      viewportPxToWorldY: (a, b, c) => (0.5 - a / Math.max(1, b || 1)) * c,
      scrollSyncedWorldYFromAnchorDocY: (a) => {
        let {
            anchorDocY: b,
            scrollTopPx: c,
            viewportHeightPx: d,
            viewportWorldHeight: e,
            anchorOffsetPx: f = 0,
            scrollSyncFactor: g = 1,
          } = a,
          h = Math.max(1, d || 1);
        return (0.5 - (b + f) / h) * e + (c / h) * e * g;
      },
      showAtDocumentYFromSection: (a) => a.y - a.height,
    },
    Pixelraster = ({
      overlayColors: a = ["#0F1111", "#FBFAF4"],
      overlayPixelSize: b = 8,
      overlayRadiusScale: c = 0.9,
    }) => {
      let { resolvedTheme: d } = useThemeMode(),
        { size: e } = useThree(),
        f = useRef(null),
        [g, j] = a,
        k = useMemo(
          () => ({
            uColor: {
              value: new Color(),
            },
            uOpacity: {
              value: 1,
            },
            uPixelSize: {
              value: b,
            },
            uRadiusScale: {
              value: c,
            },
            uResolution: {
              value: new Vector2(1, 1),
            },
          }),
          [b, c],
        );
      return (
        useLayoutEffect(() => {
          f.current?.uniforms.uColor.value.set("dark" === d ? g : j);
        }, [d, g, j]),
        useLayoutEffect(() => {
          f.current?.uniforms.uResolution.value.set(
            Math.max(1, e.width),
            Math.max(1, e.height),
          );
        }, [e.width, e.height]),
        useLayoutEffect(() => {
          f.current && (f.current.uniforms.uPixelSize.value = b);
        }, [b]),
        useLayoutEffect(() => {
          f.current && (f.current.uniforms.uRadiusScale.value = c);
        }, [c]),
        useFrame(() => {
          let a = jZ(j1);
          f.current &&
            ((f.current.visible = a > 0),
            (f.current.uniforms.uOpacity.value = a));
        }, -2),
        jsxs("mesh", {
          renderOrder: 10,
          frustumCulled: !1,
          children: [
            jsx("planeGeometry", {
              args: [2, 2],
            }),
            jsx("shaderMaterial", {
              ref: f,
              transparent: !0,
              depthTest: !1,
              depthWrite: !1,
              toneMapped: !1,
              uniforms: k,
              vertexShader: `
          varying vec2 vUv;

          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
              fragmentShader: `
          precision highp float;

          varying vec2 vUv;

          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uPixelSize;
          uniform float uRadiusScale;
          uniform vec2 uResolution;

          void main() {
            float a = clamp(uOpacity, 0.0, 1.0);

            vec2 normalizedPixelSize = vec2(
              uPixelSize / max(uResolution.x, 1.0),
              uPixelSize / max(uResolution.y, 1.0)
            );

            vec2 safePixelSize = max(normalizedPixelSize, vec2(1e-6));
            vec2 cellUV = fract(vUv / safePixelSize);

            // 与 route_transition 点阵一致：透明度直接映射圆半径。
            float radius = uRadiusScale * a;
            float distanceFromCenter = distance(cellUV, vec2(0.5));
            float aa = fwidth(distanceFromCenter) * 1.5;
            float circleMask = smoothstep(radius, radius - aa, distanceFromCenter);

            gl_FragColor = vec4(uColor, circleMask);
            #include <colorspace_fragment>
          }
        `,
            }),
          ],
        })
      );
    };
  let kl = (a) =>
    a === Object(a) && !Array.isArray(a) && "function" != typeof a;
  function useTexturen(a, b) {
    let c = useThree((a) => a.gl),
      d = useLoader(TextureLoader, kl(a) ? Object.values(a) : a);
    return (
      useLayoutEffect(() => {
        null == b || b(d);
      }, [b]),
      useEffect(() => {
        if ("initTexture" in c) {
          let a = [];
          (Array.isArray(d)
            ? (a = d)
            : d instanceof Texture
              ? (a = [d])
              : kl(d) && (a = Object.values(d)),
            a.forEach((a) => {
              a instanceof Texture && c.initTexture(a);
            }));
        }
      }, [c, d]),
      useMemo(() => {
        if (!kl(a)) return d;
        {
          let b = {},
            c = 0;
          for (let e in a) b[e] = d[c++];
          return b;
        }
      }, [a, d])
    );
  }
  ((useTexturen.preload = (a) => useLoader.preload(TextureLoader, a)),
    (useTexturen.clear = (a) => useLoader.clear(TextureLoader, a)));
  let stickers = [
    "/sticker_img/s_01.webp",
    "/sticker_img/s_02.webp",
    "/sticker_img/s_03.webp",
    "/sticker_img/s_04.webp",
    "/sticker_img/s_05.webp",
    "/sticker_img/s_06.webp",
    "/sticker_img/s_07.webp",
    "/sticker_img/s_08.webp",
    "/sticker_img/s_09.webp",
    "/sticker_img/s_10.webp",
    "/sticker_img/s_11.webp",
    "/sticker_img/s_12.webp",
  ];
  useTexturen.preload(stickers);
  let ko = {
      particleCount: stickers.length,
      spawnWidth: 32,
      clickSpawnWidth: 24,
      spawnHeight: 24,
      clickSpawnHeight: 24,
      positionY: 24,
      fallDistance: 48,
      zDepth: 4,
      zOffset: -6,
      windStrength: 1.8,
      windFrequency: 0.3,
      scale: 1.4,
      clickScale: 1.4,
      rotationSpeed: 0.8,
      fallSpeed: 1.8,
    },
    stickerVertex = `
attribute vec4 uvRect;

varying vec2 vAtlasUv;

void main() {
  vAtlasUv = uvRect.xy + uv * uvRect.zw;

  vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`,
    stickerFragment = `
uniform sampler2D map;

varying vec2 vAtlasUv;

void main() {
  vec4 color = texture2D(map, vAtlasUv);
  if (color.a < 0.01) discard;

  gl_FragColor = color;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,
    kr = (a) => Math.pow(2, Math.ceil(Math.log2(Math.max(1, a)))),
    ks = (a) => {
      let b = a.image;
      if (!b) return null;
      let c = b.width,
        d = b.height;
      return "number" != typeof c || "number" != typeof d || c <= 0 || d <= 0
        ? null
        : b;
    },
    kt = (a, b, c = "scroll") => {
      let {
          spawnWidth: d,
          clickSpawnWidth: e,
          positionY: f,
          spawnHeight: g,
          clickSpawnHeight: h,
          scale: i,
          clickScale: j,
          rotationSpeed: k,
          windStrength: l,
          zDepth: m,
          zOffset: n,
          fallSpeed: o,
        } = b,
        p = "click" === c ? h : g,
        q = Math.min(0.5 * Math.max(p, 0), 8),
        r =
          "click" === c
            ? f + (2 * Math.random() - 1) * q
            : f + Math.random() * Math.max(p, 0);
      (a.position.set(
        a.originX + (Math.random() - 0.5) * ("click" === c ? e : d),
        a.originY + r,
        a.originZ + (Math.random() - 0.5) * m + n,
      ),
        (a.startY = a.position.y),
        (a.fallSpeed = o * (0.6 + 0.8 * Math.random())),
        (a.rotation = Math.random() * Math.PI * 2),
        (a.rotationSpeed = (Math.random() - 0.5) * k * 2),
        (a.scale = "click" === c ? j : i),
        (a.windPhase = Math.random() * Math.PI * 2),
        (a.windAmplitude = 0.3 + Math.random() * l),
        (a.dead = !1),
        (a.hasStarted = !0),
        (a.emitAt = 0));
    },
    ku = [],
    kv = (a, b) => {
      if (a <= 0) return 0;
      if (b.size >= a) return Math.floor(Math.random() * a);
      ku.length = 0;
      for (let c = 0; c < a; c++) b.has(c) || ku.push(c);
      return ku[Math.floor(Math.random() * ku.length)];
    },
    kw = (a, b) => {
      let c = b.position.z,
        d = 0,
        e = a.length;
      for (; d < e; ) {
        let b = (d + e) >>> 1;
        a[b].position.z <= c ? (d = b + 1) : (e = b);
      }
      a.push(b);
      for (let b = a.length - 1; b > d; b--) a[b] = a[b - 1];
      a[d] = b;
    },
    kx = (a, b, c = !1) => {
      let d = Array.from(
        {
          length: a,
        },
        () =>
          ((a, b = !1) => ({
            position: new Vector3(),
            startY: 0,
            fallSpeed: 0,
            rotation: 0,
            rotationSpeed: 0,
            scale: 1,
            textureIndex: Math.floor(Math.random() * a),
            windPhase: 0,
            windAmplitude: 0,
            emitAt: 0,
            hasStarted: !0,
            dead: !1,
            isOneShot: b,
            originX: 0,
            originY: 0,
            originZ: 0,
          }))(b, c),
      );
      if (a > 0 && a <= b) {
        let c = ((a) => {
          for (let b = a.length - 1; b > 0; b--) {
            let c = Math.floor(Math.random() * (b + 1));
            [a[b], a[c]] = [a[c], a[b]];
          }
          return a;
        })(
          Array.from(
            {
              length: b,
            },
            (a, b) => b,
          ),
        );
        for (let b = 0; b < a; b++) d[b].textureIndex = c[b];
      }
      return d;
    },
    ky = (a) => {
      let b = a.filter((a) => !a.isOneShot || !a.dead),
        c = b.filter((a) => !a.isOneShot),
        d = b.filter((a) => a.isOneShot);
      return d.length <= 384
        ? b
        : (d.sort((a, b) => b.emitAt - a.emitAt), c.concat(d.slice(0, 384)));
    },
    Stickerlaag = ({
      images: a = stickers,
      particlesPerBurst: b,
      showAtVh: c,
      sectionPosition: d,
      sectionName: e = "footer",
    }) => {
      let f = useRef(null),
        g = useRef(null),
        { camera: j, gl: k } = useThree(),
        l = useRef(new Raycaster()),
        m = useRef(new Vector2()),
        n = useRef(new Plane(new Vector3(0, 0, 1), 0)),
        o = useRef([]),
        p = useRef(!1),
        q = useRef(0),
        r = useRef(0),
        s = useRef(new Set()),
        t = useRef([]),
        u = useRef(new Object3D()),
        v = useRef(new Vector3()),
        w = useRef(!1),
        x = useRef(!1),
        y = useSmal(),
        z = useMemo(
          () => ({
            ...ko,
            particleCount: Math.max(1, b ?? a.length),
          }),
          [a.length, b],
        ),
        A = useTexturen(a),
        B = useMemo(() => (Array.isArray(A) ? A : [A]), [A]),
        C = useMemo(() => B.length > 0 && B.every((a) => !!ks(a)), [B]),
        D = useMemo(
          () =>
            C
              ? ((a) => {
                  let b = a.map(ks);
                  if (b.some((a) => !a)) return null;
                  let c = Math.max(...b.map((a) => a.width)),
                    d = Math.max(...b.map((a) => a.height)),
                    e = Math.ceil(Math.sqrt(b.length)),
                    f = Math.ceil(b.length / e),
                    g = c + 4,
                    h = d + 4,
                    i = kr(e * g),
                    j = kr(f * h),
                    k = document.createElement("canvas");
                  ((k.width = i), (k.height = j));
                  let l = k.getContext("2d");
                  if (!l) return null;
                  l.clearRect(0, 0, i, j);
                  let m = new Float32Array(4 * b.length),
                    n = [];
                  b.forEach((a, b) => {
                    let c = Math.floor(b / e),
                      d = (b % e) * g + 2,
                      f = c * h + 2;
                    l.drawImage(a, d, f, a.width, a.height);
                    let k = 4 * b;
                    ((m[k] = (d + 0.5) / i),
                      (m[k + 1] = 1 - (f + a.height - 0.5) / j),
                      (m[k + 2] = (a.width - 1) / i),
                      (m[k + 3] = (a.height - 1) / j),
                      (n[b] = a.width / a.height));
                  });
                  let o = new CanvasTexture(k);
                  return (
                    (o.colorSpace = SRGBColorSpace),
                    (o.minFilter = LinearFilter),
                    (o.magFilter = LinearFilter),
                    (o.wrapS = ClampToEdgeWrapping),
                    (o.wrapT = ClampToEdgeWrapping),
                    (o.generateMipmaps = !1),
                    (o.needsUpdate = !0),
                    {
                      texture: o,
                      uvRects: m,
                      aspects: n,
                    }
                  );
                })(B)
              : null,
          [C, B],
        );
      useEffect(
        () => () => {
          D?.texture.dispose();
        },
        [D],
      );
      let E = useMemo(() => {
        let a = new PlaneGeometry(2, 2);
        return (
          a.setAttribute(
            "uvRect",
            new InstancedBufferAttribute(new Float32Array(8192), 4),
          ),
          a
        );
      }, []);
      useEffect(
        () => () => {
          E.dispose();
        },
        [E],
      );
      let F = useMemo(
        () =>
          D
            ? new ShaderMaterial({
                uniforms: {
                  map: {
                    value: D.texture,
                  },
                },
                vertexShader: stickerVertex,
                fragmentShader: stickerFragment,
                transparent: !0,
                depthWrite: !1,
                side: FrontSide,
                toneMapped: !1,
              })
            : null,
        [D],
      );
      (useEffect(
        () => () => {
          F?.dispose();
        },
        [F],
      ),
        useEffect(() => {
          if (!D || p.current) return;
          ((p.current = !0), (q.current = 0), (r.current = 0));
          let a = kx(z.particleCount, D.aspects.length, !1);
          for (let b of a) kt(b, z, "scroll");
          o.current = a;
        }, [D, z]));
      let G = useCallback(
          (a) => {
            if (!D) return;
            let b = kx(z.particleCount, D.aspects.length, !0),
              c = 0.05 * Math.random();
            for (let a of b)
              ((a.hasStarted = !1),
                (a.dead = !1),
                (a.emitAt = c),
                (c += 0.04 + 0.04 * Math.random()));
            let d = a.x,
              e = a.y - z.positionY;
            for (let a of b)
              ((a.originX = d),
                (a.originY = e),
                (a.originZ = 0),
                (a.emitAt += q.current));
            o.current = ky(o.current.concat(b));
          },
          [D, z],
        ),
        H = useMemo(() => {
          let a = secties.findSection(d, e);
          return a ? a.y + a.height / 2 - secties.getViewportHeightPx() : 1 / 0;
        }, [d, e]);
      return (
        useFrame((a, b) => {
          let d,
            e = j1;
          if (
            ((w.current = j$(w.current, e, jX.solidEffect)),
            (x.current = j$(x.current, e, jX.refractiveEffect)),
            x.current)
          )
            return;
          let f = g.current;
          if (!f || !D || !p.current) {
            f && ((f.count = 0), (f.visible = !1));
            return;
          }
          let h = Math.min(b, 0.1);
          q.current += h;
          let i = o.current,
            j = q.current,
            k =
              ((d = secties.getScrollTopPx()),
              "number" == typeof H
                ? +(d >= H)
                : !c || c <= 0
                  ? 1
                  : +(d >= secties.getViewportHeightPx() * c)),
            { fallDistance: l, windFrequency: m } = z,
            n = s.current;
          for (let a of (n.clear(), i))
            a.isOneShot || a.dead || !a.hasStarted || n.add(a.textureIndex);
          let v = t.current;
          v.length = 0;
          let y = !1;
          for (let a of i) {
            if (!(a.isOneShot || 1 === k)) continue;
            if (!a.hasStarted)
              if (!(j >= a.emitAt)) continue;
              else (kt(a, z, "click"), (a.hasStarted = !0));
            if (a.dead) {
              a.isOneShot && (y = !0);
              continue;
            }
            a.position.y -= a.fallSpeed * h;
            let b = Math.sin(j * m + a.windPhase) * a.windAmplitude;
            ((a.position.x += b * h), (a.rotation += a.rotationSpeed * h));
            let c = (a.startY - a.position.y) / l,
              d = MathUtils.clamp(c, 0, 1),
              e = 1,
              f = z.enterDurationRatio ?? 0.05;
            if (
              (f > 0 && d < f ? (e = d / f) : d > 0.9 && (e = (1 - d) / 0.1),
              (e = MathUtils.clamp(e, 0, 1)),
              a.position.y < a.startY - l)
            ) {
              if (a.isOneShot) {
                ((a.dead = !0), (y = !0));
                continue;
              }
              let b = a.textureIndex;
              (n.delete(b),
                (a.textureIndex = kv(D.aspects.length, n)),
                (a.emitAt =
                  Math.max(r.current, j) + (0.04 + 0.04 * Math.random())),
                (r.current = a.emitAt),
                (a.hasStarted = !1));
              continue;
            }
            ((a.scale = e), v.length < 96 ? kw(v, a) : v.push(a));
          }
          (y && (o.current = ky(i.filter((a) => !a.isOneShot || !a.dead))),
            v.length > 96 && v.sort((a, b) => a.position.z - b.position.z));
          let A = E.getAttribute("uvRect"),
            B = Math.min(v.length, 2048),
            C = u.current;
          for (let a = 0; a < B; a++) {
            let b = v[a],
              c = D.aspects[b.textureIndex] ?? 1,
              d = (b.isOneShot ? z.clickScale : z.scale) * b.scale,
              e = 4 * b.textureIndex;
            (C.position.copy(b.position),
              C.rotation.set(0, 0, b.rotation),
              C.scale.set(d * c, d, 1),
              C.updateMatrix(),
              f.setMatrixAt(a, C.matrix),
              A.setXYZW(
                a,
                D.uvRects[e],
                D.uvRects[e + 1],
                D.uvRects[e + 2],
                D.uvRects[e + 3],
              ));
          }
          ((f.count = B),
            (f.visible = B > 0),
            (f.instanceMatrix.needsUpdate = !0),
            (A.needsUpdate = !0));
        }),
        useEffect(() => {
          if (y) return;
          let a = k.domElement;
          if (!a) return;
          let b = null,
            c = (a) => {
              a.isPrimary &&
                (("mouse" !== a.pointerType && "pen" !== a.pointerType) ||
                  0 === a.button) &&
                (b = {
                  id: a.pointerId,
                  pointerType: a.pointerType,
                  startX: a.clientX,
                  startY: a.clientY,
                  startAt: a.timeStamp || performance.now(),
                  cancelled: !1,
                });
            },
            d = (a) => {
              if (!b || a.pointerId !== b.id || b.cancelled) return;
              let c = a.clientX - b.startX,
                d = a.clientY - b.startY,
                e = "touch" === b.pointerType ? 10 : 4;
              c * c + d * d > e * e && (b.cancelled = !0);
            },
            e = (c) => {
              let d = b;
              if (
                !d ||
                c.pointerId !== d.id ||
                ((b = null),
                d.cancelled ||
                  (c.timeStamp || performance.now()) - d.startAt > 600)
              )
                return;
              let e = window.getSelection();
              (e && !e.isCollapsed && e.toString().trim().length > 0) ||
                w.current ||
                ((b, c) => {
                  let d = a.getBoundingClientRect(),
                    e = ((b - d.left) / d.width) * 2 - 1,
                    g = -(((c - d.top) / d.height) * 2 - 1),
                    h = l.current,
                    i = m.current;
                  (i.set(e, g), h.setFromCamera(i, j));
                  let k = new Vector3();
                  if (!h.ray.intersectPlane(n.current, k)) return;
                  let o = v.current;
                  (o.copy(k), f.current?.worldToLocal(o), G(o));
                })(c.clientX, c.clientY);
            },
            g = (a) => {
              b && a.pointerId === b.id && (b = null);
            },
            h = {
              capture: !0,
              passive: !0,
            };
          return (
            window.addEventListener("pointerdown", c, h),
            window.addEventListener("pointermove", d, h),
            window.addEventListener("pointerup", e, h),
            window.addEventListener("pointercancel", g, h),
            () => {
              (window.removeEventListener("pointerdown", c, !0),
                window.removeEventListener("pointermove", d, !0),
                window.removeEventListener("pointerup", e, !0),
                window.removeEventListener("pointercancel", g, !0));
            }
          );
        }, [j, k.domElement, y, G]),
        jsx("group", {
          ref: f,
          children:
            D && F
              ? jsx("instancedMesh", {
                  ref: g,
                  args: [E, F, 2048],
                  frustumCulled: !1,
                })
              : null,
        })
      );
    };
  let lichtvolger = () => {
      let a = 4,
        b = 9,
        c = Math.hypot(a, b),
        d = Math.atan2(b, a),
        e = d,
        f = new Raycaster(),
        g = new Vector2(),
        h = new Plane(new Vector3(0, 0, 1), -0),
        i = new Vector3(),
        j = new Vector2(a, b),
        k = d,
        l = () => ({
          x: j.x,
          y: j.y,
        });
      return {
        update: ({ uv: a, inside: b, camera: m, delta: n }) => {
          var o;
          let p;
          (g.set(2 * a.x - 1, 2 * a.y - 1), f.setFromCamera(g, m));
          let q = f.ray.intersectPlane(h, i),
            r = null !== q;
          r && i.copy(q);
          let s = b && r,
            t = -i.x,
            u = -i.y;
          s && t * t + u * u > 1e-6 && (e = Math.atan2(u, t));
          let v = s ? e : d;
          return (
            (p = Math.atan2(Math.sin(v - (o = k)), Math.cos(v - o))),
            (j.x = c * Math.cos((k = o + p * (1 - Math.exp(-6 * n))))),
            (j.y = c * Math.sin(k)),
            l()
          );
        },
        get: l,
        reset: (d = a, e = b) => {
          ((k = Math.atan2(e, d)), j.set(c * Math.cos(k), c * Math.sin(k)));
        },
      };
    },
    glasOpties = {
      glassMaterial: groepInstellingen({
        optics: groepInstellingen(
          {
            refractPower: {
              value: 0.72,
              min: 0,
              max: 1,
              step: 0.01,
              label: "Refract Power",
            },
            chromaticAberration: {
              value: 0.14,
              min: 0,
              max: 1.5,
              step: 0.01,
              label: "Chromatic Aberration",
            },
          },
          {
            collapsed: !0,
          },
        ),
        shading: groepInstellingen(
          {
            specularStrength: {
              value: 1.2,
              min: 0,
              max: 2,
              step: 0.01,
            },
            loop: {
              value: 3,
              min: 1,
              max: 16,
              step: 1,
              label: "Loop Count",
            },
          },
          {
            collapsed: !0,
          },
        ),
        lightSource: groepInstellingen(
          {
            lightZ: {
              value: 0.5,
              min: -20,
              max: 20,
              step: 0.1,
              label: "Light Z",
            },
          },
          {
            collapsed: !0,
          },
        ),
        themeAdaptation: groepInstellingen(
          {
            dark: groepInstellingen({
              darkShininess: {
                value: 100,
                min: 0,
                max: 120,
                step: 0.1,
              },
              darkDiffuseness: {
                value: 0.05,
                min: 0,
                max: 1,
                step: 0.01,
              },
              darkFresnelPower: {
                value: 3,
                min: 0,
                max: 20,
                step: 0.1,
              },
              darkFresnelStrength: {
                value: 0.72,
                min: 0,
                max: 3,
                step: 0.01,
              },
              darkBrightness: {
                value: 0.6,
                min: 0,
                max: 2,
                step: 0.01,
              },
              darkContrast: {
                value: 0.98,
                min: 0,
                max: 2,
                step: 0.01,
              },
              darkGamma: {
                value: 1,
                min: 0,
                max: 2,
                step: 0.01,
              },
              darkSaturation: {
                value: 1.2,
                min: 0.8,
                max: 1.5,
                step: 0.01,
              },
              tint: groepInstellingen({
                darkTintMix: {
                  value: 1,
                  min: 0,
                  max: 1,
                  step: 0.01,
                  label: "Tint Mix",
                },
                darkTintColorA: {
                  value: "#64c3ff",
                  label: "Tint Color A",
                },
                darkTintColorB: {
                  value: "#8e9dc4",
                  label: "Tint Color B",
                },
                darkTintThicknessMinAlpha: {
                  value: 1,
                  min: 0,
                  max: 1,
                  step: 0.01,
                  label: "Tint Min Alpha",
                },
                darkTintThicknessMaxAlpha: {
                  value: 0.4,
                  min: 0,
                  max: 1,
                  step: 0.01,
                  label: "Tint Max Alpha",
                },
              }),
            }),
            light: groepInstellingen({
              lightShininess: {
                value: 120,
                min: 0,
                max: 120,
                step: 0.1,
              },
              lightDiffuseness: {
                value: 0.1,
                min: 0,
                max: 1,
                step: 0.01,
              },
              lightFresnelPower: {
                value: 1,
                min: 0,
                max: 20,
                step: 0.1,
              },
              lightFresnelStrength: {
                value: 0.24,
                min: 0,
                max: 3,
                step: 0.01,
              },
              lightBrightness: {
                value: 0.78,
                min: 0,
                max: 2,
                step: 0.01,
              },
              lightContrast: {
                value: 0.9,
                min: 0,
                max: 2,
                step: 0.01,
              },
              lightGamma: {
                value: 1,
                min: 0,
                max: 2,
                step: 0.01,
              },
              lightSaturation: {
                value: 1.2,
                min: 0.8,
                max: 1.5,
                step: 0.01,
              },
              tint: groepInstellingen({
                lightTintMix: {
                  value: 1,
                  min: 0,
                  max: 1,
                  step: 0.01,
                  label: "Tint Mix",
                },
                lightTintColorA: {
                  value: "#009dff",
                  label: "Tint Color A",
                },
                lightTintColorB: {
                  value: "#ffffff",
                  label: "Tint Color B",
                },
                lightTintThicknessMinAlpha: {
                  value: 1,
                  min: 0,
                  max: 1,
                  step: 0.01,
                  label: "Tint Min Alpha",
                },
                lightTintThicknessMaxAlpha: {
                  value: 0.92,
                  min: 0,
                  max: 1,
                  step: 0.01,
                  label: "Tint Max Alpha",
                },
              }),
            }),
          },
          {
            collapsed: !0,
          },
        ),
        fresnelSide: groepInstellingen(
          {
            fresnelSideDirX: {
              value: -1,
              min: -1,
              max: 1,
              step: 0.01,
            },
            fresnelSideDirY: {
              value: 1,
              min: -1,
              max: 1,
              step: 0.01,
            },
            fresnelSideDirZ: {
              value: -1,
              min: -1,
              max: 1,
              step: 0.01,
            },
          },
          {
            collapsed: !0,
          },
        ),
      }),
    },
    GlasContext = createContext(null),
    Glaslaag = ({
      performancePolicy: a,
      sectionPosition: b,
      glassHostingSectionNames: c,
      children: d,
    }) => {
      let e = instellingenVan(glasOpties),
        { size: f, camera: g, scene: j, gl: k, viewport: l } = useThree(),
        m = useSmal(),
        n = Math.floor(0.5 * f.width * l.dpr),
        o = Math.floor(0.5 * f.height * l.dpr),
        p = useMemo(
          () => new Vector2(f.width, f.height).multiplyScalar(l.dpr).floor(),
          [f.width, f.height, l.dpr],
        ),
        q = useMemo(() => new Vector2(n, o), [n, o]),
        r = useDoelbuffer(n, o, {
          stencilBuffer: !1,
          depthBuffer: !0,
          samples: 0,
        });
      useEffect(() => {
        g.layers.enable(10);
      }, [g]);
      let s = useRef(!1),
        t = useRef(0),
        u = useRef(!0);
      (useEffect(() => {
        t.current = 0;
      }, [f.width, f.height]),
        useFrame(() => {
          let d = a?.mode ?? "none",
            e = a?.drivenByOverlay ?? !1;
          "skip-fbo" === d && e
            ? (s.current = j$(s.current, j1, {
                opaqueThreshold: a?.opaqueThreshold,
                opaqueTolerance: a?.opaqueTolerance,
                hysteresis: a?.hysteresis,
              }))
            : s.current && (s.current = !1);
          let f = secties.anySectionInViewport(b, c);
          if (s.current || !f) {
            u.current = !1;
            return;
          }
          u.current = !0;
          let h = jZ(j1);
          if (t.current++ % j_(h, m) != 0) return;
          let i = g.layers.mask,
            l = k.getRenderTarget(),
            n = k.autoClear;
          (k.setRenderTarget(r),
            k.clear(),
            (g.layers.mask = 1),
            k.render(j, g),
            (g.layers.mask = i),
            k.setRenderTarget(l),
            (k.autoClear = n));
        }, -1));
      let v = useMemo(
        () => ({
          controls: e,
          envMapBase: r.texture,
          screenResolutionPx: p,
          refractionResolutionPx: q,
          glassLayer: 10,
          sceneRefractionActiveRef: u,
        }),
        [e, r.texture, q, p],
      );
      return jsx(GlasContext.Provider, {
        value: v,
        children: d,
      });
    },
    useGlas = () => {
      let a = useContext(GlasContext);
      if (!a)
        throw Error(
          "useGlassSystem must be used within GlassMaterialControlsProvider",
        );
      return a;
    },
    lD = (a, b) => {
      let c = "dark" === b;
      return {
        refractPower: a.refractPower,
        chromaticAberration: a.chromaticAberration,
        diffuseness: c ? a.darkDiffuseness : a.lightDiffuseness,
        shininess: c ? a.darkShininess : a.lightShininess,
        fresnelPower: c ? a.darkFresnelPower : a.lightFresnelPower,
        saturation: c ? a.darkSaturation : a.lightSaturation,
        brightness: c ? a.darkBrightness : a.lightBrightness,
        contrast: c ? a.darkContrast : a.lightContrast,
        gamma: c ? a.darkGamma : a.lightGamma,
        specularStrength: a.specularStrength,
        fresnelStrength: c ? a.darkFresnelStrength : a.lightFresnelStrength,
        fresnelSideDir: [
          a.fresnelSideDirX,
          a.fresnelSideDirY,
          a.fresnelSideDirZ,
        ],
        tintMix: c ? a.darkTintMix : a.lightTintMix,
        tintColorA: c ? a.darkTintColorA : a.lightTintColorA,
        tintColorB: c ? a.darkTintColorB : a.lightTintColorB,
        tintThicknessMinAlpha: c
          ? a.darkTintThicknessMinAlpha
          : a.lightTintThicknessMinAlpha,
        tintThicknessMaxAlpha: c
          ? a.darkTintThicknessMaxAlpha
          : a.lightTintThicknessMaxAlpha,
        loop: a.loop,
      };
    };
  function lE(a) {
    a.computeBoundingBox();
    let b = a.boundingBox;
    if (!b) return;
    let c = (b.min.x + b.max.x) / 2,
      d = (b.min.y + b.max.y) / 2,
      e = (b.min.z + b.max.z) / 2;
    Math.abs(c) + Math.abs(d) + Math.abs(e) < 1e-8 ||
      (a.translate(-c, -d, -e), a.computeBoundingSphere());
  }
  let lF = (a) => {
      let b = new Color(a),
        c = 1,
        d = a.trim();
      if (d.startsWith("#")) {
        if (9 === d.length) c = parseInt(d.slice(7, 9), 16) / 255;
        else if (5 === d.length) {
          let a = d.slice(4, 5);
          c = parseInt(a + a, 16) / 255;
        }
      } else {
        let a = d.match(/^rgba?\(([^)]+)\)$/i);
        if (a) {
          let b = a[1].split(",").map((a) => a.trim());
          if (4 === b.length) {
            let a = parseFloat(b[3]);
            Number.isNaN(a) || (c = Math.min(Math.max(a, 0), 1));
          }
        }
      }
      return {
        color: b,
        alpha: c,
      };
    },
    Glasmodel = ({
      model: a,
      modelPosition: b = [0, 0, 0],
      rotationAxisTilt: c = [0, 0, 0],
      rotation: d = [0, 0, 0],
      beforeRotation: e,
      afterRotation: f,
      scale: g = 1,
      floatingMotion: j = !0,
      onReady: k,
      tintEnabled: l = !1,
      scrollSyncFactor: m = 1,
      sectionPosition: n,
      sectionName: o = "footer",
      tingColor: p,
    }) => {
      let q,
        { resolvedTheme: r } = useThemeMode(),
        {
          controls: s,
          envMapBase: t,
          screenResolutionPx: u,
          glassLayer: v,
          sceneRefractionActiveRef: w,
        } = useGlas(),
        x = useMemo(() => lD(s, r), [s, r]),
        y = useMemo(() => {
          let a = "dark" === r,
            b = x.tintColorA,
            c = x.tintColorB;
          return p
            ? {
                tintColorA: a ? p[2] || b : p[0] || b,
                tintColorB: a ? p[3] || c : p[1] || c,
              }
            : {
                tintColorA: b,
                tintColorB: c,
              };
        }, [r, x.tintColorA, x.tintColorB, p]),
        { lightZ: z } = s,
        { uv: A, insideRef: B } = usePointer(),
        C = useRef(null),
        D = useRef(null),
        E = useRef(null),
        F = useRef(null),
        G = useRef(null),
        H = useRef(!1),
        I = useRef(0),
        J = useSmal(),
        K = useMemo(() => lichtvolger(), []),
        L = useMemo(() => new Vector3(), []),
        M = j && !J,
        { getFloatOffset: N } = ((a = !0) => {
          let b = useMemo(() => 1, []);
          return {
            getFloatOffset: (c) =>
              a ? (0.18 * Math.sin(1.2 * c) + 0.06 * Math.sin(0.6 * c)) * b : 0,
            amplitudeFactor: b,
          };
        })(M),
        O = useMemo(() => secties.findSection(n, o), [n, o]),
        P = e ?? d,
        Q = useCallback((a) => MathUtils.degToRad(a), []),
        R = useMemo(() => [Q(P[0]), Q(P[1]), Q(P[2])], [P, Q]),
        S = useMemo(() => [Q(d[0]), Q(d[1]), Q(d[2])], [d, Q]),
        T = useMemo(() => (f ? [Q(f[0]), Q(f[1]), Q(f[2])] : null), [f, Q]),
        U = useMemo(() => [Q(c[0]), Q(c[1]), Q(c[2])], [c, Q]),
        V = useMemo(() => [-U[0], -U[1], -U[2]], [U]),
        W =
          ((q = lv(a)),
          useMemo(() => {
            if (!q) return null;
            q.scene.updateMatrixWorld(!0);
            let a = [];
            if (
              (q.scene.traverse((b) => {
                if (b instanceof Mesh && b.geometry) {
                  let c = b.geometry.clone();
                  (c.applyMatrix4(b.matrixWorld), a.push(c));
                }
              }),
              0 === a.length)
            )
              return null;
            try {
              let b = lw(a, !0);
              return (lE(b), b);
            } catch {
              let b = a[0];
              return (lE(b), b);
            }
          }, [q])),
        X = useMemo(() => {
          if (!W) return [0, 1];
          W.boundingBox || W.computeBoundingBox();
          let a = W.boundingBox;
          if (!a) return [0, 1];
          let b = a.min.y,
            c = a.max.y;
          return 1e-6 > Math.abs(c - b) ? [b, b + 1] : [b, c];
        }, [W]),
        Y = useMemo(
          () =>
            ((a = {}) => ({
              uTexture: {
                value: null,
              },
              uIorR: {
                value: 1.15,
              },
              uIorY: {
                value: 1.16,
              },
              uIorG: {
                value: 1.18,
              },
              uIorC: {
                value: 1.22,
              },
              uIorB: {
                value: 1.22,
              },
              uIorP: {
                value: 1.22,
              },
              uRefractPower: {
                value: 0.24,
              },
              uChromaticAberration: {
                value: 0.24,
              },
              uSaturation: {
                value: 1,
              },
              uShininess: {
                value: 40,
              },
              uDiffuseness: {
                value: 0.1,
              },
              uFresnelPower: {
                value: 6,
              },
              uBrightness: {
                value: 1,
              },
              uContrast: {
                value: 1,
              },
              uGamma: {
                value: 1,
              },
              uSpecularStrength: {
                value: 1.2,
              },
              uFresnelStrength: {
                value: 1,
              },
              uFresnelSideDir: {
                value: new Vector3(-1, 0.3, 1),
              },
              uTintColorA: {
                value: new Vector4(1, 1, 1, 1),
              },
              uTintColorB: {
                value: new Vector4(1, 1, 1, 1),
              },
              uTintLocalYRange: {
                value: new Vector2(0, 1),
              },
              uTintEnabled: {
                value: 0,
              },
              uTintMix: {
                value: 0.8,
              },
              uTintThicknessMinAlpha: {
                value: 0.35,
              },
              uTintThicknessMaxAlpha: {
                value: 1,
              },
              uDark: {
                value: 0,
              },
              uLoop: {
                value: 6,
              },
              uSceneRefractionEnabled: {
                value: 1,
              },
              uRgbRefraction: {
                value: 0,
              },
              uLight: {
                value: new Vector3(4, 9, 0.5),
              },
              uScreenResolutionPx: {
                value: new Vector2(),
              },
              ...a,
            }))(),
          [],
        );
      (useLayoutEffect(() => {
        C.current && C.current.layers.set(v);
      }, [W, v]),
        useLayoutEffect(() => {
          let a = D.current?.uniforms;
          if (!a) return;
          ((a.uTexture.value = t),
            (a.uRefractPower.value = x.refractPower),
            (a.uChromaticAberration.value = x.chromaticAberration),
            (a.uDiffuseness.value = x.diffuseness),
            (a.uShininess.value = x.shininess),
            (a.uFresnelPower.value = x.fresnelPower),
            (a.uSaturation.value = x.saturation),
            (a.uBrightness.value = x.brightness),
            (a.uContrast.value = x.contrast),
            (a.uGamma.value = x.gamma),
            (a.uSpecularStrength.value = x.specularStrength),
            (a.uFresnelStrength.value = x.fresnelStrength),
            a.uFresnelSideDir.value.set(...x.fresnelSideDir),
            (a.uTintMix.value = x.tintMix));
          let b = J ? Math.min(x.loop, 2) : x.loop;
          ((a.uLoop.value = b), (a.uRgbRefraction.value = +(b <= 3)));
          let { color: c, alpha: d } = lF(y.tintColorA),
            { color: e, alpha: f } = lF(y.tintColorB);
          (a.uTintColorA.value.set(c.r, c.g, c.b, d),
            a.uTintColorB.value.set(e.r, e.g, e.b, f),
            a.uTintLocalYRange.value.set(X[0], X[1]),
            (a.uTintThicknessMinAlpha.value = x.tintThicknessMinAlpha),
            (a.uTintThicknessMaxAlpha.value = x.tintThicknessMaxAlpha),
            (a.uTintEnabled.value = +!!l),
            (a.uDark.value = +("dark" === r)));
        }, [x, y, l, t, r, X, J]),
        useEffect(() => {
          let a = D.current?.uniforms;
          a && a.uScreenResolutionPx.value.set(u.x, u.y);
        }, [u]));
      let Z = useCallback(() => {
          if (!O) return "banner" === o;
          let a = secties.getViewportHeightPx(),
            b = secties.getScrollTopPx();
          return secties.isSectionInViewport(O, b, a);
        }, [O, o]),
        $ = useCallback(() => {
          if (!O)
            return {
              entry: 1,
              after: +!!f,
            };
          let a = secties.getViewportHeightPx(),
            b = secties.getScrollTopPx();
          if (a <= 0)
            return {
              entry: 1,
              after: +!!f,
            };
          let c = b + a,
            { topDocY: d } = secties.readSectionContentLayout(O),
            e = (c - d) / (c - b);
          return {
            entry: MathUtils.clamp(e, 0, 1),
            after: MathUtils.clamp(e - 1, 0, 1),
          };
        }, [f, O]);
      return (useFrame(() => {
        let a = D.current?.uniforms;
        a && (a.uSceneRefractionEnabled.value = +!!w.current);
      }, 0),
      useFrame((a, c) => {
        let { camera: d } = a,
          e = Z();
        if (
          (E.current &&
            G.current !== e &&
            ((G.current = e), (E.current.visible = e)),
          k &&
            !H.current &&
            ((I.current += 1), I.current >= 5 && ((H.current = !0), k())),
          !e)
        )
          return;
        if (E.current && O) {
          let c = b[2],
            e = a.viewport.getCurrentViewport(d, L.set(0, 0, c)).height,
            f = secties.scrollSyncedWorldYFromAnchorDocY({
              anchorDocY: secties.getSectionContentCenterDocY(O),
              scrollTopPx: secties.getScrollTopPx(),
              viewportHeightPx: secties.getViewportHeightPx(),
              viewportWorldHeight: e,
              scrollSyncFactor: m,
            }),
            g = M ? N(a.clock.getElapsedTime()) : 0;
          E.current.position.y = f + b[1] + g;
        }
        if (F.current) {
          let { entry: a, after: b } = $(),
            d = MathUtils.lerp(R[0], S[0], a),
            e = MathUtils.lerp(R[1], S[1], a),
            f = MathUtils.lerp(R[2], S[2], a);
          (T &&
            ((d = MathUtils.lerp(d, T[0], b)),
            (e = MathUtils.lerp(e, T[1], b)),
            (f = MathUtils.lerp(f, T[2], b))),
            (F.current.rotation.x = MathUtils.damp(
              F.current.rotation.x,
              d,
              6,
              c,
            )),
            (F.current.rotation.y = MathUtils.damp(
              F.current.rotation.y,
              e,
              6,
              c,
            )),
            (F.current.rotation.z = MathUtils.damp(
              F.current.rotation.z,
              f,
              6,
              c,
            )));
        }
        let { x: f, y: g } = K.update({
            uv: A,
            inside: B.current && !J,
            camera: d,
            delta: c,
          }),
          h = D.current?.uniforms;
        h && h.uLight.value.set(f, g, z);
      }, -2),
      W)
        ? jsx("group", {
            ref: E,
            visible: !1,
            position: b,
            children: jsx("group", {
              rotation: U,
              children: jsx("group", {
                ref: F,
                rotation: R,
                children: jsx("group", {
                  rotation: V,
                  children: jsx("mesh", {
                    ref: C,
                    geometry: W,
                    scale: [g, g, g],
                    children: jsx("shaderMaterial", {
                      ref: D,
                      vertexShader:
                        "varying vec3 worldNormal;\nvarying vec3 eyeVector;\nvarying float modelLocalY;\n\nvoid main() {\n  vec4 worldPos = modelMatrix * vec4(position, 1.0);\n  vec4 mvPosition = viewMatrix * worldPos;\n\n  gl_Position = projectionMatrix * mvPosition;\n\n  // vec3 transformedNormal = modelMatrix * normal;\n  worldNormal = normalize(modelMatrix * vec4(normal, 0.0)).xyz;\n  eyeVector = normalize(worldPos.xyz - cameraPosition);\n  modelLocalY = position.y;\n}",
                      fragmentShader:
                        "uniform float uIorR;\nuniform float uIorY;\nuniform float uIorG;\nuniform float uIorC;\nuniform float uIorB;\nuniform float uIorP;\n\nuniform float uSaturation;\nuniform float uChromaticAberration;\nuniform float uRefractPower;\nuniform float uFresnelPower;\nuniform float uShininess;\nuniform float uDiffuseness;\nuniform vec3 uLight;\n// New tone controls\nuniform float uBrightness;      // scales base refracted color\nuniform float uContrast;        // adjusts contrast around 0.5\nuniform float uGamma;           // gamma correction (1.0 = neutral)\nuniform float uSpecularStrength;// scales specular contribution\nuniform float uFresnelStrength; // scales fresnel contribution\nuniform vec3 uFresnelSideDir;   // fresnel side direction (world space)\n\n// Tint controls for colored glass effect\nuniform vec4 uTintColorA;      // gradient color A (rgb) + alpha\nuniform vec4 uTintColorB;      // gradient color B (rgb) + alpha\nuniform vec2 uTintLocalYRange; // model local y min/max for vertical gradient normalization\nuniform float uTintEnabled;   // 0.0 = off, 1.0 = on\nuniform float uTintMix;       // blend amount [0,1]\nuniform float uTintThicknessMinAlpha; // min alpha at grazing angles [0,1]\nuniform float uTintThicknessMaxAlpha; // max alpha at facing angles [0,1]\n\nuniform vec2 uScreenResolutionPx;\nuniform sampler2D uTexture;\n// 1.0：多采样折射；0.0：单次采样（FBO skip 时省算力，遮罩全屏时几乎不可见）\nuniform float uSceneRefractionEnabled;\n// 1.0：每 loop 三次 texture2D（RGB）；0.0：六通道光谱路径\nuniform float uRgbRefraction;\n\n// 0.0 = Beer-Lambert transmission, 1.0 = Hard Light duotone mix\nuniform float uDark;\n\nvarying vec3 worldNormal;\nvarying vec3 eyeVector;\nvarying float modelLocalY;\n\nfloat random(vec2 p){\n  return fract(sin(dot(p.xy ,vec2(12.9898,78.233))) * 43758.5453);\n}\n\nvec3 sat(vec3 rgb, float adjustment) {\n  const vec3 W = vec3(0.2125, 0.7154, 0.0721);\n  vec3 intensity = vec3(dot(rgb, W));\n  return mix(intensity, rgb, adjustment);\n}\n\nfloat fresnel(vec3 eyeDir, vec3 normal, float power) {\n  float fresnelFactor = abs(dot(eyeDir, normal));\n  float inversefresnelFactor = 1.0 - fresnelFactor;\n  return pow(inversefresnelFactor, power);\n}\n\nfloat specular(vec3 light, vec3 normal, vec3 eyeDir, float shininess, float diffuseness) {\n  vec3 lightVector = normalize(-light);\n  vec3 halfVector = normalize(eyeDir + lightVector);\n\n  float NdotL = dot(normal, lightVector);\n  float NdotH = abs(dot(normal, halfVector));\n  float kDiffuse = max(0.0, NdotL);\n\n  float kSpecular = pow(NdotH, shininess);\n  // 可选：使用 smoothstep 进一步柔化高光边缘\n  // kSpecular = smoothstep(0.0, 1.0, kSpecular);\n  return kSpecular + kDiffuse * diffuseness;\n}\n\nuniform int uLoop;\n\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uScreenResolutionPx.xy;\n  // 确保法线归一化，这对平滑高光至关重要\n  vec3 normal = normalize(worldNormal);\n  vec3 eyeDir = normalize(eyeVector);\n  vec3 color;\n\n  if (uSceneRefractionEnabled > 0.5) {\n    color = vec3(0.0);\n\n    float noiseIntensity = 0.025;\n    float noise = random(uv) * noiseIntensity;\n\n    if (uRgbRefraction > 0.5) {\n      vec3 refractVecR = refract(eyeDir, normal, (1.0 / uIorR));\n      vec3 refractVecG = refract(eyeDir, normal, (1.0 / uIorG));\n      vec3 refractVecB = refract(eyeDir, normal, (1.0 / uIorB));\n\n      for (int i = 0; i < uLoop; i++) {\n        float slide = float(i) / float(uLoop) * 0.1 + noise;\n        float offset = (uRefractPower + slide) * uChromaticAberration;\n\n        color.r += texture2D(uTexture, uv + refractVecR.xy * offset).r;\n        color.g += texture2D(uTexture, uv + refractVecG.xy * offset).g;\n        color.b += texture2D(uTexture, uv + refractVecB.xy * offset).b;\n      }\n    } else {\n      vec3 refractVecR = refract(eyeDir, normal, (1.0 / uIorR));\n      vec3 refractVecY = refract(eyeDir, normal, (1.0 / uIorY));\n      vec3 refractVecG = refract(eyeDir, normal, (1.0 / uIorG));\n      vec3 refractVecC = refract(eyeDir, normal, (1.0 / uIorC));\n      vec3 refractVecB = refract(eyeDir, normal, (1.0 / uIorB));\n      vec3 refractVecP = refract(eyeDir, normal, (1.0 / uIorP));\n\n      for (int i = 0; i < uLoop; i++) {\n        float slide = float(i) / float(uLoop) * 0.1 + noise;\n\n        float offsetR = (uRefractPower + slide * 1.0) * uChromaticAberration;\n        float offsetY = (uRefractPower + slide * 1.0) * uChromaticAberration;\n        float offsetG = (uRefractPower + slide * 2.0) * uChromaticAberration;\n        float offsetC = (uRefractPower + slide * 2.5) * uChromaticAberration;\n        float offsetB = (uRefractPower + slide * 3.0) * uChromaticAberration;\n        float offsetP = (uRefractPower + slide * 1.0) * uChromaticAberration;\n\n        float r = texture2D(uTexture, uv + refractVecR.xy * offsetR).x * 0.5;\n\n        vec3 ySample = texture2D(uTexture, uv + refractVecY.xy * offsetY).xyz;\n        float y = (ySample.x * 2.0 + ySample.y * 2.0 - ySample.z) / 6.0;\n\n        float g = texture2D(uTexture, uv + refractVecG.xy * offsetG).y * 0.5;\n\n        vec3 cSample = texture2D(uTexture, uv + refractVecC.xy * offsetC).xyz;\n        float c = (cSample.y * 2.0 + cSample.z * 2.0 - cSample.x) / 6.0;\n\n        float b = texture2D(uTexture, uv + refractVecB.xy * offsetB).z * 0.5;\n\n        vec3 pSample = texture2D(uTexture, uv + refractVecP.xy * offsetP).xyz;\n        float p = (pSample.z * 2.0 + pSample.x * 2.0 - pSample.y) / 6.0;\n\n        float R = r + (2.0 * p + 2.0 * y - c) / 3.0;\n        float G = g + (2.0 * y + 2.0 * c - p) / 3.0;\n        float B = b + (2.0 * c + 2.0 * p - y) / 3.0;\n\n        color.r += R;\n        color.g += G;\n        color.b += B;\n      }\n    }\n\n    color /= float(uLoop);\n  } else {\n    color = texture2D(uTexture, uv).rgb;\n  }\n\n  color = sat(color, uSaturation);\n\n  // Tone adjustments to counter light/dark inversion\n  color *= uBrightness;\n  color = (color - 0.5) * uContrast + 0.5;\n  // prevent division by zero; apply gamma correction\n  float invGamma = 1.0 / max(uGamma, 0.0001);\n  color = pow(max(color, 0.0), vec3(invGamma));\n\n  // 有色玻璃透射/混合：保持原计算逻辑不变\n  // uDark = 0 -> Beer-Lambert\n  // uDark = 1 -> Hard Light\n  float mode = clamp(uDark, 0.0, 1.0);\n\n  // --- Beer-Lambert (原逻辑) ---\n  float localYMin = uTintLocalYRange.x;\n  float localYMax = uTintLocalYRange.y;\n  float localYDenominator = max(localYMax - localYMin, 1e-5);\n  float tintGradientFactor = clamp((modelLocalY - localYMin) / localYDenominator, 0.0, 1.0);\n  vec4 tintColorGradient = mix(uTintColorB, uTintColorA, tintGradientFactor);\n\n  float ndotv = abs(dot(normal, eyeDir));\n  float thicknessMask = clamp(1.0 - ndotv, 0.0, 1.0);\n  float tintAlpha = clamp(tintColorGradient.a, 0.0, 1.0);\n  float minAlpha = clamp(uTintThicknessMinAlpha, 0.0, 1.0);\n  float maxAlpha = clamp(uTintThicknessMaxAlpha, 0.0, 1.0);\n  tintAlpha *= mix(maxAlpha, minAlpha, thicknessMask);\n\n  float tintK_beer = clamp(uTintEnabled, 0.0, 1.0) * tintAlpha;\n  vec3 tintColorClamped = clamp(tintColorGradient.rgb, 0.001, 1.0);\n  float thickness = clamp(uTintMix, 0.01, 3.0);\n  vec3 transmittance = pow(tintColorClamped, vec3(thickness));\n  vec3 beerColor = mix(color, color * transmittance, tintK_beer);\n\n  // --- Hard Light (原逻辑) ---\n  float tintK_hard = clamp(uTintEnabled, 0.0, 1.0) * clamp(uTintMix, 0.0, 1.0) * tintAlpha;\n  vec3 baseClamped = clamp(color, 0.0, 1.0);\n  vec3 blendClamped = clamp(tintColorGradient.rgb, 0.0, 1.0);\n  vec3 h = step(vec3(0.5), blendClamped);\n  vec3 hard = mix(2.0 * baseClamped * blendClamped,\n                  1.0 - 2.0 * (1.0 - blendClamped) * (1.0 - baseClamped),\n                  h);\n  vec3 hardColor = mix(color, hard, tintK_hard);\n\n  color = mix(beerColor, hardColor, mode);\n\n  // Specular\n  float specularLight = specular(uLight, normal, eyeDir, uShininess, uDiffuseness);\n  color += specularLight * uSpecularStrength;\n\n  // Fresnel\n  float f = fresnel(eyeDir, normal, uFresnelPower);\n  float sideDot = dot(normal, normalize(uFresnelSideDir));\n  float sideMask = smoothstep(-0.5, 0.5, sideDot);\n  color.rgb += f * sideMask * vec3(uFresnelStrength);\n\n  gl_FragColor = vec4(color, 1.0);\n  #include <tonemapping_fragment>\n  #include <colorspace_fragment>\n}\n",
                      uniforms: Y,
                      toneMapped: !1,
                      transparent: !0,
                    }),
                  }),
                }),
              }),
            }),
          })
        : null;
    };
  let lI = "#009dff",
    lJ = "#009dff",
    lK = "#64c3ff",
    lL = [0, 0, 45];
  function lM(a) {
    a.computeBoundingBox();
    let b = a.boundingBox;
    if (!b) return;
    let c = (b.min.x + b.max.x) / 2,
      d = (b.min.y + b.max.y) / 2,
      e = (b.min.z + b.max.z) / 2;
    Math.abs(c) + Math.abs(d) + Math.abs(e) < 1e-8 ||
      (a.translate(-c, -d, -e), a.computeBoundingSphere());
  }
  function RuimteCursor({
    model: a = "/model/cursor.glb",
    targetRef: b,
    getTargetRect: c,
    refMarginPx: d = 120,
    accentColor: e = lI,
    stripeColorA: f = lJ,
    stripeColorB: g = lK,
    restScale: j = 0.1,
    scaleSmoothing: k = 32,
    maxScale: l,
    autoPeakPadding: m = 1.64,
    modelPosition: n = [0, 0, 0],
    rotationAxisTilt: o = lL,
    scaleSpinDegrees: p = 360,
  }) {
    let q,
      r,
      s =
        ((q = lv(a)),
        (r = useMemo(() => {
          q.scene.updateMatrixWorld(!0);
          let a = [];
          if (
            (q.scene.traverse((b) => {
              if (b instanceof Mesh && b.geometry) {
                let c = b.geometry.clone();
                (c.applyMatrix4(b.matrixWorld), a.push(c));
              }
            }),
            0 === a.length)
          )
            return null;
          try {
            let b = lw(a, !0);
            return (lM(b), b);
          } catch {
            let b = a[0];
            return (lM(b), b);
          }
        }, [q])),
        useEffect(
          () => () => {
            r?.dispose();
          },
          [r],
        ),
        r),
      t = useRef(null),
      u = useRef(null),
      v = useRef(null),
      w = useRef(null),
      { size: x, gl: y, camera: z } = useThree(),
      { uv: A, insideRef: B } = usePointer(),
      { resolvedTheme: C } = useThemeMode(),
      { controls: D } = useGlas(),
      E = useMemo(() => lD(D, C), [D, C]),
      F = useSmal(),
      G = useMemo(() => lichtvolger(), []),
      H = useMemo(() => new Vector3(), []),
      I = useRef(j),
      J = useRef(!1),
      K = useRef(null),
      L = useRef(null),
      M = useRef({
        top: 0,
        left: 0,
      }),
      N = useRef(0),
      O = useRef("");
    useEffect(() => {
      let a = () => {
        ((K.current = null), (L.current = null), (O.current = ""));
      };
      (window.addEventListener("resize", a),
        window.addEventListener("orientationchange", a));
      let b = window.visualViewport;
      b?.addEventListener("resize", a);
      let c = null;
      if ("u" > typeof ResizeObserver) {
        (c = new ResizeObserver(a)).observe(y.domElement);
        let b = y.domElement.parentElement;
        b && c.observe(b);
      }
      return () => {
        (window.removeEventListener("resize", a),
          window.removeEventListener("orientationchange", a),
          b?.removeEventListener("resize", a),
          c?.disconnect());
      };
    }, [y]);
    let P = useMemo(
        () =>
          s
            ? (s.computeBoundingSphere(),
              {
                radius: Math.max(s.boundingSphere?.radius ?? 1, 1e-4),
              })
            : null,
        [s],
      ),
      Q = useCallback((a) => MathUtils.degToRad(a), []),
      R = useMemo(() => [Q(o[0]), Q(o[1]), Q(o[2])], [o, Q]),
      S = useMemo(() => [-R[0], -R[1], -R[2]], [R]),
      T = useMemo(() => MathUtils.degToRad(p), [p]),
      U = useMemo(
        () => ({
          iResolution: {
            value: new Vector3(1, 1, 1),
          },
          iTime: {
            value: 0,
          },
          uScrollDuration: {
            value: 2,
          },
          uOpacity: {
            value: 1,
          },
          uAccentColor: {
            value: new Color(lI),
          },
          uStripeColorA: {
            value: new Color(lJ),
          },
          uStripeColorB: {
            value: new Color(lK),
          },
          uStripeReveal: {
            value: 0,
          },
          uLight: {
            value: new Vector3(4, 9, 0.5),
          },
          uShininess: {
            value: 40,
          },
          uDiffuseness: {
            value: 0.1,
          },
          uSpecularStrength: {
            value: 1.2,
          },
          uFresnelPower: {
            value: 6,
          },
          uFresnelStrength: {
            value: 1,
          },
          uFresnelSideDir: {
            value: new Vector3(-1, 0.3, 1),
          },
        }),
        [],
      );
    return (useLayoutEffect(() => {
      let a = w.current?.uniforms;
      a &&
        ((a.uDiffuseness.value = E.diffuseness),
        (a.uShininess.value = E.shininess),
        (a.uFresnelPower.value = E.fresnelPower),
        (a.uSpecularStrength.value = E.specularStrength),
        (a.uFresnelStrength.value = E.fresnelStrength),
        a.uFresnelSideDir.value.set(...E.fresnelSideDir));
    }, [E]),
    useEffect(() => {
      let a = w.current?.uniforms;
      a &&
        (a.uAccentColor.value.set(e),
        a.uStripeColorA.value.set(f),
        a.uStripeColorB.value.set(g));
    }, [e, f, g]),
    useEffect(() => () => schaal.reset(), []),
    useFrame((a, e) => {
      var f, g, h, i;
      let o,
        p,
        q,
        r,
        s,
        C,
        E,
        Q,
        R,
        S,
        U = t.current,
        V = v.current,
        W = w.current?.uniforms;
      if (!U || !V || !P || !W) return;
      let [X, Y, Z] = n,
        $ = Math.max(1, y.getPixelRatio()),
        _ = y.domElement.getBoundingClientRect(),
        aa = window.visualViewport ? window.visualViewport : null,
        ab = [
          Math.round(_.top),
          Math.round(_.left),
          Math.round(_.width),
          Math.round(_.height),
          $,
          Math.round(x.width),
          Math.round(x.height),
          aa ? Math.round(100 * aa.height) / 100 : -1,
          aa ? Math.round(100 * aa.offsetTop) / 100 : -1,
          aa ? Math.round(1e3 * aa.scale) / 1e3 : -1,
        ].join("|");
      (ab !== O.current &&
        ((O.current = ab), (L.current = null), (K.current = null)),
        L.current ||
          ((f = x.height),
          (q = Math.max(
            1,
            (p = y.domElement.getBoundingClientRect()).height > 0
              ? p.height
              : f,
          )),
          (r = p.height > 0 ? p.top : 0),
          (s = p.height > 0 ? p.bottom : r + q),
          (L.current = {
            cssH: q,
            topY: r,
            bottomY: s,
          })));
      let { cssH: ac, topY: ad, bottomY: ae } = L.current,
        af = Math.max(1, x.width),
        ag = b.current,
        ah = secties.getScrollTopPx(),
        ai = secties.getScrollLeftPx(),
        aj = null;
      if (ag) {
        let a = N.current++;
        if (K.current && a % 12 != 0) {
          let a = ah - M.current.top,
            b = ai - M.current.left;
          if (
            ((M.current.top = ah),
            (M.current.left = ai),
            (0 !== a || 0 !== b) && K.current)
          ) {
            let c = K.current;
            ((c.top -= a), (c.bottom -= a), (c.left -= b), (c.right -= b));
          }
        } else {
          let a;
          ((K.current = {
            left: (a = ag.getBoundingClientRect()).left,
            top: a.top,
            width: a.width,
            height: a.height,
            right: a.right,
            bottom: a.bottom,
          }),
            (M.current = {
              top: ah,
              left: ai,
            }));
        }
        aj = K.current;
      } else ((K.current = null), (aj = c()));
      if (!(ag && aj && aj.width > 0 && aj.height > 0) || !aj) {
        ((U.visible = !1), schaal.reset());
        return;
      }
      let ak = Math.max(2 * d, 480),
        al = ad + 0.5 * ac,
        am = a.viewport.getCurrentViewport(z, H.set(X, Y, Z)),
        an =
          ((g = aj),
          (C = Math.max(1, ac)),
          (Q = Math.min(ae, (E = al + d - g.height) + C)),
          {
            shrinkT:
              g.top <= E
                ? 1
                : g.top >= Q
                  ? 0
                  : 1 - MathUtils.smoothstep(g.top, E, Q),
            beforeShrink: g.top > Q,
            shrinking: g.top <= Q && g.top > E,
          }),
        ao = Math.min(
          0.35 * ac,
          ((P.radius * j * ac) / Math.max(am.height, 1e-4)) * 0.45,
        ),
        ap = aj.bottom < -ao,
        aq = aj.top < ae + ak && aj.bottom > -(6 * d) && !ap;
      if (((U.visible = aq), !aq)) return void schaal.reset();
      let ar = Math.max(1, x.height);
      (W.iResolution.value.set(af * $, ar * $, 1),
        (W.iTime.value =
          ((R = Math.max(1, ae - -(h = aj).height)),
          2 * MathUtils.clamp((ae - h.top) / R, 0, 1))));
      let as = MathUtils.smoothstep(
          ((i = aj),
          (S = Math.max(1, ac)),
          MathUtils.clamp((al - (i.top + d)) / S, 0, 1)),
          0,
          1,
        ),
        at = aj.top + d,
        au = aj.bottom - d,
        av =
          ((an.beforeShrink
            ? Math.max(al, at)
            : an.shrinking
              ? al
              : Math.min(al, au)) -
            ad) /
          ac;
      U.position.set(X, (0.5 - av) * am.height + Y, Z);
      let aw = (Math.hypot(am.width, am.height) * m) / P.radius,
        ax = l ?? aw,
        ay = MathUtils.lerp(j, ax, as),
        az = an.beforeShrink
          ? ay
          : an.shrinking
            ? MathUtils.lerp(ay, j, an.shrinkT)
            : j;
      (k <= 0
        ? ((o = az), (I.current = az))
        : J.current
          ? ((I.current = MathUtils.damp(I.current, az, k, e)), (o = I.current))
          : ((J.current = !0), (o = az), (I.current = az)),
        V.scale.setScalar(o));
      let aA = Math.max(ax - j, 1e-6),
        aB = MathUtils.clamp((o - j) / aA, 0, 1);
      ((W.uStripeReveal.value = aB), schaal.setDampedScaleT(aB));
      let aC = 0;
      an.shrinking
        ? (aC = T + MathUtils.clamp((an.shrinkT - 0.6) / 0.4, 0, 1) * T)
        : an.beforeShrink && (aC = MathUtils.clamp(aB / 0.4, 0, 1) * T);
      let aD = u.current;
      aD && ((aD.rotation.x = 0), (aD.rotation.y = aC), (aD.rotation.z = 0));
      let { x: aE, y: aF } = G.update({
        uv: A,
        inside: B.current && !F,
        camera: z,
        delta: e,
      });
      W.uLight.value.set(aE, aF, D.lightZ);
    }, -2),
    s)
      ? jsx("group", {
          ref: t,
          visible: !1,
          children: jsx("group", {
            rotation: R,
            children: jsx("group", {
              ref: u,
              children: jsx("group", {
                rotation: S,
                children: jsx("mesh", {
                  ref: v,
                  geometry: s,
                  renderOrder: 12,
                  frustumCulled: !1,
                  scale: [j, j, j],
                  children: jsx("shaderMaterial", {
                    ref: w,
                    vertexShader:
                      "varying vec3 vWorldNormal;\nvarying vec3 vEyeVector;\n\nvoid main() {\n  vec4 worldPos = modelMatrix * vec4(position, 1.0);\n  vec4 mvPosition = viewMatrix * worldPos;\n\n  gl_Position = projectionMatrix * mvPosition;\n\n  vWorldNormal = normalize(modelMatrix * vec4(normal, 0.0)).xyz;\n  vEyeVector = normalize(worldPos.xyz - cameraPosition);\n}\n",
                    fragmentShader:
                      "uniform vec3 iResolution;\nuniform float iTime;\nuniform float uScrollDuration;\n\nuniform vec3 uAccentColor;\nuniform vec3 uStripeColorA;\nuniform vec3 uStripeColorB;\nuniform float uStripeReveal;\n\nuniform float uOpacity;\nuniform vec3 uLight;\nuniform float uShininess;\nuniform float uDiffuseness;\nuniform float uSpecularStrength;\nuniform float uFresnelPower;\nuniform float uFresnelStrength;\nuniform vec3 uFresnelSideDir;\n\nvarying vec3 vWorldNormal;\nvarying vec3 vEyeVector;\n\nfloat hash21(vec2 p) {\n  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);\n}\n\nvec3 rgb2hsv(vec3 c) {\n  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);\n  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));\n  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));\n  float d = q.x - min(q.w, q.y);\n  float e = 1.0e-10;\n  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);\n}\n\nvec3 hsv2rgb(vec3 c) {\n  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);\n  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);\n  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);\n}\n\nvec3 sampleHyperspace(vec2 fragCoord) {\n  vec2 R = iResolution.xy;\n  float baseScale = max(1.0, min(R.x, R.y));\n  vec2 u = (fragCoord * 2.0 - R) / baseScale;\n\n  float dur = max(uScrollDuration, 1e-4);\n  float time = clamp(iTime, 0.0, dur);\n  float t = clamp(time / dur, 0.0, 1.0);\n\n  const float cellDensity = 100.0;\n  vec2 polar = vec2(atan(u.y, u.x) / 3.0, length(u));\n  float angleCoord = (6.0 - polar.x) * cellDensity;\n  float angleId = floor(angleCoord) + 0.5;\n  float angleCell = abs(fract(angleCoord) - 0.5);\n  float radialCoord = (6.0 - polar.y) * cellDensity;\n  vec2 q = vec2(angleId, radialCoord);\n\n  float travel = smoothstep(0.0, 1.0, t);\n  float keepProbability = mix(0.18, 1.0, travel);\n  float scrollSpeed = mix(0.7, 3.6, travel);\n  float trailLength = mix(2.7, 0.975, travel);\n  float raySeq = fract((angleId + 0.5) * 0.61803398875);\n  float keepEdge = 0.025;\n  float keepMask = 1.0 - smoothstep(keepProbability - keepEdge, keepProbability + keepEdge, raySeq);\n\n  float phaseBase = (q.y * 0.02 + q.x * 0.4) * fract(q.x * 0.61);\n  vec4 spark = max(\n    1.0 - fract(vec4(7.0, 6.0, 4.0, 0.0) * 0.02 + phaseBase + time * scrollSpeed) * trailLength,\n    0.0\n  );\n\n  float channelMix = max(max(spark.r, spark.g), spark.b);\n  float edge = max(fwidth(channelMix) * 1.5, 2.0 / max(iResolution.y, 1.0));\n  float star = smoothstep(0.12 - edge, 0.12 + edge, channelMix);\n\n  const float starThinness = 0.13;\n  float thinEdge = max(fwidth(angleCell) * 1.5, 0.002);\n  float thinMask = 1.0 - smoothstep(starThinness - thinEdge, starThinness + thinEdge, angleCell);\n  star *= thinMask * keepMask;\n\n  float radialBoost = pow(smoothstep(0.1, 1.0, polar.y), 1.25);\n  float intensity = mix(0.0, 6.5, t * 1.2);\n\n  float stripeBlend = hash21(vec2(angleId, 19.713));\n  vec3 stripeRgb = mix(uStripeColorA, uStripeColorB, stripeBlend);\n\n  vec3 hsvA = rgb2hsv(max(uStripeColorA, vec3(1e-5)));\n  vec3 hsvB = rgb2hsv(max(uStripeColorB, vec3(1e-5)));\n  float dh = abs(hsvA.x - hsvB.x);\n  dh = min(dh, 1.0 - dh);\n  float hueBand = clamp(dh * 1.25 + 0.04, 0.07, 0.24);\n\n  vec3 hsv = rgb2hsv(max(stripeRgb, vec3(1e-5)));\n  float idHash = hash21(vec2(angleId, 6.18));\n  float idHash2 = hash21(vec2(angleId, 91.7));\n\n  float scrollPhase = time * scrollSpeed;\n  float hueAnim =\n    sin(scrollPhase * 0.52 + angleId * 0.29 + idHash * 6.2831853) * (hueBand * 0.85);\n  float hueStripe = (idHash - 0.5) * hueBand * 2.0;\n\n  hsv.x = fract(hsv.x + hueStripe + hueAnim);\n  hsv.y = clamp(hsv.y * mix(0.96, 1.06, idHash2), 0.0, 1.0);\n  hsv.z = clamp(hsv.z * mix(0.97, 1.05, idHash), 0.0, 1.0);\n\n  vec3 sparkColor = hsv2rgb(hsv);\n  float pulse = mix(0.78, 1.0, smoothstep(0.14, 0.5, channelMix));\n  sparkColor *= pulse;\n\n  return intensity * radialBoost * sparkColor * star;\n}\n\nfloat fresnel(vec3 eyeDir, vec3 normal, float power) {\n  float fresnelFactor = abs(dot(eyeDir, normal));\n  float inversefresnelFactor = 1.0 - fresnelFactor;\n  return pow(inversefresnelFactor, power);\n}\n\nfloat specular(vec3 light, vec3 normal, vec3 eyeDir, float shininess, float diffuseness) {\n  vec3 lightVector = normalize(-light);\n  vec3 halfVector = normalize(eyeDir + lightVector);\n\n  float NdotL = dot(normal, lightVector);\n  float NdotH = abs(dot(normal, halfVector));\n  float kDiffuse = max(0.0, NdotL);\n\n  float kSpecular = pow(NdotH, shininess);\n  return kSpecular + kDiffuse * diffuseness;\n}\n\nvoid main() {\n  vec2 fragCoord = gl_FragCoord.xy;\n  vec3 stripes = sampleHyperspace(fragCoord);\n\n  float reveal = clamp(uStripeReveal, 0.0, 1.0);\n\n  float stripeLuma = dot(stripes, vec3(0.299, 0.587, 0.114));\n  // 蓝→黑：全屏前压到纯黑底；满 reveal 不再填 accent，间隙为 #000\n  float darken = smoothstep(0.0, 0.88, reveal);\n  vec3 darkBase = mix(uAccentColor, vec3(0.0), darken);\n  float gapMask = (1.0 - smoothstep(0.035, 0.12, stripeLuma)) * reveal;\n  float crackGuard = 1.0 - smoothstep(0.68, 0.94, reveal);\n  vec3 rgb = darkBase + stripes * reveal + uAccentColor * gapMask * 0.07 * crackGuard;\n\n  vec3 normal = normalize(vWorldNormal);\n  // DoubleSide：背面剔除关掉后须翻转法线，否则高光/Fresnel 在背对相机时会错且易像「穿模」\n  if (!gl_FrontFacing) {\n    normal = -normal;\n  }\n  vec3 eyeDir = normalize(vEyeVector);\n\n  float glossMask = mix(1.0, smoothstep(0.1, 0.48, stripeLuma), reveal);\n\n  float specularLight = specular(uLight, normal, eyeDir, uShininess, uDiffuseness);\n  rgb += specularLight * uSpecularStrength * glossMask;\n\n  float f = fresnel(eyeDir, normal, uFresnelPower);\n  float sideDot = dot(normal, normalize(uFresnelSideDir));\n  float sideMask = smoothstep(-0.5, 0.5, sideDot);\n  rgb += f * sideMask * vec3(uFresnelStrength) * glossMask;\n\n  float alpha = clamp(uOpacity, 0.0, 1.0);\n  if (alpha <= 0.0001) discard;\n\n  gl_FragColor = vec4(rgb, alpha);\n  #include <tonemapping_fragment>\n  #include <colorspace_fragment>\n}\n",
                    uniforms: U,
                    transparent: !0,
                    depthWrite: !1,
                    depthTest: !0,
                    toneMapped: !1,
                    side: FrontSide,
                  }),
                }),
              }),
            }),
          }),
        })
      : null;
  }
  function RuimteCursorMetLader(a) {
    return jsx(Suspense, {
      fallback: null,
      children: jsx(RuimteCursor, {
        ...a,
      }),
    });
  }
  function stelTextuurIn(a, b, c, d) {
    let e = d ? LinearFilter : LinearMipmapLinearFilter,
      f = Math.min(c ? 4 : 8, b.capabilities.getMaxAnisotropy());
    ((a.colorSpace !== SRGBColorSpace ||
      !d !== a.generateMipmaps ||
      a.minFilter !== e ||
      a.anisotropy !== f) &&
      ((a.colorSpace = SRGBColorSpace),
      (a.generateMipmaps = !d),
      (a.minFilter = e),
      (a.anisotropy = f),
      (a.needsUpdate = !0)),
      b.initTexture(a));
  }
  function Werkbeeld({
    ready: a = !0,
    imageUrl: b,
    hoverImageUrl: c,
    beweging = 0,
    targetRef: d,
    layerKey: e,
    getTargetRect: f,
    onTextureReady: g,
  }) {
    let j,
      k,
      l = useRef(null),
      m = useRef(g);
    m.current = g;
    let n = useRef(!1),
      o = useRef(!1),
      p = useRef(0),
      q = useSmal(),
      r = (function () {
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
      })(),
      s = useRef(0),
      t =
        ((j = useRef(null)),
        (k = useRef(0)),
        useCallback((a) => {
          let b = Math.max(1 / 240, Math.min(a, 0.1)),
            c = scroll.getScrollTopPx(),
            d = j.current;
          j.current = c;
          let e = null == d ? 0 : Math.abs(c - d) / b,
            f = MathUtils.clamp(e / 800, 0, 1),
            g = k.current,
            h = 1 - Math.exp(-b / Math.max(f > g ? 0.025 : 0.175, 1e-4)),
            i = g + (f - g) * h;
          return ((k.current = i), 0.06 * i);
        }, [])),
      u = useMemo(
        () =>
          new ShaderMaterial({
            uniforms: {
              map: {
                value: null,
              },
              mapHover: {
                value: null,
              },
              uRect: {
                value: new Vector4(0, 0, 1, 1),
              },
              uCurlStrength: {
                value: 0,
              },
              uPolarityPositive: {
                value: 0,
              },
              uLayerOpacity: {
                value: 1,
              },
              uRevealProgress: {
                value: 1,
              },
              uRevealSoftness: {
                value: 0,
              },
              uRevealDirection: {
                value: 1,
              },
              uBeweging: { value: beweging },
              uHoverRevealProgress: {
                value: 0,
              },
              uDotPixelSize: {
                value: 18,
              },
              uViewportPx: {
                value: new Vector2(1, 1),
              },
            },
            vertexShader:
              "varying vec2 vUv;\n\nvoid main() {\n  vUv = uv;\n  gl_Position = vec4(position, 1.0);\n}\n",
            fragmentShader: werkShader,
            transparent: !0,
            toneMapped: !1,
            depthTest: !1,
            depthWrite: !1,
            polygonOffset: !0,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
            alphaToCoverage: !1,
          }),
        [beweging],
      ),
      v = !!c,
      { size: w, gl: x } = useThree(),
      y = useMemo(() => new PlaneGeometry(2, 2), []);
    useEffect(() => () => y.dispose(), [y]);
    let [z, A] = useLoader(TextureLoader, c ? [b, c] : [b]);
    return (
      useLayoutEffect(() => {
        if (!v) {
          n.current = !1;
          return;
        }
        let a = !1,
          b = 0,
          c = null,
          e = null,
          f = 0,
          g = () => {
            if (a) return;
            let h = d.current?.parentElement;
            if (!h) {
              f++ < 120 && (b = window.setTimeout(g, 50));
              return;
            }
            if (c === h && e) return;
            (e?.(), (c = h));
            let i = null,
              j = () => {
                (i?.(), (i = null));
              },
              k = () => {
                ((n.current = !0), j());
              },
              l = (a) => {
                if ("mouse" === a.pointerType) {
                  let b = h.getBoundingClientRect();
                  if (
                    a.clientX >= b.left &&
                    a.clientX <= b.right &&
                    a.clientY >= b.top &&
                    a.clientY <= b.bottom
                  )
                    return void (() => {
                      if (i) return;
                      let a = (a) => {
                        if ("mouse" !== a.pointerType) return;
                        let b = h.getBoundingClientRect();
                        (a.clientX >= b.left &&
                          a.clientX <= b.right &&
                          a.clientY >= b.top &&
                          a.clientY <= b.bottom) ||
                          ((n.current = !1), j());
                      };
                      (window.addEventListener("pointermove", a, {
                        passive: !0,
                      }),
                        (i = () => {
                          window.removeEventListener("pointermove", a);
                        }));
                    })();
                }
                n.current = !1;
              },
              m = () => {
                n.current = !0;
              },
              o = (a) => {
                h.contains(a.relatedTarget) || (n.current = !1);
              };
            (h.addEventListener("pointerenter", k),
              h.addEventListener("pointerleave", l),
              h.addEventListener("focusin", m),
              h.addEventListener("focusout", o),
              (e = () => {
                (h.removeEventListener("pointerenter", k),
                  h.removeEventListener("pointerleave", l),
                  h.removeEventListener("focusin", m),
                  h.removeEventListener("focusout", o),
                  j(),
                  (e = null),
                  (c = null));
              }));
          },
          h =
            "u" > typeof MutationObserver
              ? new MutationObserver(() => {
                  g();
                })
              : null;
        return (
          h &&
            "u" > typeof document &&
            h.observe(document.body, {
              childList: !0,
              subtree: !0,
            }),
          g(),
          () => {
            ((a = !0),
              window.clearTimeout(b),
              h?.disconnect(),
              e?.(),
              (n.current = !1));
          }
        );
      }, [v, n, d]),
      useEffect(() => {
        z &&
          (stelTextuurIn(z, x, q, v),
          A && stelTextuurIn(A, x, q, v),
          (u.uniforms.map.value = z),
          (u.uniforms.mapHover.value = A ?? z),
          (u.uniforms.uLayerOpacity.value = 1),
          (u.uniforms.uRevealProgress.value = 1),
          (u.uniforms.uRevealSoftness.value = 0),
          (u.uniforms.uRevealDirection.value = 1),
          (u.uniforms.uHoverRevealProgress.value = 0),
          (p.current = 0),
          (o.current = !!A || !c),
          m.current?.());
      }, [z, v, c, A, q, x, u]),
      useEffect(
        () => () => {
          u.dispose();
          z.dispose();
          A?.dispose();
        },
        [u, z, A],
      ),
      useFrame((b, d) => {
        var g;
        let h,
          i,
          j = () => {
            (l.current && (l.current.visible = !1),
              (s.current = 0),
              (u.uniforms.uPolarityPositive.value = 0));
          },
          k = f(e),
          m = !!u.uniforms.map.value,
          q = Math.max(1, w.height),
          x = Math.max(1, w.width);
        if (!a || !m || !k) return void j();
        let y = k.width,
          z = k.height;
        if (y <= 0 || z <= 0) return void j();
        let A = 0.25 * q,
          B = k.bottom > -A && k.top < q + A,
          C = k.bottom < -(2 * q) || k.top > 3 * q;
        if (!B || C) return void j();
        let D = Math.min(d, 0.1) / 0.42,
          E = null != c && n.current && o.current ? 1 : 0,
          F = p.current,
          G = F;
        (E
          ? (G = Math.min(1, F + D)) > 0.999 && (G = 1)
          : (G = Math.max(0, F - D)) < 0.001 && (G = 0),
          (p.current = G),
          l.current && (l.current.visible = !0));
        let H = t(d);
        ((u.uniforms.uLayerOpacity.value = 1),
          (u.uniforms.uHoverRevealProgress.value = r ? E : v
            ? ((g = p.current),
              0.5 - 0.5 * Math.cos(Math.PI * MathUtils.clamp(g, 0, 1)))
            : 0),
          u.uniforms.uViewportPx.value.set(x, q));
        let I = k.left,
          J = k.top,
          K =
            ((h = Math.max(1, q)),
            (i = Math.max(1, x)),
            k.right <= 0 || k.left >= i || k.bottom <= 0 || k.top >= h
              ? ((s.current = 0), 0)
              : r
                ? ((s.current = 1), 1)
                : ((s.current = Math.min(1, s.current + d / 0.8)),
                  kubisch(s.current)));
        (u.uniforms.uRect.value.set(I / x, 1 - (J + z) / q, y / x, z / q),
          (u.uniforms.uCurlStrength.value = H),
          (u.uniforms.uPolarityPositive.value = K));
      }),
      jsx(Fragment, {
        children: jsx("mesh", {
          ref: l,
          geometry: y,
          renderOrder: 20,
          frustumCulled: !1,
          material: u,
        }),
      })
    );
  }
  // Houd alleen de kaarten rond de viewport in het videogeheugen.
  // Een volgende rij mag de al zichtbare 3D-scène niet laten wachten.
  function Beeldlaag({ uitgesteld, ...props }) {
    const [zichtbaar, zetZichtbaar] = useState(!uitgesteld);
    const ref = props.targetRef;
    useEffect(() => {
      if (!uitgesteld || !ref.current) return;
      const observer = new IntersectionObserver(([item]) => zetZichtbaar(item.isIntersecting), {
        rootMargin: "1500px 0px",
      });
      observer.observe(ref.current);
      return () => observer.disconnect();
    }, [uitgesteld, ref]);
    return zichtbaar ? jsx(Suspense, { fallback: null, children: jsx(Werkbeeld, props) }) : null;
  }
  let lU = {
    depthTest: !1,
    depthWrite: !1,
    toneMapped: !1,
  };
  class Sterlicht extends Pass {
    flareScale;
    resolution = new Vector2(1, 1);
    flareTarget = new WebGLRenderTarget(1, 1, {
      depthBuffer: !1,
    });
    flareScene = new Scene();
    points = new BufferGeometry();
    flareMaterial = new ShaderMaterial({
      ...lU,
      defines: {
        TILE_SIZE: 8,
      },
      uniforms: {
        tDiffuse: {
          value: null,
        },
        uThreshold: {
          value: 0,
        },
        uHotspotPower: {
          value: 1,
        },
        uGate: {
          value: 0,
        },
        uFlareScale: {
          value: 0.5,
        },
        uAxisCount: {
          value: 3,
        },
        uIntensity: {
          value: 0,
        },
        uStreakScale: {
          value: 1,
        },
        uTailColor: {
          value: new Color(),
        },
      },
      vertexShader:
        "uniform highp sampler2D tDiffuse;\nuniform float uThreshold;\nuniform float uHotspotPower;\nuniform float uGate;\nuniform float uStreakScale;\nuniform float uFlareScale;\n\nvarying float vWidth;\nvarying float vEnergy;\n\nfloat highlight(vec3 color) {\n  float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));\n  if (lum <= uThreshold) return 0.0;\n  float m = pow(smoothstep(uThreshold, 1.0, lum), uHotspotPower);\n  return m * clamp((m - uGate) / max(1.0 - uGate, 1e-5), 0.0, 1.0);\n}\n\nvoid main() {\n  // 一个顶点负责 8×8 像素，每次双线性采样覆盖 2×2，按亮度求块内质心。\n  ivec2 size = textureSize(tDiffuse, 0);\n  int columns = (size.x + TILE_SIZE - 1) / TILE_SIZE;\n  ivec2 origin = ivec2(gl_VertexID % columns, gl_VertexID / columns) * TILE_SIZE;\n  vec2 moment = vec2(0.0);\n  float energy = 0.0;\n  for (int y = 0; y < TILE_SIZE; y += 2) {\n    for (int x = 0; x < TILE_SIZE; x += 2) {\n      ivec2 p = origin + ivec2(x, y);\n      if (any(greaterThanEqual(p, size))) continue;\n      vec2 uv = (vec2(p) + 1.0) / vec2(size);\n      float weight = 4.0 * highlight(textureLod(tDiffuse, uv, 0.0).rgb);\n      moment += (vec2(x, y) + 1.0) * weight;\n      energy += weight;\n    }\n  }\n\n  // 空块裁掉，只有亮点附近才需要跑片元着色器。\n  if (energy <= 0.0) {\n    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);\n    gl_PointSize = 1.0;\n    return;\n  }\n\n  vec2 center = vec2(origin) + moment / energy;\n  float halfWidth = 2.75 + 1.1 * sqrt(energy);\n  float lengthPx = max(1.0, 12.0 * uStreakScale);\n  gl_Position = vec4(center * 2.0 / vec2(size) - 1.0, 0.0, 1.0);\n  gl_PointSize = 2.0 * lengthPx * uFlareScale;\n  vWidth = lengthPx / halfWidth;\n  vEnergy = energy / halfWidth;\n}\n",
      fragmentShader:
        "uniform float uIntensity;\nuniform vec3 uTailColor;\nuniform int uAxisCount;\n\nvarying float vWidth;\nvarying float vEnergy;\n\nvoid main() {\n  // 折叠到第一象限，用到最近星芒轴的垂距控制线宽，不沿光线离散取样。\n  vec2 p = abs(gl_PointCoord * 2.0 - 1.0);\n  float distanceToAxis = min(p.x, p.y);\n  if (uAxisCount == 3) {\n    distanceToAxis = min(p.x, abs(0.5 * p.x - 0.8660254 * p.y));\n  } else if (uAxisCount == 4) {\n    distanceToAxis = min(distanceToAxis, 0.70710678 * abs(p.x - p.y));\n  }\n\n  // 从白色亮心连续过渡到主题色，在精灵边界前柔和收尾。\n  float t = length(p);\n  float falloff = 1.0 / (1.0 + 2.64 * t);\n  float d = distanceToAxis * vWidth;\n  float profile = exp2(-6.0 * d * d);\n  float strength = vEnergy * uIntensity * 0.22 * profile * falloff * falloff;\n  strength *= 1.0 - smoothstep(0.72, 1.0, t);\n  vec3 color = mix(vec3(1.0), uTailColor, sqrt(min(t * 1.5, 1.0)));\n  gl_FragColor = vec4(color * strength, 1.0);\n}\n",
      transparent: !0,
      blending: AdditiveBlending,
    });
    compositeMaterial = new ShaderMaterial({
      ...lU,
      uniforms: {
        tBase: {
          value: null,
        },
        tFlare: {
          value: this.flareTarget.texture,
        },
      },
      vertexShader:
        "varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,1.0,1.0);}",
      fragmentShader:
        "uniform sampler2D tBase;\nuniform sampler2D tFlare;\n\nvarying vec2 vUv;\n\nvoid main() {\n  vec3 base = texture2D(tBase, vUv).rgb;\n  vec3 flare = texture2D(tFlare, vUv).rgb;\n\n  gl_FragColor = vec4(base + flare, 1.0);\n  #include <colorspace_fragment>\n}\n",
    });
    constructor({ flareDownsample: a = 0.5, ...b }) {
      (super("LensFlarePass"),
        (this.flareScale = MathUtils.clamp(a, 0.2, 1)),
        (this.flareTarget.texture.name = "LensFlarePass.Target"));
      let c = new Points(this.points, this.flareMaterial);
      ((c.frustumCulled = !1),
        (this.flareScene.background = new Color(0)),
        this.flareScene.add(c),
        (this.fullscreenMaterial = this.compositeMaterial),
        this.setParams(b));
    }
    setParams({
      starRays: a,
      intensity: b,
      threshold: c,
      streakScale: d,
      hotspotPower: e,
      gate: f,
      tailColor: g,
    }) {
      let h = this.flareMaterial.uniforms;
      ((h.uThreshold.value = c),
        (h.uHotspotPower.value = e),
        (h.uGate.value = f),
        (h.uIntensity.value = b),
        (h.uStreakScale.value = d),
        h.uTailColor.value.set(g),
        (h.uAxisCount.value = a >= 8 ? 4 : a >= 6 ? 3 : 2));
    }
    setFlareDownsample(a) {
      ((this.flareScale = MathUtils.clamp(a, 0.2, 1)),
        this.setSize(this.resolution.x, this.resolution.y));
    }
    setSize(a, b) {
      this.resolution.set(
        Math.max(1, Math.floor(a)),
        Math.max(1, Math.floor(b)),
      );
      let c = Math.ceil(this.resolution.x / 8),
        d = Math.ceil(this.resolution.y / 8);
      (this.points.setDrawRange(0, c * d),
        (this.flareMaterial.uniforms.uFlareScale.value = this.flareScale),
        this.flareTarget.setSize(
          Math.max(1, Math.floor(this.resolution.x * this.flareScale)),
          Math.max(1, Math.floor(this.resolution.y * this.flareScale)),
        ));
    }
    render(a, b, c) {
      b &&
        ((this.flareMaterial.uniforms.tDiffuse.value = b.texture),
        a.setRenderTarget(this.flareTarget),
        a.render(this.flareScene, this.camera),
        (this.compositeMaterial.uniforms.tBase.value = b.texture),
        a.setRenderTarget(this.renderToScreen ? null : c),
        a.render(this.scene, this.camera));
    }
    dispose() {
      (this.flareTarget.dispose(),
        this.points.dispose(),
        this.flareMaterial.dispose(),
        this.compositeMaterial.dispose());
    }
  }
  let lX = "#c0fe04";
  class lY {
    cssResolution = new Vector2(1, 1);
    devicePixelRatio = 1;
    trail = Array.from(
      {
        length: 16,
      },
      () => new Vector2(0.5, 0.5),
    );
    trailStrength = Array.from(
      {
        length: 16,
      },
      () => 0,
    );
    lastPointerCell = new Vector2(-1, -1);
    pixelSize = 16;
    uniforms = {
      uTrail: {
        value: this.trail,
      },
      uTrailStrength: {
        value: this.trailStrength,
      },
      uTrailCount: {
        value: 14,
      },
      uPointerColor: {
        value: new Color(lX),
      },
      uPointerOpacity: {
        value: 1,
      },
      uPointerDotRadius: {
        value: 0.8,
      },
      uPointerPixelSize: {
        value: this.pixelSize,
      },
      uResolution: {
        value: new Vector2(1, 1),
      },
      uDevicePixelRatio: {
        value: this.devicePixelRatio,
      },
    };
    setColor(a) {
      this.uniforms.uPointerColor.value.set(a);
    }
    setPixelSize(a) {
      ((this.pixelSize = a), (this.uniforms.uPointerPixelSize.value = a));
    }
    setDisplayMetrics(a, b, c) {
      (this.cssResolution.set(Math.max(1, a), Math.max(1, b)),
        (this.devicePixelRatio = Math.max(1, c)),
        (this.uniforms.uDevicePixelRatio.value = this.devicePixelRatio));
    }
    setResolution(a, b) {
      this.uniforms.uResolution.value.set(Math.max(1, a), Math.max(1, b));
    }
    updatePointer(a, b, c) {
      let d = Math.max(
          this.pixelSize / Math.max(this.cssResolution.x, 1),
          1e-6,
        ),
        e = Math.max(this.pixelSize / Math.max(this.cssResolution.y, 1), 1e-6);
      for (let a = +!!b; a < 14; a += 1)
        this.trailStrength[a] = MathUtils.damp(this.trailStrength[a], 0, 2, c);
      if (b) {
        let b = Math.floor(a.x / d),
          c = Math.floor(a.y / e);
        if (b !== this.lastPointerCell.x || c !== this.lastPointerCell.y) {
          for (let a = 13; a > 0; a -= 1)
            (this.trail[a].copy(this.trail[a - 1]),
              (this.trailStrength[a] = this.trailStrength[a - 1]));
          this.lastPointerCell.set(b, c);
        }
        (this.trail[0].set(a.x, a.y), (this.trailStrength[0] = 1));
        return;
      }
      this.lastPointerCell.set(-1, -1);
    }
  }
  function lZ(a, b) {
    return new WebGLRenderTarget(a, b, {
      depthBuffer: !1,
      stencilBuffer: !1,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      format: RGBAFormat,
      type: HalfFloatType,
    });
  }
  function l$(a, b) {
    return new ShaderMaterial({
      uniforms: b,
      vertexShader:
        "varying vec2 vUv;\n\nvoid main() {\n  vUv = position.xy * 0.5 + 0.5;\n  gl_Position = vec4(position.xy, 1.0, 1.0);\n}",
      fragmentShader: a,
      depthTest: !1,
      depthWrite: !1,
      transparent: !1,
      toneMapped: !1,
    });
  }
  class Aanwijzereffect extends Pass {
    simResolution;
    simWidth = 1;
    simHeight = 1;
    viewportWidth = 1;
    viewportHeight = 1;
    pressureIterations;
    effectEnabled = !0;
    pointerOverlayEnabled = !0;
    resolution = new Vector2(1, 1);
    pointerOverlay = new lY();
    pointer = new Vector2(-1, -1);
    pointerDelta = new Vector2(0, 0);
    velocityRead = lZ(1, 1);
    velocityWrite = lZ(1, 1);
    curlTarget = lZ(1, 1);
    vortTarget = lZ(1, 1);
    divergenceTarget = lZ(1, 1);
    pressureA = lZ(1, 1);
    pressureB = lZ(1, 1);
    projectedVelocityTarget = lZ(1, 1);
    curlMaterial;
    vorticityMaterial;
    divergenceMaterial;
    clearMaterial;
    pressureMaterial;
    gradientMaterial;
    advectMaterial;
    displayMaterial;
    constructor({
      strength: a = 0.3,
      radius: b = 1.5,
      velocityScale: c = 1,
      chromaticStrength: d = 0.002,
      pressureIterations: e = 4,
      curlStrength: f = 0,
      velocityDissipation: g = 3,
      simResolution: h = 160,
    }) {
      (super("FluidPushPass"),
        (this.simResolution = h),
        (this.pressureIterations = e));
      let i = new Vector2(1, 1),
        j = new Vector2(1, 1);
      ((this.curlMaterial = l$(
        "uniform sampler2D uVelocity;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;\n  float right = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;\n  float top = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;\n  float bottom = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;\n  float value = 0.5 * (right - left - top + bottom);\n  gl_FragColor = vec4(value, 0.0, 0.0, 1.0);\n}",
        {
          uVelocity: {
            value: null,
          },
          uTexelSize: {
            value: i.clone(),
          },
        },
      )),
        (this.vorticityMaterial = l$(
          "uniform sampler2D uVelocity;\nuniform sampler2D uCurl;\nuniform vec2 uTexelSize;\nuniform vec2 uResolution;\nuniform vec2 uPointer;\nuniform vec2 uPointerDelta;\nuniform float uCurlStrength;\nuniform float uSplatRadius;\nuniform float uSplatForce;\nvarying vec2 vUv;\n\nvec2 curlForce() {\n  if (uCurlStrength == 0.0) return vec2(0.0);\n  float left = abs(texture2D(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x);\n  float right = abs(texture2D(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x);\n  float top = abs(texture2D(uCurl, vUv + vec2(0.0, uTexelSize.y)).x);\n  float bottom = abs(texture2D(uCurl, vUv - vec2(0.0, uTexelSize.y)).x);\n  float center = texture2D(uCurl, vUv).x;\n\n  vec2 force = vec2(top - bottom, right - left);\n  float forceLength = length(force);\n  if (forceLength > 0.0001) {\n    force /= forceLength;\n  } else {\n    force = vec2(0.0);\n  }\n\n  force *= uCurlStrength * center;\n  force.y *= -1.0;\n  return force;\n}\n\nvoid main() {\n  vec2 velocity = texture2D(uVelocity, vUv).xy;\n  velocity += curlForce() * 0.016;\n  velocity = clamp(velocity, vec2(-1000.0), vec2(1000.0));\n\n  vec2 mouseUv = uPointer / max(uResolution, vec2(0.0001));\n  vec2 diff = vUv - mouseUv;\n  diff.x *= uResolution.x / max(uResolution.y, 0.0001);\n  float pointerMask = exp(-dot(diff, diff) / max(uSplatRadius, 0.0001));\n  velocity += (uPointerDelta / max(uResolution, vec2(0.0001))) * pointerMask * uSplatForce;\n\n  gl_FragColor = vec4(velocity, 0.0, 1.0);\n}",
          {
            uVelocity: {
              value: null,
            },
            uCurl: {
              value: null,
            },
            uTexelSize: {
              value: i.clone(),
            },
            uResolution: {
              value: j.clone(),
            },
            uPointer: {
              value: this.pointer,
            },
            uPointerDelta: {
              value: this.pointerDelta,
            },
            uCurlStrength: {
              value: f,
            },
            uSplatRadius: {
              value: Math.max(0.002 * b, 5e-4),
            },
            uSplatForce: {
              value: Math.max(3e3 * c, 0),
            },
          },
        )),
        (this.divergenceMaterial = l$(
          "uniform sampler2D uVelocity;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;\n  float right = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;\n  float top = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;\n  float bottom = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;\n  float divergence = 0.5 * (right - left + top - bottom);\n  gl_FragColor = vec4(divergence, 0.0, 0.0, 1.0);\n}",
          {
            uVelocity: {
              value: null,
            },
            uTexelSize: {
              value: i.clone(),
            },
          },
        )),
        (this.clearMaterial = l$(
          "void main() {\n  gl_FragColor = vec4(0.0);\n}",
          {},
        )),
        (this.pressureMaterial = l$(
          "uniform sampler2D uPressure;\nuniform sampler2D uDivergence;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;\n  float right = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;\n  float top = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;\n  float bottom = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;\n  float divergence = texture2D(uDivergence, vUv).x;\n  float pressure = (left + right + top + bottom - divergence) * 0.25;\n  gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);\n}",
          {
            uPressure: {
              value: null,
            },
            uDivergence: {
              value: null,
            },
            uTexelSize: {
              value: i.clone(),
            },
          },
        )),
        (this.gradientMaterial = l$(
          "uniform sampler2D uVelocity;\nuniform sampler2D uPressure;\nuniform vec2 uTexelSize;\nvarying vec2 vUv;\n\nvoid main() {\n  float left = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;\n  float right = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;\n  float top = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;\n  float bottom = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;\n  vec2 velocity = texture2D(uVelocity, vUv).xy;\n  velocity -= vec2(right - left, top - bottom);\n  gl_FragColor = vec4(velocity, 0.0, 1.0);\n}",
          {
            uVelocity: {
              value: null,
            },
            uPressure: {
              value: null,
            },
            uTexelSize: {
              value: i.clone(),
            },
          },
        )),
        (this.advectMaterial = l$(
          "uniform sampler2D uVelocity;\nuniform sampler2D uProjectedVelocity;\nuniform vec2 uTexelSize;\nuniform float uDissipation;\nvarying vec2 vUv;\n\nvoid main() {\n  vec2 velocity = texture2D(uProjectedVelocity, vUv).xy;\n  vec2 coord = clamp(vUv - velocity * uTexelSize * 0.016, 0.0, 1.0);\n  vec2 advected = texture2D(uProjectedVelocity, coord).xy;\n  advected /= 1.0 + uDissipation * 0.016;\n  gl_FragColor = vec4(advected, 0.0, 1.0);\n}",
          {
            uVelocity: {
              value: null,
            },
            uProjectedVelocity: {
              value: null,
            },
            uTexelSize: {
              value: i.clone(),
            },
            uDissipation: {
              value: g,
            },
          },
        )),
        (this.displayMaterial = l$(
          `uniform sampler2D tDiffuse;
uniform sampler2D uVelocity;
uniform vec2 uSimSize;
uniform float uDisplacementStrength;
uniform float uChromaticBoost;
uniform float uEffectEnabled;

vec3 spectrum(float x) {
  return cos((x - vec3(0.0, 0.5, 1.0)) * vec3(0.6, 1.0, 0.5) * 3.14);
}

vec4 getFluidDisplayColor(vec2 uv) {
  if (uEffectEnabled < 0.5) return texture2D(tDiffuse, uv);
  vec2 velocity = texture2D(uVelocity, uv).xy;
  vec2 displacement = velocity / max(uSimSize, vec2(1.0)) * uDisplacementStrength;
  float velocityMagnitude = length(displacement);

  const int samples = 4; // 采样次数
  vec4 color = vec4(0.0);
  vec3 weightSum = vec3(0.0);

  for (int index = 0; index < samples; index++) {
    float t = float(index) / float(samples - 1);
    vec3 weight = max(vec3(0.0), cos((t - vec3(0.0, 0.5, 1.0)) * 3.14159 * 0.5));
    vec4 sampleColor = texture2D(tDiffuse, clamp(uv - displacement * 0.3 * (t + 0.3) * velocityMagnitude, 0.0, 1.0));
    color.rgb += sampleColor.rgb * weight;
    color.a += sampleColor.a * (weight.r + weight.g + weight.b) / 3.0;
    weightSum += weight;
  }

  color.rgb /= max(weightSum, vec3(0.0001));
  color.a /= max((weightSum.r + weightSum.g + weightSum.b) / 3.0, 0.0001);

  vec3 spectralHighlight = spectrum(sin(velocityMagnitude * 2.0) * 0.4 + 0.6);
  color.rgb += spectralHighlight * smoothstep(0.2, 0.8, velocityMagnitude) * 0.5 * uChromaticBoost;

  return color;
}

uniform vec2 uTrail[16];
uniform float uTrailStrength[16];
uniform float uTrailCount;
uniform vec3 uPointerColor;
uniform float uPointerOpacity;
uniform float uPointerDotRadius;
uniform float uPointerPixelSize;
uniform vec2 uResolution;
uniform float uDevicePixelRatio;

float cellEquals(vec2 a, vec2 b) {
  vec2 d = abs(a - b);
  return 1.0 - step(0.5, max(d.x, d.y));
}

vec4 applyPointerOverlay(vec2 uv, vec4 baseColor) {
  if (uPointerOpacity <= 0.0) return baseColor;
  float cssPixelSize = uPointerPixelSize * max(uDevicePixelRatio, 1.0);
  vec2 normalizedPixelSize = vec2(
    cssPixelSize / max(uResolution.x, 1.0),
    cssPixelSize / max(uResolution.y, 1.0)
  );

  vec2 safePixelSize = max(normalizedPixelSize, vec2(1e-6));
  vec2 cellId = floor(uv / safePixelSize);
  vec2 cellUV = fract(uv / safePixelSize);

  float highlight = 0.0;
  for (int i = 0; i < 16; i++) {
    float enabled = step(float(i), uTrailCount - 1.0);
    vec2 pointerCell = floor(uTrail[i] / safePixelSize);
    float isSame = cellEquals(cellId, pointerCell);
    float weight = clamp(uTrailStrength[i], 0.0, 1.0);
    highlight = max(highlight, enabled * isSame * weight);
  }

  float distToCenter = distance(cellUV, vec2(0.5));
  float aa = fwidth(distToCenter) * 1.5;
  float radius = clamp(uPointerDotRadius, 0.0, 1.0);
  float circleMask = smoothstep(radius, radius - aa, distToCenter);
  float overlayAlpha = circleMask * highlight * clamp(uPointerOpacity, 0.0, 1.0);
  baseColor.rgb = mix(baseColor.rgb, uPointerColor, overlayAlpha);

  return baseColor;
}

varying vec2 vUv;

void main() {
  vec4 color = getFluidDisplayColor(vUv);
  gl_FragColor = applyPointerOverlay(vUv, color);
  #include <colorspace_fragment>
}`,
          {
            tDiffuse: {
              value: null,
            },
            uVelocity: {
              value: null,
            },
            uSimSize: {
              value: new Vector2(h, h),
            },
            uDisplacementStrength: {
              value: Math.max(a / 0.3, 0),
            },
            uChromaticBoost: {
              value: Math.max(d / 0.004, 0),
            },
            uEffectEnabled: {
              value: 1,
            },
            ...this.pointerOverlay.uniforms,
          },
        )),
        (this.fullscreenMaterial = this.displayMaterial));
    }
    setEffectEnabled(a) {
      ((this.effectEnabled = a),
        (this.displayMaterial.uniforms.uEffectEnabled.value = +!!a));
    }
    setPointerOverlayEnabled(a) {
      ((this.pointerOverlayEnabled = a),
        (this.displayMaterial.uniforms.uPointerOpacity.value = 1 * !!a));
    }
    setPointerColor(a) {
      this.pointerOverlay.setColor(a);
    }
    setPointerPixelSize(a) {
      (this.pointerOverlay.setPixelSize(a),
        this.pointerOverlayEnabled &&
          (this.displayMaterial.uniforms.uPointerOpacity.value = 1));
    }
    setDisplayMetrics(a, b, c) {
      this.pointerOverlay.setDisplayMetrics(a, b, c);
    }
    updatePointer(a, b, c) {
      this.pointerOverlay.updatePointer(a, b, c);
    }
    setPointer(a) {
      this.pointer.copy(a);
    }
    setPointerDelta(a) {
      this.pointerDelta.copy(a);
    }
    setSize(a, b) {
      ((this.viewportWidth = Math.max(1, a)),
        (this.viewportHeight = Math.max(1, b)));
      let c = this.simResolution,
        d = this.viewportWidth / this.viewportHeight;
      (d > 1
        ? ((this.simWidth = Math.round(c * d)), (this.simHeight = c))
        : ((this.simWidth = c),
          (this.simHeight = Math.round(c / Math.max(d, 1e-4)))),
        this.resizeRenderTarget(this.velocityRead),
        this.resizeRenderTarget(this.velocityWrite),
        this.resizeRenderTarget(this.curlTarget),
        this.resizeRenderTarget(this.vortTarget),
        this.resizeRenderTarget(this.divergenceTarget),
        this.resizeRenderTarget(this.pressureA),
        this.resizeRenderTarget(this.pressureB),
        this.resizeRenderTarget(this.projectedVelocityTarget));
      let e = 1 / this.simWidth,
        f = 1 / this.simHeight,
        g = new Vector2(this.viewportWidth, this.viewportHeight),
        h = new Vector2(this.simWidth, this.simHeight);
      for (let a of (this.resolution.copy(g),
      this.pointerOverlay.setResolution(
        this.viewportWidth,
        this.viewportHeight,
      ),
      [
        this.curlMaterial,
        this.vorticityMaterial,
        this.divergenceMaterial,
        this.pressureMaterial,
        this.gradientMaterial,
        this.advectMaterial,
      ]))
        a.uniforms.uTexelSize && a.uniforms.uTexelSize.value.set(e, f);
      (this.vorticityMaterial.uniforms.uResolution.value.copy(g),
        this.displayMaterial.uniforms.uSimSize.value.copy(h));
    }
    render(a, b, c) {
      if (!b) return;
      let d = a.getRenderTarget();
      if (this.effectEnabled) {
        (0 !== this.vorticityMaterial.uniforms.uCurlStrength.value &&
          ((this.curlMaterial.uniforms.uVelocity.value =
            this.velocityRead.texture),
          this.renderMaterial(a, this.curlMaterial, this.curlTarget),
          (this.vorticityMaterial.uniforms.uCurl.value =
            this.curlTarget.texture)),
          (this.vorticityMaterial.uniforms.uVelocity.value =
            this.velocityRead.texture),
          this.renderMaterial(a, this.vorticityMaterial, this.vortTarget),
          (this.divergenceMaterial.uniforms.uVelocity.value =
            this.vortTarget.texture),
          this.renderMaterial(
            a,
            this.divergenceMaterial,
            this.divergenceTarget,
          ),
          this.renderMaterial(a, this.clearMaterial, this.pressureA));
        let b = this.pressureA,
          c = this.pressureB;
        for (let d = 0; d < this.pressureIterations; d += 1) {
          ((this.pressureMaterial.uniforms.uPressure.value = b.texture),
            (this.pressureMaterial.uniforms.uDivergence.value =
              this.divergenceTarget.texture),
            this.renderMaterial(a, this.pressureMaterial, c));
          let d = b;
          ((b = c), (c = d));
        }
        ((this.gradientMaterial.uniforms.uVelocity.value =
          this.vortTarget.texture),
          (this.gradientMaterial.uniforms.uPressure.value = b.texture),
          this.renderMaterial(
            a,
            this.gradientMaterial,
            this.projectedVelocityTarget,
          ),
          (this.advectMaterial.uniforms.uVelocity.value =
            this.velocityRead.texture),
          (this.advectMaterial.uniforms.uProjectedVelocity.value =
            this.projectedVelocityTarget.texture),
          this.renderMaterial(a, this.advectMaterial, this.velocityWrite),
          this.swapVelocityTargets());
      }
      ((this.displayMaterial.uniforms.tDiffuse.value = b.texture),
        (this.displayMaterial.uniforms.uVelocity.value =
          this.velocityRead.texture),
        (this.fullscreenMaterial = this.displayMaterial),
        a.setRenderTarget(this.renderToScreen ? null : c),
        a.clear(),
        a.render(this.scene, this.camera),
        a.setRenderTarget(d));
    }
    dispose() {
      (this.velocityRead.dispose(),
        this.velocityWrite.dispose(),
        this.curlTarget.dispose(),
        this.vortTarget.dispose(),
        this.divergenceTarget.dispose(),
        this.pressureA.dispose(),
        this.pressureB.dispose(),
        this.projectedVelocityTarget.dispose(),
        this.curlMaterial.dispose(),
        this.vorticityMaterial.dispose(),
        this.divergenceMaterial.dispose(),
        this.clearMaterial.dispose(),
        this.pressureMaterial.dispose(),
        this.gradientMaterial.dispose(),
        this.advectMaterial.dispose(),
        this.displayMaterial.dispose());
    }
    renderMaterial(a, b, c) {
      ((this.fullscreenMaterial = b),
        a.setRenderTarget(c),
        a.clear(),
        a.render(this.scene, this.camera));
    }
    resizeRenderTarget(a) {
      a.setSize(this.simWidth, this.simHeight);
    }
    swapVelocityTargets() {
      let a = this.velocityRead;
      ((this.velocityRead = this.velocityWrite), (this.velocityWrite = a));
    }
  }
  let Effecten = ({
    disableMsaaOnMobileAndScroll: a = !0,
    msaaSamples: b = 0,
    flareDownsample: c = 0.5,
    intensity: d,
    threshold: e,
    streakScale: f,
    hotspotPower: g,
    gate: j,
    sectionPosition: k,
    brightSourceSectionNames: l,
  }) => {
    let { size: m, gl: n } = useThree(),
      { uv: o, insideRef: p } = usePointer(),
      { resolvedTheme: q } = useThemeMode(),
      r = useSmal(),
      s = (function () {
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
      })(),
      {
        intensity: t,
        threshold: u,
        streakScale: v,
        hotspotPower: w,
        gate: x,
        starRays: y,
        ...z
      } = instellingenVan({
        lensFlare: groepInstellingen(
          {
            starRays: {
              value: 6,
              options: {
                "4 Rays": 4,
                "6 Rays": 6,
                "8 Rays": 8,
              },
              label: "Star Rays",
            },
            intensity: {
              value: d ?? 0.7,
              min: 0,
              max: 1,
              step: 0.001,
              label: "Intensity",
            },
            threshold: {
              value: e ?? 0.98,
              min: 0,
              max: 1,
              step: 0.001,
              label: "Threshold",
            },
            streakScale: {
              value: f ?? 8,
              min: 1,
              max: 32,
              step: 0.1,
              label: "Streak Scale",
            },
            hotspotPower: {
              value: g ?? 2,
              min: 1,
              max: 32,
              step: 0.1,
              label: "Hotspot Power",
            },
            gate: {
              value: j ?? 0.08,
              min: 0,
              max: 1,
              step: 0.01,
              label: "Gate",
            },
            tailColorLight: {
              value: "#ffa300",
              label: "Tail Color (Light)",
            },
            tailColorDark: {
              value: "#1600ff",
              label: "Tail Color (Dark)",
            },
          },
          {
            collapsed: !0,
          },
        ),
      }),
      A = d ?? t,
      B = e ?? u,
      C = (f ?? v) * (Math.max(1, m.width) / 1920) * (r ? 2 : 1),
      D = g ?? w,
      E = j ?? x,
      F = "dark" === q ? z.tailColorDark : z.tailColorLight,
      G = useRef(null),
      H = useRef(1),
      I = useRef(new Vector2(-1, -1)),
      J = useRef(new Vector2(0, 0)),
      K = useRef(new Vector2(-1, -1)),
      L = useRef(new Vector2(-1, -1)),
      M = useRef(!1),
      N = useRef(-1 / 0),
      O = useRef(null);
    if (!O.current) {
      let a = new Sterlicht({
        flareDownsample: c,
        starRays: y,
        intensity: A,
        threshold: B,
        streakScale: C,
        hotspotPower: D,
        gate: E,
        tailColor: F,
      });
      ((a.enabled = !0), (O.current = a));
    }
    let P = O.current,
      Q = useRef(null);
    if (!Q.current) {
      let a = new Aanwijzereffect({});
      ((a.enabled = !0), (Q.current = a));
    }
    let R = Q.current;
    return (
      useEffect(() => {
        P.setParams({
          starRays: y,
          intensity: A,
          threshold: B,
          streakScale: C,
          hotspotPower: D,
          gate: E,
          tailColor: F,
        });
      }, [P, y, A, B, C, D, E, F]),
      useEffect(() => {
        P.setFlareDownsample(c);
      }, [P, c]),
      useEffect(() => {
        (R.setPointerColor(lX), R.setPointerPixelSize(16));
      }, [R]),
      useEffect(
        () => () => {
          (P.dispose(), R.dispose());
        },
        [R, P],
      ),
      useEffect(() => {
        let a = G.current;
        if (!a) return;
        let b = Math.min(n.getPixelRatio(), 2);
        H.current = b;
        let c = Math.max(1, Math.floor(m.width * b)),
          d = Math.max(1, Math.floor(m.height * b));
        for (let b of (a.inputBuffer.setSize(c, d),
        a.outputBuffer.setSize(c, d),
        a.passes))
          b.setSize(c, d);
        R.setDisplayMetrics(m.width, m.height, b);
      }, [R, n, m.width, m.height]),
      useFrame((a, b) => {
        let c = jZ(j1);
        M.current = j$(M.current, c, jX.solidEffect);
        let d = A > 1e-4 && !M.current && secties.anySectionInViewport(k, l);
        P.enabled = d;
        let e = p.current && !r && !s,
          f = H.current;
        if (e) {
          let a = o.x * m.width * f,
            b = o.y * m.height * f;
          (K.current.x >= 0 && K.current.y >= 0
            ? J.current.set(a - K.current.x, b - K.current.y)
            : J.current.set(0, 0),
            I.current.set(a, b),
            K.current.set(a, b));
        } else J.current.multiplyScalar(0.9);
        let g = e ? J.current.lengthSq() : 0,
          h = performance.now();
        g > 1 && (N.current = h);
        let i = h - N.current > 600,
          j = !r && !s && !M.current && !i,
          n = M.current && !r && !s;
        (!d || j || n
          ? ((P.renderToScreen = !1), (R.enabled = !0), (R.renderToScreen = !0))
          : ((P.renderToScreen = !0), (R.enabled = !1)),
          R.setEffectEnabled(j),
          R.setPointerOverlayEnabled(n),
          R.setPointer(I.current),
          R.setPointerDelta(J.current),
          e ? L.current.copy(o) : L.current.set(-1, -1),
          R.updatePointer(L.current, e && n, b));
      }, 0),
      jsxs(EffectComposer, {
        ref: G,
        multisampling: 0,
        autoClear: !0,
        renderPriority: 998,
        frameBufferType: UnsignedByteType,
        children: [
          jsx("primitive", {
            object: P,
          }),
          jsx("primitive", {
            object: R,
          }),
        ],
      })
    );
  };
  function l2() {
    return (
      useFrame(() => {
        secties.beginSectionLayoutFrame();
      }, -1e3),
      null
    );
  }
  let l3 = ["#0F1111", "#FBFAF4"],
    l4 = {
      mode: "skip-fbo",
      drivenByOverlay: !0,
      ...jX.refractiveEffect,
    },
    l5 = ["banner", "footer"],
    l6 = {
      min: 24,
      max: 32,
    },
    l7 = {
      min: 24,
      max: 32,
    },
    CameraBeweging = ({
      cameraRef: a,
      parallaxEnabled: b,
      parallaxStrength: c,
      parallaxLag: d,
      parallaxRotate: e,
      leaveParallaxLag: f,
      ready: g,
    }) => {
      let { size: h } = useThree(),
        { uv: j, insideRef: k } = usePointer(),
        l = useSmal(),
        m = useRef(null),
        n = useRef(new Vector3()),
        o = useRef(new Vector3()),
        p = useMemo(() => new Vector3(), []),
        q = useMemo(() => new Vector3(), []),
        r = useMemo(() => new Vector3(), []),
        s = useRef(l6.min),
        t = useRef(0),
        u = useMemo(() => (h.width >= 1024 ? l6 : l7), [h.width]),
        v = useMemo(() => (h.width >= 1024 ? 60 : 38), [h.width]);
      return (
        useEffect(() => {
          let a = MathUtils.clamp(j1, 0, 1);
          s.current = MathUtils.lerp(u.min, u.max, a);
        }, [u]),
        useEffect(() => {
          let b = a.current;
          if (!b) return;
          let c = h.width / h.height,
            d = 2 * Math.atan(Math.tan(MathUtils.degToRad(v) / 2) / c),
            e = MathUtils.radToDeg(d);
          (Math.abs(b.fov - e) > 1e-4 || Math.abs(b.aspect - c) > 1e-6) &&
            ((b.fov = e), (b.aspect = c), b.updateProjectionMatrix());
        }, [h, v, a]),
        useFrame((h, i) => {
          let v = a.current;
          if (!v) return;
          m.current || (m.current = new Vector2(v.position.x, v.position.y));
          let w = MathUtils.clamp(j1, 0, 1);
          if (
            ((s.current = MathUtils.lerp(u.min, u.max, w)),
            (t.current = g ? Math.min(t.current + i / 1.2, 1) : 0),
            (v.position.z = MathUtils.lerp(
              s.current + 8,
              s.current,
              vloeiend(t.current),
            )),
            b && m.current && !l)
          ) {
            let a = (0.5 - j.x) * 2,
              b = (0.5 - j.y) * 2;
            (p.set(a * c, b * c * 0.6, 0), q.set(-p.x * e, -p.y * e, 0));
            let g = k.current ? d : f;
            (n.current.lerp(p, g),
              o.current.lerp(q, g),
              (v.position.x = m.current.x + n.current.x),
              (v.position.y = m.current.y + n.current.y),
              v.lookAt(o.current));
          } else
            m.current &&
              (n.current.lerp(r, d),
              o.current.lerp(r, d),
              (v.position.x = m.current.x),
              (v.position.y = m.current.y),
              v.lookAt(0, 0, 0));
        }, -2),
        null
      );
    },
    vereisteModellen = ["hello", "h_star", "cnt"];
  function MeetBeeldlagen({ layers: a, targetRectMapRef: b }) {
    let c = useRef(0),
      d = useRef({
        top: secties.getScrollTopPx(),
        left: secties.getScrollLeftPx(),
      });
    return (
      useFrame(() => {
        let e = c.current++,
          f = secties.getScrollTopPx(),
          g = secties.getScrollLeftPx(),
          h = f - d.current.top,
          i = g - d.current.left;
        ((d.current.top = f), (d.current.left = g));
        let j = b.current;
        if (0 !== h || 0 !== i)
          for (let a of Object.values(j))
            ((a.top -= h), (a.bottom -= h), (a.left -= i), (a.right -= i));
        let k = secties.getViewportHeightPx();
        for (let b = 0; b < a.length; b++) {
          let c = a[b],
            d = c.targetRef.current;
          if (!d) continue;
          let f = j[c.key],
            g = Math.max(1.5 * k, 600),
            h = !f || (f.bottom > -g && f.top < k + g),
            i = e % 12 == b % 12;
          if (!h && !i) continue;
          let l = d.getBoundingClientRect();
          if (f) {
            ((f.left = l.left),
              (f.top = l.top),
              (f.width = l.width),
              (f.height = l.height),
              (f.right = l.right),
              (f.bottom = l.bottom));
            continue;
          }
          j[c.key] = {
            left: l.left,
            top: l.top,
            width: l.width,
            height: l.height,
            right: l.right,
            bottom: l.bottom,
          };
        }
      }, -3),
      null
    );
  }
  let Wereld = ({ sectionPosition: a, domImages: b }) => {
      let [c, d] = useState({}),
        e = useRef({}),
        [f, g] = useState({
          signature: "",
          map: {},
        }),
        j = useCallback((a) => {
          d((b) =>
            b[a]
              ? b
              : {
                  ...b,
                  [a]: !0,
                },
          );
        }, []),
        k = vereisteModellen.every((a) => c[a]),
        l = useMemo(
          () =>
            b.layers
              .map(
                (a) => `plain:${a.key}:${a.imageUrl}:${a.hoverImageUrl ?? ""}`,
              )
              .join("|"),
          [b.layers],
        ),
        m = useCallback(
          (a) => {
            g((b) => {
              let c = b.signature === l ? b.map : {};
              return c[a]
                ? b.signature === l
                  ? b
                  : {
                      signature: l,
                      map: c,
                    }
                : {
                    signature: l,
                    map: {
                      ...c,
                      [a]: !0,
                    },
                  };
            });
          },
          [l],
        ),
        n =
          0 === b.layers.length ||
          b.layers.every((a) => a.uitgesteld || (f.signature === l && f.map[a.key])),
        o = k && n,
        p = useRef(null),
        q = useSmal(),
        { setReadyToLoadHeavy: r, setHeavyLoadProgress: s } =
          useRouteTransitionController(),
        t = secties.findSection(a, "hyper-space")?.ref ?? null,
        [u, v] = useState(!1);
      useEffect(() => {
        if (!t) return;
        let a = "480px 0px 480px 0px",
          b = null,
          c = 0,
          d = 0,
          e = () => {
            let f;
            ((f = t.current) &&
              ((b = new IntersectionObserver(
                ([a]) => {
                  v(a.isIntersecting);
                },
                {
                  root: null,
                  rootMargin: a,
                  threshold: 0,
                },
              )).observe(f),
              1)) ||
              !((d += 1) < 120) ||
              (c = requestAnimationFrame(e));
          };
        return (
          e(),
          () => {
            (cancelAnimationFrame(c), b?.disconnect(), v(!1));
          }
        );
      }, [t]);
      let w = useMemo(
          () =>
            b.layers.map((a) => ({
              key: a.key,
              targetRef: a.targetRef,
            })),
          [b.layers],
        ),
        x = useCallback((a) => e.current[a] ?? null, []),
        y = useMemo(() => b.layers.filter((laag) => !laag.uitgesteld), [b.layers]),
        z = vereisteModellen.length + y.length,
        A = vereisteModellen.reduce((a, b) => (c[b] ? a + 1 : a), 0),
        B = y.reduce(
          (a, b) => (f.signature === l && f.map[b.key] ? a + 1 : a),
          0,
        ),
        C = 0 === z ? 100 : ((A + B) / z) * 100;
      (useEffect(() => {
        (r(!1), s(0));
      }, [r, s]),
        useEffect(() => {
          s(MathUtils.clamp(C, 0, 100));
        }, [C, s]),
        useEffect(() => {
          o && (s(100), r(!0));
        }, [o, r, s]));
      let {
        parallaxEnabled: D,
        parallaxStrength: E,
        parallaxLag: F,
        parallaxRotate: G,
        leaveParallaxLag: H,
      } = instellingenVan({
        cameraParallax: groepInstellingen(
          {
            parallaxEnabled: {
              value: !0,
              label: "Enabled",
            },
            parallaxStrength: {
              value: 1.4,
              min: 0,
              max: 2,
              step: 0.01,
              label: "Strength",
            },
            parallaxLag: {
              value: 0.18,
              min: 0,
              max: 1,
              step: 0.01,
              label: "Lag",
            },
            parallaxRotate: {
              value: 0.12,
              min: 0,
              max: 1,
              step: 0.01,
              label: "Rotate",
            },
            leaveParallaxLag: {
              value: 0.05,
              min: 0,
              max: 1,
              step: 0.01,
              label: "Leave Lag",
            },
          },
          {
            collapsed: !0,
          },
        ),
      });
      return jsx(Fragment, {
        children: jsxs(Canvas, {
          dpr: [1, 2],
          children: [
            jsx(l2, {}),
            jsx(Camera, {
              ref: p,
              makeDefault: !0,
              position: [0, 0, 22],
            }),
            jsx(Pixelraster, {
              overlayColors: l3,
              overlayPixelSize: 4,
            }),
            jsxs(Glaslaag, {
              performancePolicy: l4,
              sectionPosition: a,
              glassHostingSectionNames: l5,
              children: [
                jsx(MeetBeeldlagen, {
                  layers: w,
                  targetRectMapRef: e,
                }),
                jsx(CameraBeweging, {
                  cameraRef: p,
                  parallaxEnabled: D,
                  parallaxStrength: E,
                  parallaxLag: F,
                  parallaxRotate: G,
                  leaveParallaxLag: H,
                  ready: o,
                }),
                jsx(Glasmodel, {
                  model: "/model/hello.gltf",
                  scrollSyncFactor: 0.72,
                  modelPosition: [-0.1, 0, 2],
                  beforeRotation: [0, 240, 0],
                  afterRotation: [0, 90, 0],
                  rotation: [0, 4, 0],
                  scale: q ? 19 : 22,
                  sectionPosition: a,
                  sectionName: "banner",
                  onReady: () => j("hello"),
                  tintEnabled: !0,
                }),
                jsx(Glasmodel, {
                  model: "/model/cursor.glb",
                  scrollSyncFactor: 0.72,
                  modelPosition: [q ? 6.6 : 11.6, q ? -5.6 : -4.2, -3],
                  rotationAxisTilt: [0, 0, 45],
                  beforeRotation: [0, 0, 0],
                  afterRotation: [0, 720, 0],
                  scale: 0.1,
                  sectionPosition: a,
                  sectionName: "banner",
                  tintEnabled: !0,
                  tingColor: ["#009dff", "#009dff", "#64c3ff", "#64c3ff"],
                  onReady: () => j("h_star"),
                }),
                jsx(Achtergrond, {}),
                jsx(Glasmodel, {
                  model: "/model/cnt.gltf",
                  beforeRotation: [-180, 0, 0],
                  rotation: [0, 0, 0],
                  scale: 19,
                  sectionPosition: a,
                  sectionName: "footer",
                  tintEnabled: !0,
                  tingColor: ["#FFFFFF", "#009dff", "#8e9dc4", "#64c3ff"],
                  onReady: () => j("cnt"),
                }),
                jsx(Stickerlaag, {
                  sectionPosition: a,
                  sectionName: "banner",
                }),
                b.layers.map((a) =>
                  jsx(
                    Beeldlaag,
                    {
                      ready: o,
                      imageUrl: a.imageUrl,
                      hoverImageUrl: a.hoverImageUrl,
                      beweging: a.beweging,
                      uitgesteld: a.uitgesteld,
                      targetRef: a.targetRef,
                      layerKey: a.key,
                      getTargetRect: x,
                      onTextureReady: () => m(a.key),
                    },
                    a.key,
                  ),
                ),
                t &&
                  u &&
                  jsx(RuimteCursorMetLader, {
                    targetRef: t,
                    getTargetRect: () => x("hyper-space"),
                    scaleSpinDegrees: 180,
                  }),
                jsx(Effecten, {
                  sectionPosition: a,
                  brightSourceSectionNames: l5,
                }),
              ],
            }),
          ],
        }),
      });
    },
    zelfdeKader = (a, b) =>
      a.name === b.name &&
      0.5 >= Math.abs(a.x - b.x) &&
      0.5 >= Math.abs(a.y - b.y) &&
      0.5 >= Math.abs(a.width - b.width) &&
      0.5 >= Math.abs(a.height - b.height) &&
      a.current_state === b.current_state;
  function Introductie(props) {
    return jsx(Tekst, {
      ...props,
      text: "I’m Kick Zürlohe, an AI power user ready to help you with your next project. A SaaS product, an app, a website or an AI system.",
    });
  }
  let mn = {
      enterSpan: 300,
      exitSpan: (d = 345),
      cycleDist: 300,
      totalDist: 600 + d,
    },
    mo = (() => {
      let a = new Float32Array(301);
      for (let b = 0; b <= 300; b++)
        a[b] = (function (a) {
          let b = a - 150,
            c = 22500 - b * b;
          return c > 0 ? Math.sqrt(c) : 0;
        })(b);
      return a;
    })(),
    mp = new Float32Array(7),
    mq = [0, 1, 2, 3, 4, 5, 6],
    mr = memo(function ({ progress01: a, size: b = 344, className: c = "" }) {
      let d,
        e,
        f = useId().replace(/:/g, ""),
        g = useRef([]);
      return (
        useLayoutEffect(() => {
          !(function (a, b) {
            let c = (b < 0 ? 0 : b > 1 ? 1 : b) * mn.totalDist,
              d = 0,
              e = c;
            c > mn.enterSpan &&
              (c <= mn.enterSpan + mn.cycleDist
                ? ((d = 1), (e = c - mn.enterSpan))
                : ((d = 2), (e = c - mn.enterSpan - mn.cycleDist)));
            let f = 0 === d ? (e / 50) | 0 : 0,
              g = 0;
            for (let b = 0; b < 7; b++) {
              let c = a[b];
              if (!c) continue;
              let h = 0,
                i = !1;
              if (
                (0 === d
                  ? e >= 50 * b &&
                    (i = (h = e - ((f < 6 ? f : 6) - b) * 50) > 0 && h < 300)
                  : (i =
                      1 === d
                        ? (h = (((e + 50 * b) % 300) + 300) % 300) > 0 &&
                          h < 300
                        : (h = e + 50 * b) > 0 && h < 300),
                !i)
              ) {
                c.style.visibility = "hidden";
                continue;
              }
              let j = (function (a) {
                if (a <= 0 || a >= 300) return 0;
                let b = 0 | a,
                  c = a - b;
                return c <= 0 ? mo[b] : mo[b] + (mo[b + 1] - mo[b]) * c;
              })(h);
              if (j <= 0) {
                c.style.visibility = "hidden";
                continue;
              }
              let k = (function (a, b) {
                for (let c = 0; c < b; c++)
                  if (0.5 > Math.abs(mp[c] - a)) return b;
                return ((mp[b] = a), b + 1);
              })(h, g);
              if (k === g) {
                c.style.visibility = "hidden";
                continue;
              }
              g = k;
              let { cx: l, cy: m } = {
                cx: 172,
                cy: 22 + h,
              };
              ((c.style.visibility = "visible"),
                (c.cx.baseVal.value = l),
                (c.cy.baseVal.value = m),
                (c.rx.baseVal.value = j),
                (c.ry.baseVal.value = 0.1 * j));
            }
          })(g.current, a);
        }, [a]),
        jsx("div", {
          className: `pointer-events-none absolute top-1/2 left-1/2 z-0 size-(--sar-size) -translate-x-1/2 -translate-y-1/2 overflow-hidden contain-[layout_paint_style] ${c}`,
          style: {
            "--sar-size": `${b}px`,
          },
          "aria-hidden": !0,
          children: jsxs("svg", {
            width: b,
            height: b,
            viewBox: "0 0 344 344",
            fill: "none",
            xmlns: "http://www.w3.org/2000/svg",
            className: "size-full",
            shapeRendering: "geometricPrecision",
            children: [
              jsx("defs", {
                children: jsx("clipPath", {
                  id: f,
                  children: jsx("polygon", {
                    points:
                      ((d = 20),
                      (e = 324),
                      `${d},22 ${e},22 ${e},322 ${d},322`),
                  }),
                }),
              }),
              jsx("g", {
                clipPath: `url(#${f})`,
                children: mq.map((a) =>
                  jsx(
                    "ellipse",
                    {
                      ref: (b) => {
                        g.current[a] = b;
                      },
                      visibility: "hidden",
                      stroke: "#C0FE04",
                      strokeOpacity: 1,
                      strokeWidth: 2,
                      vectorEffect: "non-scaling-stroke",
                    },
                    a,
                  ),
                ),
              }),
            ],
          }),
        })
      );
    }),
    ms = new Map();
  function mt(a, b, c, d) {
    let e = `${a}\0${b}\0${c}\0${d ?? ""}`,
      f = ms.get(e);
    if (f) return f;
    let g = (function (a, b, c, d) {
      var e;
      let f = 0x811c9dc5;
      if (d) {
        let b = a + "\0" + d;
        for (let a = 0; a < b.length; a++)
          f = Math.imul(f ^ b.charCodeAt(a), 0x1000193);
      } else
        for (let b = 0; b < a.length; b++)
          f = Math.imul(f ^ a.charCodeAt(b), 0x1000193);
      let g =
        ((e = f >>> 0),
        function () {
          let a = (e += 0x6d2b79f5);
          return (
            (a = Math.imul(a ^ (a >>> 15), 1 | a)),
            (((a ^= a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ (a >>> 14)) >>> 0) /
              0x100000000
          );
        });
      return b <= 0
        ? []
        : 1 === b
          ? [0]
          : Array.from(
              {
                length: b,
              },
              (a, d) => {
                let e = (d / (b - 1)) * c * 0.7,
                  f = g() * c * 0.35;
                return Math.min(c, e + f);
              },
            );
    })(a, b, c, d);
    return (ms.set(e, g), g);
  }
  let VerspringendeLetters = memo(function ({
    text: a,
    className: b,
    durationSec: c = 0.23,
    staggerSpreadMs: d = 290,
    groupDelayMs: e = 0,
    play: f = !0,
  }) {
    let g = useMemo(() => Array.from(a), [a]),
      [j, k] = useMemo(() => {
        let b = g.length;
        return [mt(a, b, d), mt(a, b, d, "out")];
      }, [g.length, d, a]),
      l = useRef(!1);
    return (useEffect(() => {
      f && (l.current = !0);
    }, [f]),
    f || l.current)
      ? jsx("span", {
          className: b,
          children: g.map((a, b) => {
            let d = ((f ? j : k)[b] + e) / 1e3;
            return jsx(
              "span",
              {
                className: "hsst-char",
                style: {
                  opacity: +!f,
                  animationName: f ? "hsstFadeIn" : "hsstFadeOut",
                  animationDuration: `${c}s`,
                  animationDelay: `${d}s`,
                  animationTimingFunction: "linear",
                  animationFillMode: "forwards",
                },
                children: " " === a ? " " : a,
              },
              `${b}-${a}`,
            );
          }),
        })
      : jsx("span", {
          className: b,
          style: {
            opacity: 0,
          },
          children: a,
        });
  });
  VerspringendeLetters.displayName = "HyperSpaceStaggerText";
  function my(a, b, c) {
    return Math.min(c, Math.max(b, a));
  }
  let mz = [
      {
        range: [0, 1],
        stage: "seg0-primary",
      },
      {
        range: [2, 3],
        stage: "seg0-secondary",
      },
      {
        range: [4, 5],
        stage: "seg1",
      },
      {
        range: [6, 7],
        stage: "end",
      },
    ],
    mA = ["Innovate", "with", "purpose"],
    mB = ["Innovate", "with a", "human touch"],
    mC = ["FUTURE-FIRST", "ALWAYS"];
  function mD(a) {
    for (let b of mz) {
      let [c, d] = b.range;
      if (a >= c && a <= d) return b.stage;
    }
    return null;
  }
  function mE(a, b) {
    let c = a ? a.height / 8 : 0;
    return c > 1 ? c : Math.max(1, b || secties.getViewportHeightPx());
  }
  function Sterrenveld({
    hyperSection: a,
    sectionRef: b,
    segment0PrimaryLines: c = mA,
    segment0SecondaryLines: d = mB,
  }) {
    let { height: e } = useFormaat(),
      {
        stage: f,
        segment0Reveal: g,
        segment0StaggerGen: j,
        stageScrollProgress01: k,
      } = (function (a, b) {
        let c = usePositie(),
          [d, e] = useState(0),
          f = useRef(a);
        f.current = a;
        let [g, h] = useState(() => mD(0)),
          [j, k] = useState(!1),
          [l, m] = useState(0),
          n = useRef(mD(0)),
          o = useRef(!1),
          p = useRef(null);
        (useEffect(() => {
          let a = () => e((a) => a + 1);
          return (
            window.addEventListener("orientationchange", a, {
              passive: !0,
            }),
            () => window.removeEventListener("orientationchange", a)
          );
        }, []),
          useEffect(() => {
            let a = f.current;
            if (!a) return;
            let d = mE(a, b),
              e = c - a.y,
              g = mD(my(Math.floor(Math.max(0, e) / d), 0, 7));
            if (
              (g !== n.current && ((n.current = g), h(g)),
              "seg0-primary" !== g && "seg0-secondary" !== g)
            ) {
              ((p.current = null), o.current && ((o.current = !1), k(!1)));
              return;
            }
            let i = e >= -(0.2 * d),
              j = p.current;
            if (null === j) {
              ((p.current = i),
                i && ((o.current = !0), k(!0), m((a) => a + 1)));
              return;
            }
            i !== j &&
              ((p.current = i),
              i
                ? ((o.current = !0), k(!0), m((a) => a + 1))
                : ((o.current = !1), k(!1)));
          }, [a?.y, a?.height, d, c, b]));
        let q = (function (a, b, c, d) {
          if (!a || !c) return 0;
          let e = mz.find((a) => a.stage === c);
          if (!e) return 0;
          let f = mE(a, b),
            g = d - a.y,
            [h, i] = e.range,
            j = h * f;
          return my((g - j) / Math.max(1, (i + 1) * f - j), 0, 1);
        })(a, b, g, c);
        return {
          stage: g,
          segment0Reveal: j,
          segment0StaggerGen: l,
          stageScrollProgress01: q,
        };
      })(a, e),
      l = useSchaal();
    return jsx("div", {
      ref: b,
      className: `relative ${overgangKleur} ${l ? "text-white" : "text-l1"}`,
      style: {
        height: `${8 * e}px`,
      },
      children: jsx("div", {
        className:
          "top-0 sticky grid grid-cols-12 grid-rows-6 px-4 lg:px-14 py-18 lg:py-24 w-full",
        style: {
          minHeight: `${e}px`,
        },
        children: jsx(mG, {
          stage: f,
          segment0Reveal: g,
          segment0StaggerGen: j,
          segment0PrimaryLines: c,
          segment0SecondaryLines: d,
          stageScrollProgress01: k,
        }),
      }),
    });
  }
  function mG({
    stage: a,
    segment0Reveal: b,
    segment0StaggerGen: c,
    segment0PrimaryLines: d,
    segment0SecondaryLines: e,
    stageScrollProgress01: f,
  }) {
    switch (a) {
      case "seg0-primary":
      case "seg0-secondary":
        return jsx(mH, {
          stage: a,
          reveal: b,
          staggerGen: c,
          primaryLines: d,
          secondaryLines: e,
        });
      case "seg1":
        return jsx(mI, {
          ringProgress01: f,
        });
      case "end":
        return jsx(mJ, {});
      default:
        return null;
    }
  }
  function mH({
    stage: a,
    reveal: b,
    staggerGen: c,
    primaryLines: d,
    secondaryLines: e,
  }) {
    let f = "seg0-primary" === a,
      g = f ? "primary" : "secondary";
    return jsx("div", {
      className:
        "flex flex-col justify-center items-center col-span-12 row-span-6 font-bold text-[7.2svw] lg:text-[6.8svw] uppercase leading-none",
      style: {
        fontVariationSettings: '"wdth" 120',
      },
      children: (f ? d : e).map((a, d) =>
        jsx(
          VerspringendeLetters,
          {
            text: a,
            play: b,
            groupDelayMs: 100 * d,
          },
          0 === d ? `${c}-${g}-stable-${d}` : `${c}-${g}-${d}`,
        ),
      ),
    });
  }
  function mI({ ringProgress01: a }) {
    return jsxs(Fragment, {
      children: [
        jsx(mr, {
          progress01: a,
        }),
        jsxs("div", {
          className:
            "col-span-8 lg:col-span-4 col-start-1 lg:col-start-7 row-start-2 p-2 font-medium text-[5.6svw] lg:text-3xl leading-tight",
          children: [
            jsx(VerspringendeLetters, {
              text: "Building tomorrow's",
            }),
            jsx("br", {}),
            jsx(VerspringendeLetters, {
              text: "digital products.",
            }),
          ],
        }),
        jsxs("div", {
          className:
            "col-span-8 lg:col-span-4 col-start-5 lg:col-start-9 row-start-3 p-2 font-medium text-[5.6svw] lg:text-3xl leading-tight",
          children: [
            jsx(VerspringendeLetters, {
              text: "Independent by",
            }),
            jsx("br", {}),
            jsx(VerspringendeLetters, {
              text: "design & engineering.",
            }),
          ],
        }),
        jsxs("div", {
          className:
            "col-span-8 lg:col-span-4 col-start-1 lg:col-start-2 row-start-4 p-2 font-medium text-[5.6svw] lg:text-3xl leading-tight",
          children: [
            jsx(VerspringendeLetters, {
              text: "Clarity first.",
            }),
            jsx("br", {}),
            jsx(VerspringendeLetters, {
              text: "Delight second.",
            }),
          ],
        }),
        jsxs("div", {
          className:
            "col-span-8 lg:col-span-4 col-start-5 lg:col-start-4 row-start-5 p-2 font-medium text-[5.6svw] lg:text-3xl leading-tight",
          children: [
            jsx(VerspringendeLetters, {
              text: "Ship in small loops.",
            }),
            jsx("br", {}),
            jsx(VerspringendeLetters, {
              text: "Aim for long arcs.",
            }),
          ],
        }),
      ],
    });
  }
  function mJ() {
    let { ref: a, hasEnteredViewport: b } = useInBeeld({
      threshold: 0.35,
      once: !1,
    });
    return jsx("div", {
      ref: a,
      className:
        "flex flex-col justify-center items-center col-span-12 row-span-6 font-bold text-[7.2svw] lg:text-[6.8svw] uppercase leading-none",
      style: {
        fontVariationSettings: '"wdth" 120',
      },
      children: mC.map((a, c) =>
        jsx(
          VerspringendeLetters,
          {
            text: a,
            play: b,
            groupDelayMs: 100 * c,
          },
          c,
        ),
      ),
    });
  }
  const handtekening = [
    {
      "order": 0,
      "d": "M37.3 50.8 C32.4 70.3 23.4 140.0 19.7 141.8 C17.0 143.5 23.6 113.3 35.9 95.2 C50.5 73.5 85.1 30.9 87.9 43.6 C90.2 58.4 37.7 98.9 31.7 99.2 C39.9 99.4 43.9 126.2 60.0 120.5",
      "strokeWidth": 3.8
    },
    {
      "order": 1,
      "d": "M57.2 98.6 C55.0 107.3 50.6 128.8 64.6 113.4 Q67.0 110.8 70.4 102.8 M59.5 90.9 L60.6 86.6",
      "strokeWidth": 3.8
    },
    {
      "order": 2,
      "d": "M82.8 93.9 C84.5 83.3 70.4 93.6 69.2 111.3 Q70.1 124.4 86.9 103.2 C97.7 87.5 112.0 32.1 101.9 37.4 C93.1 39.3 90.1 90.2 87.3 114.4 C95.0 89.1 108.7 76.9 109.1 88.0 Q108.7 95.3 93.7 101.7 C103.9 101.5 97.7 115.2 119.0 100.2",
      "strokeWidth": 3.8
    },
    {
      "order": 3,
      "d": "M112.4 61.7 Q138.2 30.3 172.7 28.7 C181.7 27.7 156.9 49.7 137.9 79.5 L119.8 108.2 C144.0 97.6 163.0 86.2 178.1 75.7 M123.9 76.5 L166.3 59.9",
      "strokeWidth": 3.8
    },
    {
      "order": 4,
      "d": "M172.3 72.9 C163.9 108.6 179.4 90.8 188.3 66.2 C181.1 98.6 191.9 86.9 197.9 77.4 L202.2 60.0 C197.3 102.1 201.4 74.6 214.6 60.3 Q212.9 80.2 227.3 57.5 C242.8 30.5 232.2 6.2 228.2 20.4 C220.2 48.8 214.3 109.6 238.4 61.2",
      "strokeWidth": 3.8
    },
    {
      "order": 5,
      "d": "M177.3 58.4 L178.1 53.1 M188.0 56.0 L188.9 50.7",
      "strokeWidth": 3.8
    },
    {
      "order": 6,
      "d": "M250.4 55.4 C236.6 53.4 230.7 86.5 245.0 77.1 C255.6 69.6 253.0 48.7 245.5 56.5 C243.2 60.1 264.6 68.6 271.9 18.8 C273.5 -6.1 261.6 4.8 255.4 77.9 C263.5 54.5 274.8 40.7 273.0 55.5 C268.2 80.1 280.7 67.1 285.2 59.9 C308.1 29.2 284.7 43.7 284.0 59.2 C284.4 74.5 301.1 66.6 312.6 49.7",
      "strokeWidth": 3.8
    },
    {
      "order": 7,
      "d": "M39.5 143.5 C112.5 117.0 235.1 83.4 314.4 76.0",
      "strokeWidth": 2.8
    }
  ];
  function Handtekening({ className: a }) {
    let b = useRef([]),
      c = useMemo(
        () => [...handtekening].sort((a, b) => a.order - b.order),
        [],
      ),
      { ref: d, hasEnteredViewport: e } = useInBeeld({
        once: !1,
        threshold: 0.15,
        rootMargin: "0px 0px -8% 0px",
      });
    return (
      useLayoutEffect(() => {
        !(function (a) {
          let b = 0.5;
          for (let c of a) {
            if (!c) continue;
            let a = c.getTotalLength(),
              d = a / 720;
            (c.style.setProperty("--path-len", String(a)),
              c.style.setProperty("--path-dur", `${d}s`),
              c.style.setProperty("--path-delay", `${b}s`),
              (c.style.strokeDasharray = `${a}`),
              (c.style.strokeDashoffset = `${a}`),
              (b += d + 0.03));
          }
        })(b.current);
      }, [c]),
      jsxs(Fragment, {
        children: [
          jsx("style", {
            children: `
        .svg-sign__path {
          opacity: 0;
          fill: none;
          stroke-linecap: butt;
        }
        .svg-sign.is-drawing .svg-sign__path {
          animation:
            svg-sign-show 0s linear var(--path-delay) forwards,
            svg-sign-draw var(--path-dur) cubic-bezier(0.65, 0, 0.35, 1) var(--path-delay) forwards;
        }
        @keyframes svg-sign-draw {
          to { stroke-dashoffset: 0; }
        }
        @keyframes svg-sign-show {
          to { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .svg-sign.is-drawing .svg-sign__path {
            animation: none;
            stroke-dashoffset: 0;
            opacity: 1;
          }
        }
      `,
          }),
          jsx("svg", {
            ref: d,
            viewBox: "0 0 320 154",
            fill: "none",
            xmlns: "http://www.w3.org/2000/svg",
            className: `svg-sign${e ? " is-drawing" : ""}${a ? ` ${a}` : ""}`,
            "aria-hidden": !0,
            children: c.map((a, c) =>
              jsx(
                "path",
                {
                  ref: (a) => {
                    b.current[c] = a;
                  },
                  className: "svg-sign__path",
                  d: a.d,
                  stroke: "#C0FE04",
                  strokeWidth: a.strokeWidth,
                  fill: "none",
                },
                a.order,
              ),
            ),
          }),
        ],
      })
    );
  }
  const Start = function () {
    let [a, b] = useState([]),
      c = useRef(null),
      d = useRef(null),
      e = useRef(null),
      f = useRef(null),
      g = (function (a) {
        let [b, c] = useState([]),
          d = useRef(a);
        useLayoutEffect(() => {
          d.current = a;
        }, [a]);
        let e = useRef(null);
        return (
          useEffect(() => {
            let a = 0,
              b = !1,
              f = (a, b) => {
                if (!b) return null;
                let c = b.getBoundingClientRect(),
                  d = c.left,
                  e = c.top,
                  f = c.left + window.scrollX,
                  g = c.top + scroll.getScrollTopPx(),
                  h = scroll.getContainerEl();
                if (h) {
                  let a = h.getBoundingClientRect();
                  ((d = c.left - a.left),
                    (e = c.top - a.top),
                    (f = d + h.scrollLeft),
                    (g = e + scroll.getScrollTopPx()));
                }
                return {
                  name: a,
                  viewportX: d,
                  viewportY: e,
                  x: f,
                  y: g,
                  width: c.width,
                  height: c.height,
                };
              },
              g = () => {
                b = !1;
                let a = [];
                for (let b of d.current) {
                  let c = f(b.name, b.ref.current);
                  c &&
                    a.push({
                      ...c,
                      ref: b.ref,
                      current_state: b.current_state,
                    });
                }
                c((b) => {
                  if (b.length !== a.length) return a;
                  for (let c = 0; c < b.length; c++) {
                    let d = b[c],
                      e = a[c];
                    if (!d || !e || !zelfdeKader(d, e)) return a;
                  }
                  return b;
                });
              },
              h = () => {
                b || ((b = !0), (a = window.requestAnimationFrame(g)));
              };
            ((e.current = h), h(), window.addEventListener("resize", h));
            let i = window.visualViewport;
            (i?.addEventListener("resize", h),
              window.addEventListener("orientationchange", h));
            let j = scroll.subscribeContainerEl(() => {
              h();
            });
            return () => {
              ((e.current = null),
                window.removeEventListener("resize", h),
                i?.removeEventListener("resize", h),
                window.removeEventListener("orientationchange", h),
                j(),
                window.cancelAnimationFrame(a));
            };
          }, []),
          useEffect(() => {
            if ("u" < typeof document || !document.fonts?.ready) return;
            let a = !1;
            return (
              document.fonts.ready.then(() => {
                a || e.current?.();
              }),
              () => {
                a = !0;
              }
            );
          }, []),
          useEffect(() => {
            e.current?.();
          }, [a]),
          useEffect(() => {
            if ("u" < typeof ResizeObserver) return;
            let a = null,
              b = (b) => {
                (a?.disconnect(), (a = null));
                let c = e.current;
                c && b && (a = new ResizeObserver(() => c())).observe(b);
              };
            b(scroll.getContainerEl());
            let c = scroll.subscribeContainerEl((a) => {
              (b(a), e.current?.());
            });
            return () => {
              (c(), a?.disconnect());
            };
          }, []),
          useEffect(() => {
            if ("u" < typeof ResizeObserver) return;
            let a = e.current;
            if (!a) return;
            let b = [];
            for (let c of d.current) {
              let d = c.ref.current;
              if (!d) continue;
              let e = new ResizeObserver(() => a());
              (e.observe(d), b.push(e));
            }
            return () => {
              for (let a of b) a.disconnect();
            };
          }, [a]),
          b
        );
      })(
        useMemo(
          () => [
            {
              name: "banner",
              ref: c,
            },
            ...a.map(({ href: a, targetRef: b }) => ({
              name: a,
              ref: b,
            })),
            {
              name: "hyper-space",
              ref: e,
            },
            {
              name: "footer",
              ref: f,
            },
          ],
          [a],
        ),
      ),
      k = useMemo(() => g.find((a) => "hyper-space" === a.name), [g]),
      l = useRef([]);
    useEffect(() => {
      l.current = g;
    }, [g]);
    let m = useMemo(
        () => ({
          layers: [
            {
              key: "about",
              imageUrl: "/img/kick.webp",
              targetRef: d,
            },
            ...a.map((a) => ({
              key: a.href,
              beweging: a.beweging,
              uitgesteld: a.uitgesteld,
              imageUrl: a.imageUrl,
              hoverImageUrl: a.hoverImageUrl,
              targetRef: a.targetRef,
            })),
          ],
        }),
        [a],
      ),
      n = useLenis();
    return (
      useEffect(() => {
        if (!n) return;
        let a = sessionStorage.getItem(PENDING_SCROLL_ANCHOR_SESSION_KEY);
        a &&
          (sessionStorage.removeItem(PENDING_SCROLL_ANCHOR_SESSION_KEY),
          n.resize(),
          requestAnimationFrame(() => {
            (n.resize(),
              n.scrollTo(a, {
                lerp: 0.1,
                force: !0,
              }));
          }));
      }, [n]),
      useEffect(() => {
        let a = () => {
          let a,
            b = (a) => l.current.find((b) => b.name === a),
            c = b("banner"),
            d = b("footer"),
            e = Math.max(1, secties.getViewportHeightPx());
          ((a = jZ(
            (function (a) {
              let { scrollTopPx: b, banner: c, footer: d } = a,
                e = Math.max(1, a.viewportHeightPx),
                f = Math.max(1, 0.25 * e),
                g = c ? c.y - b + c.height : e;
              return (
                j0((e - g) / Math.max(1, e - f), 0, 1) *
                j0((d ? d.y - b : 0) / e, 0, 1)
              );
            })({
              scrollTopPx: leesScroll().scrollTop,
              viewportHeightPx: e,
              banner: c ?? null,
              footer: d ?? null,
            }),
          )),
            (function (a, b, c = 0.001) {
              return Math.abs(a - b) > c;
            })(j1, a) && (j1 = a));
        };
        a();
        let b = volgScroll(a),
          c = volgFormaat(a);
        return () => {
          (b(), c());
        };
      }, [g]),
      jsxs(Fragment, {
        children: [
          jsxs("div", {
            ref: c,
            className:
              "grid grid-cols-12 grid-rows-[auto_1fr] px-4 lg:px-14 py-18 lg:py-24 w-full h-dvh lg:h-screen",
            children: [
              jsxs(
                "div",
                {
                  className:
                    "flex flex-col order-2 lg:order-1 lg:grid lg:grid-cols-12 col-span-12 font-mono text-base",
                  children: [
                    jsxs("span", {
                      className:
                        "hidden lg:block lg:col-span-3 xl:col-span-2 lg:col-start-1 xl:col-start-1 p-2 font-sans font-medium text-[4svw] sm:text-2xl lg:text-3xl leading-tight",
                      children: [
                        jsx(Tekst, {
                          text: "Design &",
                          startDelayMs: 300,
                          letterDelayMs: 10,
                        }),
                        jsx("br", {}),
                        jsx(Tekst, {
                          text: "Engineering",
                          startDelayMs: 300,
                          letterDelayMs: 10,
                        }),
                      ],
                    }),
                    jsx(Tekst, {
                      className:
                        "hidden lg:block lg:col-span-3 xl:col-span-2 lg:col-start-4 xl:col-start-5 p-2 text-balance",
                      text: "Thinking in systems. Designing in detail.",
                      startDelayMs: 300,
                      letterDelayMs: 10,
                    }),
                    jsx(Introductie, {
                      className:
                        "col-span-12 lg:col-span-6 xl:col-span-4 lg:col-start-7 xl:col-start-9 mt-auto lg:mt-0 p-2",
                      startDelayMs: 300,
                      letterDelayMs: 10,
                    }),
                  ],
                },
                "home-hero-meta",
              ),
              jsxs("div", {
                className:
                  "flex flex-col self-end order-1 lg:order-2 col-span-12 px-2 font-bold text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw] uppercase leading-none",
                style: {
                  fontVariationSettings: '"wdth" 120',
                },
                children: [
                  jsx(Tekst, {
                    text: "I bring",
                    startDelayMs: 300,
                  }),
                  jsx(Tekst, {
                    text: "craft & taste",
                    startDelayMs: 500,
                  }),
                  jsx(Tekst, {
                    text: "to digital work",
                    startDelayMs: 700,
                  }),
                ],
              }),
            ],
          }),
          jsxs("div", {
            className:
              "grid grid-cols-12 px-4 lg:px-14 py-18 lg:py-24 lg:pb-28 w-full",
            children: [
              jsxs("div", {
                className:
                  "relative col-span-12 sm:col-span-4 lg:col-span-3 p-2",
                children: [
                  jsx(Handtekening, {
                    className:
                      "-top-1/32 -left-1/12 absolute w-3/4 pointer-events-none",
                  }),
                  jsx("div", {
                    ref: d,
                    className: "aspect-square",
                  }),
                ],
              }),
              jsxs("div", {
                className:
                  "flex flex-col justify-start items-start gap-6 col-span-12 sm:col-span-7 lg:col-span-8 sm:col-start-6 lg:col-start-5 text-base lg:text-xl leading-none",
                children: [
                  jsx("p", {
                    className:
                      "p-2 w-full text-balance text-l1 md:text-[4.2svw] text-xl leading-[1.3] md:leading-none select-text",
                    style: {
                      fontFamily: '"tiktok", sans-serif',
                    },
                    children: jsx("span", {
                      children:
                        "I find what makes your business unique and put it on the map. Our only limit? What we can imagine together. So there isn’t one.",
                    }),
                  }),
                  jsx("p", {
                    className:
                      "p-2 w-full text-balance text-l2 md:text-[4.2svw] text-xl leading-[1.3] md:leading-none select-text",
                    style: {
                      fontFamily: '"tiktok", sans-serif',
                    },
                    children: jsxs("span", {
                      children: [
                        "I’m building",
                        " ",
                        jsx(Link, {
                          href: "https://worktailored.com/",
                          target: "_blank",
                          rel: "noopener noreferrer",
                          className:
                            "inline text-l1 underline underline-offset-[0.08em] decoration-solid decoration-(--label-3) transition-[text-decoration-color] duration-150 ease-out lg:[@media(hover:hover)]:hover:decoration-(--label-1)",
                          children: "WorkTailored",
                        }),
                        ". I’ve worked on",
                        " ",
                        jsx(Link, {
                          href: "https://haarlemwonen.com/",
                          target: "_blank",
                          rel: "noopener noreferrer",
                          className:
                            "inline text-l1 underline underline-offset-[0.08em] decoration-solid decoration-(--label-3) transition-[text-decoration-color] duration-150 ease-out lg:[@media(hover:hover)]:hover:decoration-(--label-1)",
                          children: "HaarlemWonen.com",
                        }),
                        ",",
                        " ",
                        jsx(Link, {
                          href: "https://compliance-checker.nl/",
                          target: "_blank",
                          rel: "noopener noreferrer",
                          className:
                            "inline text-l1 underline underline-offset-[0.08em] decoration-solid decoration-(--label-3) transition-[text-decoration-color] duration-150 ease-out lg:[@media(hover:hover)]:hover:decoration-(--label-1)",
                          children: "Compliance\u00a0Checker",
                        }),
                        " and more.",
                      ],
                    }),
                  }),
                ],
              }),
            ],
          }),
          jsx(Werk, {
            onImagesChange: b,
          }),
          jsx(Sterrenveld, {
            sectionRef: e,
            hyperSection: k,
          }),
          jsx(Contact, {
            ref: f,
          }),
          jsx("div", {
            className: "top-0 left-0 -z-1 fixed w-full h-dvh lg:h-screen",
            children: jsx(Wereld, {
              sectionPosition: g,
              domImages: m,
            }),
          }),
        ],
      })
    );
  };
  return {
    Start,
  };
})();
