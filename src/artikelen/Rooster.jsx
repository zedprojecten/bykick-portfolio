import React, { useRef, useState } from "react";
import "./rooster.css";

const basis = "/studio/projecten/worktailored/";
const schermen = [
  {
    naam: "Schedule",
    uitleg:
      "Weekly schedule with assigned shifts and open positions for each crew.",
    bestand: "laptop.webp",
    breedte: 1288,
    hoogte: 966,
  },
  {
    naam: "Overview",
    uitleg:
      "Team dashboard with leave requests, expiring certificates and upcoming shifts.",
    bestand: "tablet.webp",
    breedte: 1288,
    hoogte: 966,
  },
  {
    naam: "Nova",
    uitleg:
      "On the phone, Nova adds a forklift driver to Sunday's crew at Dock West.",
    bestand: "telefoon.webp",
    breedte: 424,
    hoogte: 904,
  },
];

export default function Rooster() {
  const [index, kies] = useState(0);
  const veeg = useRef(null);
  const knoppen = useRef([]);
  const vergroting = useRef(null);
  const scherm = schermen[index];

  function wissel(stap, focus) {
    const volgend = (index + stap + schermen.length) % schermen.length;
    kies(volgend);
    if (focus) knoppen.current[volgend].focus({ preventScroll: true });
  }

  function toets(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const stap = {
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -index,
      End: schermen.length - index - 1,
    }[e.key];
    if (stap === undefined) return;
    e.preventDefault();
    wissel(stap, true);
  }

  function begin(e) {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    veeg.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  function einde(e) {
    const start = veeg.current;
    if (start?.id !== e.pointerId) return;
    veeg.current = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > Math.max(32, 1.4 * Math.abs(dy))) {
      wissel(dx < 0 ? 1 : -1);
    }
  }

  return (
    <figure className="wt-rooster" aria-label="WorkTailored">
      <div
        className="wt-podium"
        data-beeld={index}
        onPointerDown={begin}
        onPointerUp={einde}
        onPointerCancel={() => {
          veeg.current = null;
        }}
        aria-live="polite"
      >
        {schermen.map((beeld, i) => (
          <img
            key={beeld.bestand}
            width={beeld.breedte}
            height={beeld.hoogte}
            src={basis + beeld.bestand}
            alt={beeld.uitleg}
            aria-hidden={i !== index}
            className={
              beeld.bestand === "telefoon.webp" ? "wt-telefoon" : undefined
            }
            draggable="false"
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
      <figcaption className="wt-bediening" onKeyDown={toets}>
        {schermen.map((beeld, i) => (
          <button
            key={beeld.naam}
            type="button"
            ref={(knop) => {
              knoppen.current[i] = knop;
            }}
            aria-pressed={i === index}
            onClick={() => kies(i)}
          >
            <span>{beeld.naam}</span>
          </button>
        ))}
        <button
          type="button"
          className="wt-vergroot"
          aria-haspopup="dialog"
          aria-label={"Enlarge " + scherm.naam}
          onClick={() => vergroting.current.showModal()}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </button>
      </figcaption>
      <dialog ref={vergroting} aria-label={scherm.naam}>
        <button type="button" onClick={() => vergroting.current.close()}>
          Close [×]
        </button>
        <div
          className="wt-detail"
          tabIndex={0}
          role="region"
          aria-label="Full-size screenshot"
        >
          <img
            key={scherm.bestand}
            width={scherm.breedte}
            height={scherm.hoogte}
            src={basis + scherm.bestand}
            alt={scherm.uitleg}
            loading="lazy"
          />
        </div>
      </dialog>
    </figure>
  );
}
