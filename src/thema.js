import { jsx } from "react/jsx-runtime";
import {
  createContext,
  useState,
  useEffect,
  useMemo,
  useContext,
  useRef,
  useCallback,
  useSyncExternalStore,
} from "react";
import { Tekst } from "./letters.js";

export const { ThemeModeProvider, useThemeMode } = (() => {
  let d = createContext(void 0);

  const ThemeModeProvider = function ({
    children: a,
    defaultTheme: e = "system",
  }) {
    let [f, g] = useState(e),
      [h, i] = useState("light"),
      [j, k] = useState(!1);
    (useEffect(() => {
      k(!0);
    }, []),
      useEffect(() => {
        if (!j) return;
        let a = localStorage.getItem("blue:theme");
        a && ["light", "dark", "system"].includes(a) && g(a);
      }, [j]),
      useEffect(() => {
        if (!j) return;
        localStorage.setItem("blue:theme", f);
        let a = () =>
            "system" === f
              ? window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light"
              : f,
          b = a();
        i(b);
        let c = document.documentElement;
        if (
          (c.classList.remove("light", "dark"),
          c.classList.add(b),
          "system" === f)
        ) {
          let b = window.matchMedia("(prefers-color-scheme: dark)"),
            d = () => {
              let b = a();
              (i(b), c.classList.remove("light", "dark"), c.classList.add(b));
            };
          return (
            b.addEventListener("change", d),
            () => b.removeEventListener("change", d)
          );
        }
      }, [f, j]));
    let l = useMemo(
      () => ({
        theme: f,
        setTheme: g,
        resolvedTheme: h,
      }),
      [f, h],
    );
    return jsx(d.Provider, {
      value: l,
      children: a,
    });
  };
  const useThemeMode = function () {
    let a = useContext(d);
    if (!a) throw Error("useThemeMode must be used within ThemeModeProvider");
    return a;
  };
  return { ThemeModeProvider, useThemeMode };
})();

export const { ShellMediaProvider, useShellMedia } = (() => {
  let d = createContext(void 0),
    e = "blue:sound";

  const ShellMediaProvider = function ({ children: a }) {
    let [f, g] = useState(!1),
      [h, i] = useState(!1),
      [j, k] = useState(!0),
      l = useRef(null),
      [m, n] = useState(!1),
      o = useCallback((a) => {
        (k(a), localStorage.setItem(e, a ? "on" : "off"));
      }, []);
    (useEffect(() => {
      n(!0);
    }, []),
      useEffect(() => {
        m && "off" === localStorage.getItem(e) && k(!1);
      }, [m]),
      useEffect(() => {
        m &&
          (async function () {
            try {
              let a = `url(${window.location.origin.split("#")[0]}/fonts/TikTokSans.ttf)`,
                b = new FontFace("tiktok", a, {
                  display: "block",
                  weight: "100 900",
                });
              (await b.load(), document.fonts.add(b));
              let c = `url(${window.location.origin.split("#")[0]}/fonts/GeistMono[wght].ttf)`,
                d = new FontFace("mono", c, {
                  display: "block",
                  weight: "100 900",
                });
              (await d.load(), document.fonts.add(d));
              let e = `url(${window.location.origin.split("#")[0]}/fonts/DepartureMono-Regular.otf)`,
                f = new FontFace("tronica-mono", e, {
                  display: "block",
                  weight: "400",
                });
              return (await f.load(), document.fonts.add(f), !0);
            } catch (a) {
              return (console.warn("Failed to load fonts:", a), !1);
            }
          })()
            .then((a) => {
              g(!!a);
            })
            .catch((a) => {
              (console.warn("Failed to load fonts:", a), g(!1));
            });
      }, [m]),
      useEffect(() => {
        if (!m) return;
        i(!1);
        let a = new AbortController(),
          b = null,
          c = null;
        return (
          fetch("/klank.mp3", {
            signal: a.signal,
          })
            .then((a) => {
              if (!a.ok) throw Error(`HTTP ${a.status}`);
              return a.blob();
            })
            .then((d) => {
              a.signal.aborted ||
                (((c = new Audio((b = URL.createObjectURL(d)))).loop = !0),
                (c.volume = 0.35),
                (l.current = c),
                i(!0));
            })
            .catch((b) => {
              a.signal.aborted || console.warn("Failed to load BGM:", b);
            }),
          () => {
            (a.abort(),
              l.current === c && (l.current = null),
              c && (c.pause(), c.removeAttribute("src"), c.load()),
              b && URL.revokeObjectURL(b));
          }
        );
      }, [m]));
    let p = useRef(j);
    return (
      (p.current = j),
      useEffect(() => {
        if (!m) return;
        let a = (a) => {
          a.defaultPrevented ||
            a.repeat ||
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
            })(a.target) ||
            ("s" === a.key.toLowerCase() && o(!p.current));
        };
        return (
          window.addEventListener("keydown", a),
          () => window.removeEventListener("keydown", a)
        );
      }, [m, o]),
      useEffect(() => {
        if (!m || !h) return;
        let a = l.current;
        if (!a) return;
        if (!j) return void a.pause();
        let b = () => {
          a.play().catch(() => {});
        };
        b();
        let c = () => {
          (b(), document.removeEventListener("pointerdown", c));
        };
        return (
          document.addEventListener("pointerdown", c, {
            passive: !0,
          }),
          () => document.removeEventListener("pointerdown", c)
        );
      }, [m, h, j]),
      jsx(d.Provider, {
        value: {
          fontsReady: f,
          soundEnabled: j,
          muziek: l,
          setSoundEnabled: o,
        },
        children: a,
      })
    );
  };
  const useShellMedia = function () {
    let a = useContext(d);
    if (!a) throw Error("useShellMedia must be used within ShellMediaProvider");
    return a;
  };
  return { ShellMediaProvider, useShellMedia };
})();

export const { Themaknop, Geluidknop, useBrowser } = (() => {
  let b, c, d;
  var e, f, g, h;
  let m = ["light", "dark", "system"];
  let o = ["|", "/", "-", "\\"];
  function p({ enabled: a, delay: b, scrambleColors: c }) {
    let [d, e] = useState(0);
    useEffect(() => {
      if (!a) return;
      let b = window.setInterval(() => {
        e((a) => (a + 1) % o.length);
      }, 130);
      return () => window.clearInterval(b);
    }, [a]);
    let f = a ? o[d] : "·";
    return jsx(Tekst, {
      text: `SOUND[${f}]`,
      startDelayMs: b,
      letterDelayMs: 80,
      scrambleColors: c,
    });
  }
  let q = (a, b) => {
      let c = a.find(({ brand: a }) => b.test(a));
      return c?.brand ?? null;
    },
    r = (() => {
      if ("u" < typeof navigator) return "Unknown";
      let a = navigator.userAgent,
        b = (() => {
          if ("u" < typeof navigator) return [];
          let a = navigator.userAgentData?.brands;
          return Array.isArray(a) ? a : [];
        })();
      for (let a of [
        /Microsoft Edge/i,
        /Opera/i,
        /Brave/i,
        /Arc/i,
        /Vivaldi/i,
        /Samsung Internet/i,
        /Yandex/i,
        /Firefox/i,
        /Google Chrome/i,
        /Chromium/i,
        /Safari/i,
      ]) {
        let c = q(b, a);
        if (c) return c;
      }
      return /Edg\//.test(a)
        ? "Microsoft Edge"
        : /OPR\//.test(a)
          ? "Opera"
          : /Brave\//.test(a)
            ? "Brave"
            : /Arc\//.test(a)
              ? "Arc"
              : /Vivaldi\//.test(a)
                ? "Vivaldi"
                : /SamsungBrowser\//.test(a)
                  ? "Samsung Internet"
                  : /YaBrowser\//.test(a)
                    ? "Yandex Browser"
                    : /Firefox\//.test(a) || /FxiOS\//.test(a)
                      ? "Firefox"
                      : /Chrome\/|CriOS\//.test(a)
                        ? "Google Chrome"
                        : /Safari\//.test(a)
                          ? "Safari"
                          : "Unknown";
    })(),
    s = () => () => {},
    t = () => r,
    u = () => "Unknown";

  const Themaknop = function ({
    light: a = "1",
    dark: b = "2",
    system: c = "3",
    onClick: d,
    onKeyDown: e,
    onMouseEnter: f,
    onMouseLeave: g,
    onFocus: h,
    onBlur: n,
    startDelayMs: o = 600,
    scrambleColors: p = !0,
    ...q
  }) {
    let { theme: r, setTheme: s } = useThemeMode(),
      [t, u] = useState(!1);
    useEffect(() => {
      let a = (a) => {
        if (
          a.defaultPrevented ||
          a.repeat ||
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
        let b = a.key.toLowerCase();
        "l" === b
          ? (u(!0), s("light"))
          : "d" === b
            ? (u(!0), s("dark"))
            : "a" === b && (u(!0), s("system"));
      };
      return (
        window.addEventListener("keydown", a),
        () => window.removeEventListener("keydown", a)
      );
    }, [s]);
    let v = () => {
        let a = m.indexOf(r);
        s(m[(a + 1) % m.length]);
      },
      w = "light" === r ? a : "dark" === r ? b : c;
    return jsx("span", {
      role: "button",
      tabIndex: 0,
      "aria-label": `Theme: ${r}`,
      onClick: (a) => {
        (d?.(a), a.defaultPrevented || (u(!0), v()));
      },
      onKeyDown: (a) => {
        (e?.(a),
          a.defaultPrevented ||
            (("Enter" === a.key || " " === a.key) &&
              (a.preventDefault(), u(!0), v())));
      },
      onMouseEnter: f,
      onMouseLeave: g,
      onFocus: h,
      onBlur: n,
      ...q,
      children: jsx(
        Tekst,
        {
          text: w,
          startDelayMs: t ? 100 : o,
          scrambleColors: p,
        },
        r,
      ),
    });
  };
  const Geluidknop = function ({
    onClick: a,
    onKeyDown: b,
    onMouseEnter: c,
    onMouseLeave: d,
    onFocus: e,
    onBlur: f,
    className: g,
    startDelayMs: h = 600,
    scrambleColors: k = !0,
    ...l
  }) {
    let { soundEnabled: m, setSoundEnabled: o } = useShellMedia(),
      [q, r] = useState(!1);
    return jsx("span", {
      role: "button",
      tabIndex: 0,
      "aria-label": m
        ? "Sound playing, click to pause"
        : "Sound paused, click to play",
      "aria-pressed": m,
      onClick: (b) => {
        (a?.(b), b.defaultPrevented || (r(!0), o(!m)));
      },
      onKeyDown: (a) => {
        (b?.(a),
          a.defaultPrevented ||
            (("Enter" === a.key || " " === a.key) &&
              (a.preventDefault(), r(!0), o(!m))));
      },
      onMouseEnter: c,
      onMouseLeave: d,
      onFocus: e,
      onBlur: f,
      className: `inline-flex shrink-0 items-baseline gap-0 ${g ?? ""} normal-case`,
      ...l,
      children: jsx(
        p,
        {
          enabled: m,
          delay: q ? 100 : h,
          scrambleColors: k,
        },
        m ? "on" : "off",
      ),
    });
  };
  const useBrowser = () => useSyncExternalStore(s, t, u);
  return { Themaknop, Geluidknop, useBrowser };
})();
