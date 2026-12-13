import { jsxs, jsx } from "react/jsx-runtime";
import { isValidElement, useCallback, useState, useEffect } from "react";
import { scroll } from "./scroll.js";
import { usePathname } from "./route.jsx";

export const {
  MDX_HEADING_ANCHOR_OFFSET_PX,
  MdxH1,
  MdxH2,
  MdxH3,
  MdxH4,
  MdxH5,
  MdxH6,
  scrollToMdxAnchorTarget,
} = (() => {
  function e(a) {
    let b = scroll.getContainerEl();
    if (b) {
      let c =
        a.getBoundingClientRect().top -
        b.getBoundingClientRect().top +
        b.scrollTop -
        96;
      scroll.lenisScrollTo(Math.max(0, c), {
        lerp: 0.1,
      });
      return;
    }
    a.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
  function f(a) {
    return `#${encodeURIComponent(a)}`;
  }
  let g = {
    1: "mt-12 text-2xl leading-tight lg:mt-14 lg:text-[28px]",
    2: "mt-10 text-xl leading-tight lg:mt-12 lg:text-2xl",
    3: "mt-8 text-lg leading-snug lg:mt-10 lg:text-xl",
    4: "mt-7 text-base leading-snug lg:mt-8 lg:text-lg",
    5: "mt-6 text-sm leading-snug lg:mt-7 lg:text-[17px]",
    6: "mt-6 text-sm leading-snug uppercase tracking-wide lg:mt-6 lg:text-base lg:normal-case lg:tracking-normal",
  };
  function h(a) {
    let d = function ({ children: d, id: h, className: i, ...j }) {
      let k = (function a(b) {
          return "string" == typeof b
            ? b
            : "number" == typeof b
              ? String(b)
              : b
                ? Array.isArray(b)
                  ? b.map(a).join("")
                  : isValidElement(b)
                    ? a(b.props.children)
                    : ""
                : "";
        })(d),
        l =
          h ||
          k
            .trim()
            .toLowerCase()
            .replace(/[\s\u3000]+/g, "-")
            .replace(/[^\w\u4e00-\u9fff-]+/g, "")
            .replace(/-{2,}/g, "-")
            .replace(/^-+|-+$/g, "") ||
          void 0,
        m = useCallback(
          async (a) => {
            if (!l) return;
            a.preventDefault();
            let b = "u" > typeof document ? document.getElementById(l) : null;
            b && e(b);
            {
              let a = f(l);
              history.replaceState(null, "", a);
              let b = `${window.location.origin}${window.location.pathname}${window.location.search}${a}`;
              try {
                await navigator.clipboard?.writeText(b);
              } catch {}
            }
          },
          [l],
        ),
        n = [
          "group relative scroll-mt-24 font-semibold tracking-tight text-l1 [&:first-child]:mt-0",
          g[a],
          i,
        ]
          .filter(Boolean)
          .join(" "),
        o = l
          ? jsxs("a", {
              href: f(l),
              onClick: m,
              "aria-label": `Copy link to ${k}`,
              className: "relative inline-block text-inherit no-underline",
              children: [
                jsx("span", {
                  "aria-hidden": "true",
                  className:
                    "absolute top-0 right-full mr-2 hidden text-l3 opacity-0 transition-opacity select-none lg:inline lg:group-hover:opacity-100 lg:hover:text-l1",
                  children: "#",
                }),
                d,
              ],
            })
          : d;
      switch (a) {
        case 1:
          return jsx("h1", {
            id: l,
            className: n,
            ...j,
            children: o,
          });
        case 2:
          return jsx("h2", {
            id: l,
            className: n,
            ...j,
            children: o,
          });
        case 3:
          return jsx("h3", {
            id: l,
            className: n,
            ...j,
            children: o,
          });
        case 4:
          return jsx("h4", {
            id: l,
            className: n,
            ...j,
            children: o,
          });
        case 5:
          return jsx("h5", {
            id: l,
            className: n,
            ...j,
            children: o,
          });
        case 6:
          return jsx("h6", {
            id: l,
            className: n,
            ...j,
            children: o,
          });
      }
    };
    return ((d.displayName = `MdxH${a}`), d);
  }
  let i = h(1),
    j = h(2),
    k = h(3),
    l = h(4),
    m = h(5),
    n = h(6);

  const MDX_HEADING_ANCHOR_OFFSET_PX = 96;
  const MdxH1 = i;
  const MdxH2 = j;
  const MdxH3 = k;
  const MdxH4 = l;
  const MdxH5 = m;
  const MdxH6 = n;
  const scrollToMdxAnchorTarget = function (a) {
    e(a);
  };
  return {
    MDX_HEADING_ANCHOR_OFFSET_PX,
    MdxH1,
    MdxH2,
    MdxH3,
    MdxH4,
    MdxH5,
    MdxH6,
    scrollToMdxAnchorTarget,
  };
})();

export const { MdxTableOfContents } = (() => {
  const MdxTableOfContents = function () {
    let a = usePathname(),
      g = scroll.useContainerEl(),
      [h, i] = useState([]),
      [j, k] = useState(null);
    return (useEffect(() => {
      let a = () => {
        let a = document.querySelector("article[data-mdx-article]");
        a instanceof HTMLElement
          ? i(
              (function (a) {
                let b = a.querySelectorAll("h1, h2, h3"),
                  c = [];
                for (let a of b) {
                  if (!(a instanceof HTMLElement)) continue;
                  let b = a.tagName.toLowerCase();
                  if ("h1" !== b && "h2" !== b && "h3" !== b) continue;
                  let d = a.id;
                  if (!d) continue;
                  let e = Number(b.slice(1));
                  c.push({
                    id: d,
                    label: (function (a) {
                      let b = a.cloneNode(!0);
                      return (
                        b
                          .querySelectorAll('span[aria-hidden="true"]')
                          .forEach((a) => a.remove()),
                        (b.textContent ?? "").replace(/\s+/g, " ").trim()
                      );
                    })(a),
                    level: e,
                  });
                }
                return c;
              })(a),
            )
          : i([]);
      };
      a();
      let b = window.setTimeout(a, 0),
        c = window.setTimeout(a, 150);
      return () => {
        (window.clearTimeout(b), window.clearTimeout(c));
      };
    }, [a]),
    useEffect(() => {
      if (0 === h.length) return;
      let a = () => {
        let a = h
          .map((a) => document.getElementById(a.id))
          .filter((a) => null !== a);
        0 === a.length ||
          k(
            (function (a) {
              if (0 === a.length) return null;
              let b = a[0],
                c = MDX_HEADING_ANCHOR_OFFSET_PX;
              for (let d of a) d.getBoundingClientRect().top <= c && (b = d);
              return b.id || null;
            })(a) ?? h[0].id,
          );
      };
      a();
      let b = g ?? window;
      (b.addEventListener("scroll", a, {
        passive: !0,
      }),
        window.addEventListener("resize", a));
      let c = document.querySelector("article[data-mdx-article]"),
        d =
          "u" > typeof ResizeObserver && c
            ? new ResizeObserver(() => a())
            : null;
      d?.observe(c);
      let f = window.setTimeout(a, 100);
      return () => {
        (b.removeEventListener("scroll", a),
          window.removeEventListener("resize", a),
          d?.disconnect(),
          window.clearTimeout(f));
      };
    }, [h, a, g]),
    0 === h.length)
      ? null
      : jsx("nav", {
          "aria-label": "On this page",
          className:
            "pointer-events-auto fixed inset-y-0 left-0 z-20 hidden min-h-0 w-[320px] flex-col overflow-hidden 2xl:flex pl-14 pr-2",
          children: jsx("div", {
            className: "flex flex-col flex-1 min-h-0 overflow-hidden",
            children: jsx("div", {
              className:
                "flex-1 min-h-0 overflow-y-auto overscroll-y-contain no-scrollbar",
              children: jsx("div", {
                className: "box-border flex min-h-full flex-col py-7",
                children: jsx("div", {
                  className:
                    "flex min-h-0 flex-1 flex-col justify-center gap-1 p-2 text-sm leading-snug text-l2",
                  children: h.map((a, c) => {
                    let d = 1 === a.level ? 0 : 2 === a.level ? 8 : 16,
                      f = `#${encodeURIComponent(a.id)}`;
                    return jsx(
                      "a",
                      {
                        href: f,
                        title: a.label,
                        "aria-current": a.id === j ? "location" : void 0,
                        className: `block min-w-0 shrink-0 cursor-pointer truncate rounded-md py-0.5 transition-colors hover:text-l1 ${a.id === j ? "text-l1" : "text-l2"}`,
                        style: {
                          paddingLeft: `${d}px`,
                        },
                        onClick: (b) => {
                          (b.preventDefault(), k(a.id));
                          let c = document.getElementById(a.id);
                          (c && scrollToMdxAnchorTarget(c),
                            history.replaceState(null, "", f));
                        },
                        children: a.label,
                      },
                      `${a.id}-${c}`,
                    );
                  }),
                }),
              }),
            }),
          }),
        });
  };
  return { MdxTableOfContents };
})();
