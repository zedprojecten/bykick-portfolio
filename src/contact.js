import { jsxs, jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { Link } from "./route.jsx";
import { Tekst } from "./letters.js";

export const { contactId, Contact } = (() => {
  let f = "contact",
    g = forwardRef(function (a, c) {
      return jsxs("footer", {
        id: f,
        ref: c,
        className:
          "z-10 relative flex flex-col justify-center p-6 lg:p-16 w-full h-dvh lg:h-screen pointer-events-none",
        children: [
          jsxs("div", {
            className:
              "gap-2 grid grid-cols-12 font-bold text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw] uppercase leading-none",
            style: {
              fontVariationSettings: '"wdth" 120',
            },
            children: [
              jsx(Tekst, {
                text: "Let's",
                className:
                  "col-span-6 md:col-span-5 xl:col-span-4 md:col-start-2 xl:col-start-3 text-left pointer-events-auto",
                startDelayMs: 300,
              }),
              jsx(Tekst, {
                text: "Create",
                className:
                  "col-span-6 md:col-span-5 xl:col-span-4 text-right pointer-events-auto",
                startDelayMs: 300,
                reverse: !0,
              }),
            ],
          }),
          jsx("div", {
            className:
              "gap-2 grid grid-cols-12 font-bold text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw] uppercase leading-none",
            style: {
              fontVariationSettings: '"wdth" 120',
            },
            children: jsx(Tekst, {
              text: "Something",
              className:
                "col-span-12 md:col-start-2 xl:col-start-3 text-left pointer-events-auto",
              startDelayMs: 300,
            }),
          }),
          jsx("div", {
            className:
              "gap-2 grid grid-cols-12 font-bold text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw] uppercase leading-none",
            style: {
              fontVariationSettings: '"wdth" 120',
            },
            children: jsx(Tekst, {
              text: "Extraordinary",
              className:
                "col-span-12 md:col-end-12 xl:col-end-11 text-right pointer-events-auto",
              startDelayMs: 300,
              reverse: !0,
            }),
          }),
          jsx("div", {
            className:
              "absolute inset-0 flex flex-col justify-end px-4 lg:px-14 py-18 lg:py-24 font-mono-2 text-sm lg:text-base",
            children: jsxs("div", {
              className: "flex lg:flex-row flex-col justify-between w-full",
              children: [
                jsx(Link, {
                  className:
                    "block before:absolute relative before:inset-0 p-2 lg:hover:before:border-l1 before:border-2 before:border-transparent active:before:border-l1 before:border-dotted uppercase before:content-[''] before:transition-colors before:duration-200 cursor-pointer pointer-events-auto before:pointer-events-none",
                  href: "mailto:hi@bykick.nl",
                  children: jsx(Tekst, {
                    text: "hi@bykick.nl",
                    startDelayMs: 300,
                  }),
                }),
                jsx("div", {
                  className: "flex flex-row items-center gap-2 lg:gap-4",
                  children: [
                    {
                      href: "https://webdesign.bykick.nl/",
                      label: "Made by Webdesign by Kick",
                    },
                  ].map(({ href: a, label: c }) =>
                    jsx(
                      Link,
                      {
                        className:
                          "block before:absolute relative before:inset-0 p-2 lg:hover:before:border-l1 before:border-2 before:border-transparent active:before:border-l1 before:border-dotted uppercase before:content-[''] before:transition-colors before:duration-200 cursor-pointer pointer-events-auto before:pointer-events-none",
                        href: a,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        children: jsx(Tekst, {
                          text: c,
                          startDelayMs: 300,
                        }),
                      },
                      a,
                    ),
                  ),
                }),
              ],
            }),
          }),
        ],
      });
    });

  const contactId = f;
  const Contact = g;
  return { contactId, Contact };
})();
