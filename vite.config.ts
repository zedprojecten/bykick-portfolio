import { defineConfig } from "vite";
import { studioIngang } from "./studio-bron/inbouw.mjs";
import react from "@vitejs/plugin-react";
import projecten from "./src/projecten.json";

export default defineConfig({
  plugins: [
    react(),
    studioIngang(),
    {
      name: "projectpaginas",
      // Geef iedere projectlink zijn eigen ingang, ook bij delen of herladen.
      generateBundle: {
        order: "post",
        handler(_opties, bundel) {
          const start = bundel["index.html"];
          if (start?.type !== "asset") this.error("Ingang van het portfolio ontbreekt");
          for (const { slug, naam } of projecten) {
            const titel = naam.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
            this.emitFile({
              type: "asset",
              fileName: slug + "/index.html",
              source: String(start.source).replace("<title>", () => "<title>" + titel + " | "),
            });
          }
        },
      },
    },
  ],
});
