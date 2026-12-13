import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MdxTableOfContents } from "../inhoud.js";
import { Tekst } from "../letters.js";
import opmaak from "./opmaak.json";
import projecten from "../projecten.json";
import verhalen from "./verhalen.json";
import Rooster from "./Rooster.jsx";
import { Kop, Plaat } from "./onderdelen.jsx";

function Label({ tekst }) {
  return <Tekst text={tekst} startDelayMs={300} scrambleColors={false} />;
}
function afmeting() {
  return window.innerWidth + "×" + window.innerHeight;
}

function Voet({ project, gaNaar }) {
  const ref = useRef();
  const [tekens, zetTekens] = useState("");
  const [maat, zetMaat] = useState(afmeting);
  useLayoutEffect(() => {
    const kopie = ref.current.closest("article").cloneNode(true);
    kopie.querySelector("footer").remove();
    zetTekens([...kopie.textContent.trim()].length.toLocaleString("en-US"));
  }, []);
  useEffect(() => {
    const meet = () => zetMaat(afmeting());
    window.addEventListener("resize", meet);
    return () => window.removeEventListener("resize", meet);
  }, []);
  return (
    <footer
      data-mdx-footer="true"
      ref={ref}
      className="bg-[rgba(var(--label-d),0.03)] mt-16 p-4 lg:p-6 rounded-xl"
    >
      <div className="mb-5 font-sans font-semibold text-l1 text-base">
        Metadata
      </div>
      <dl className="gap-x-6 gap-y-6 grid grid-cols-2 lg:grid-cols-3">
        {[
          ["Project", project.soort],
          ["Dimensions", maat],
          ["Characters", tekens],
        ].map(([naam, waarde], i) => (
          <div key={naam} className="flex flex-col gap-1.5">
            <dt className="font-sans font-semibold text-l1 text-sm">{naam}</dt>
            <dd>
              <Tekst
                text={waarde}
                className="font-mono tabular-nums text-l2 text-sm"
                startDelayMs={300 + i * 60}
                scrambleColors={false}
              />
            </dd>
          </div>
        ))}
      </dl>
      <div className="my-6 border-line border-t border-dashed" />
      <div className="gap-x-6 gap-y-4 grid grid-cols-2 lg:grid-cols-3">
        <div className="hidden lg:block font-sans font-semibold text-l1 text-sm">
          Links
        </div>
        <div className="flex flex-col items-start gap-1 font-mono">
          <a
            className={opmaak.link}
            href="/"
            data-pad="/"
          >
            <Label tekst="Home" />
          </a>
          <button
            type="button"
            className={opmaak.link + " text-left cursor-pointer"}
            onClick={() => gaNaar("/#selected-work")}
          >
            <Label tekst="Work" />
          </button>
          <button
            type="button"
            className={opmaak.link + " text-left cursor-pointer"}
            onClick={() => gaNaar("/#contact")}
          >
            <Label tekst="Contact" />
          </button>
        </div>
        <div className="flex flex-col items-start gap-1 font-mono">
          <a
            className={opmaak.link}
            href={project.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Label tekst="View project ↗" />
          </a>
          <a
            className={opmaak.link}
            href="https://webdesign.bykick.nl/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Label tekst="Made by Webdesign by Kick" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function Artikel({ pad, gaNaar }) {
  const project = projecten.find((item) => "/" + item.slug === pad);
  if (!project) return null;
  const { id, naam, branche, url, soort } = project;
  const verhaal = verhalen[id];
  const spotlight = id === "worktailored";
  const bron = "/studio/projecten/" + id + "/";
  function navigeer(e) {
    const link = e.target.closest("a[data-pad]");
    if (
      !link ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey
    )
      return;
    e.preventDefault();
    gaNaar(link.dataset.pad);
  }
  return (
    <>
      <MdxTableOfContents />
      <article
        key={pad}
        data-mdx-article="true"
        className="mx-auto px-6 py-18 lg:py-24 w-full max-w-[880px] text-l1"
        onClick={navigeer}
      >
        <div className={opmaak.tekst}>
          <header className="pt-[10vh]">
            <h1
              className="font-bold text-3xl! text-l1 lg:text-5xl! leading-tight tracking-tight"
              style={{ fontVariationSettings: '"wdth" 120' }}
            >
              {naam}
            </h1>
            <p className="mt-1 tabular-nums text-l2! text-sm! lg:text-base! leading-relaxed">
              {branche} · {soort}
            </p>
            <div className="mt-2 border-line border-b"></div>
            <p className="pt-3 text-l2! text-sm! lg:text-base! leading-relaxed">
              <a className="projectadres" href={url} target="_blank" rel="noopener noreferrer">
                {soort === "Live"
                  ? new URL(url).hostname
                  : "Open " + soort.toLowerCase()}{" "}
                ↗
              </a>
            </p>
          </header>
          <p>{verhaal.intro}</p>
          {spotlight ? (
            <Rooster />
          ) : (
            <Plaat src={bron + "laptop.webp"} alt={naam + " on desktop"} />
          )}
          {verhaal.sections.map(({ heading, body }, i) => (
            <React.Fragment key={heading}>
              <Kop type="h2" tekst={heading} />
              <p>{body}</p>
              {i === 0 && (
                <div className="apparatenpaar">
                  <Plaat
                    src={bron + "tablet.webp"}
                    alt={naam + " on a tablet"}
                  />
                  <Plaat
                    src={bron + "telefoon.webp"}
                    alt={naam + " on a phone"}
                  />
                </div>
              )}
              {spotlight && i === 1 && (
                <Plaat
                  src={bron + "laptop.webp"}
                  alt="Open shifts on the WorkTailored planning board"
                />
              )}
              {spotlight && i === 2 && (
                <Plaat
                  src="/work/worktailored-hover.webp"
                  alt="The WorkTailored crew at sunset"
                />
              )}
            </React.Fragment>
          ))}
          <Voet project={project} gaNaar={gaNaar} />
        </div>
      </article>
    </>
  );
}
