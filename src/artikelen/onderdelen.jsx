import React, { useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MdxH1, MdxH2, MdxH3 } from "../inhoud.js";
const koppen = { h1: MdxH1, h2: MdxH2, h3: MdxH3 };
export function Kop({ type, id, tekst }) {
  const Element = koppen[type];
  return <Element id={id}>{tekst}</Element>;
}

export function Plaat({ src, alt }) {
  const [open, zetOpen] = useState(false);
  const ref = useRef();
  const layoutId = useId();
  const achtergrond = "rgba(var(--background-deep), 0.94)";
  useEffect(() => {
    if (!open) return;
    const venster = ref.current.closest(".no-scrollbar");
    const vorige = venster.style.overflow;
    venster.style.overflow = "hidden";
    function sluit(e) {
      if (e.key === "Escape") zetOpen(false);
    }
    window.addEventListener("keydown", sluit);
    return () => {
      venster.style.overflow = vorige;
      window.removeEventListener("keydown", sluit);
    };
  }, [open]);
  return (
    <>
      <motion.img
        ref={ref}
        layoutId={layoutId}
        layoutScroll={false}
        src={src}
        alt={alt}
        loading="lazy"
        tabIndex={0}
        role="button"
        aria-haspopup="dialog"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            zetOpen(true);
          }
        }}
        decoding="async"
        onClick={() => zetOpen(true)}
        style={{ opacity: open ? 0 : 1 }}
        className="block w-full h-auto cursor-zoom-in select-none border border-line bg-[rgba(var(--label-d),0.05)]"
      />
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              key="vergroot"
              className="z-1000 fixed inset-0 isolate flex justify-center items-center overflow-hidden cursor-zoom-out"
              initial={false}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => zetOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label={alt}
            >
              <motion.div
                aria-hidden="true"
                className="z-0 absolute inset-0 backface-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                style={{
                  backgroundColor: achtergrond,
                  transition: "background-color 500ms ease-out",
                }}
              />
              <motion.img
                layoutId={layoutId}
                layoutScroll={false}
                src={src}
                alt={alt}
                className="z-10 relative max-w-[92vw] max-h-[92vh] object-contain pointer-events-none select-none backface-hidden"
              />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
