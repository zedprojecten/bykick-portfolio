import { readFileSync } from "node:fs";

// Vastgelegde Studio-uitgave 6376809 uit Webdesign by Kick. De losse site
// houdt zijn eigen ingang. Geen runtime-afhankelijkheid van een ander domein.
const lees = (bestand) =>
  readFileSync(new URL(bestand, import.meta.url), "utf8");

export function ingebouwdeMotor() {
  let js = lees("wereld.js");
  function vervang(oud, nieuw) {
    if (js.split(oud).length !== 2)
      throw Error("Onbekende Studio-versie bij " + oud.toString().slice(0, 60));
    js = js.replace(oud, () => nieuw);
  }
  // Behoud de componenten en de originele effecten. Het portfolio beheert
  // de start, de geschiedenis, de volumeknop en het scrollvlak.
  vervang(/function eN\(i\)\{.*?(?=class tN)/s, "function eN(){return []}");
  vervang("await f.ready,f.start(),s(()=>!0)", "await f.ready,s(f)");
  vervang(
    "this.scroll.targetY1=ie.lerpFPSLimited(this.scroll.targetY1,this.scroll.targetY2,.075,100*this.scrollMultiplier),this.scroll.y=ie.lerpFPS(this.scroll.y,this.scroll.targetY1,.15)",
    "this.scroll.y=this.scroll.targetY1=this.scroll.targetY2",
  );
  vervang(
    'window.open(this.els[t].data.link,"_blank","noopener,noreferrer")',
    'Q.emit("studio_link",this.els[t].data.link)',
  );
  vervang(
    "Math.abs(e.dragged.x)>100&&Math.abs(e.swipeVelocity.x)>1e3",
    "Math.abs(e.dragged.x)>Math.max(58,Math.abs(e.dragged.y))&&Math.abs(e.swipeVelocity.x)>360",
  );
  vervang(
    'document.addEventListener("dblclick",this.boundPreventDefault)',
    'e.addEventListener("dblclick",this.boundPreventDefault)',
  );
  vervang(
    'document.removeEventListener("dblclick",this.boundPreventDefault)',
    'U(this,ci).removeEventListener("dblclick",this.boundPreventDefault)',
  );
  // Bij een sprong over de grens krijgt de vorige meteoriet geen laatste
  // tekenbeurt. Laat ook dan zijn klikvlak los vóór de rondgang begint.
  vervang(
    "s.options.rand=Math.random()}):(this._shardVolume=0,",
    "s.options.rand=Math.random()}):(this.cubes.forEach(s=>s.mouseFrost?.interaction.disable()),this._shardVolume=0,",
  );
  vervang('Q.emit("keydown",i)', 'he.active&&Q.emit("keydown",i)');
  vervang(
    "re.ticker.add((i,e,t)=>{const s=Math.round((i-um)*1e3);",
    "let rust=false;re.ticker.add((i,e,t)=>{if(rust){um=i;return}const s=Math.round((i-um)*1e3);",
  );
  js +=
    '\nexport { Q as gebeurtenissen, he as scherm };export function pauzeer(waarde){rust=waarde;Q.emit("webgl_render_active",!waarde)}';
  const start = lees("start.js");
  const begin = start.indexOf('const ut=document.createElement("style")');
  const einde = start.indexOf("export{Ft as S");
  if (begin < 0 || einde < begin) throw Error("Studio-ingang ontbreekt");
  return new Map([
    ["/warehouse/inhoud.js", lees("../src/studio/inhoud.js")],
    ["/warehouse/assets/start.js", start.slice(0, begin) + start.slice(einde)],
    ["/warehouse/assets/wereld.js", js],
  ]);
}

export function studioIngang() {
  const bestanden = ingebouwdeMotor();
  return {
    name: "studio-ingang",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const js = bestanden.get(req.url.split("?")[0]);
        if (!js) return next();
        res.setHeader("Content-Type", "text/javascript; charset=utf-8");
        res.end(js);
      });
    },
    generateBundle() {
      for (const [pad, source] of bestanden)
        this.emitFile({ type: "asset", fileName: pad.slice(1), source });
    },
  };
}
