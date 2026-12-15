import { Plane, Raycaster, Vector3 } from "three";

export function volgLogo(ruimte, motor, navigatie) {
  const { UI, cubeSize } = ruimte.containerparticles;
  const straal = new Raycaster();
  const vlak = new Plane(new Vector3(0, 0, 1));
  const punt = new Vector3();
  let vinger;

  // De deeltjes bewegen in een cilinder. Projecteer de aanraking op het
  // midden van het actieve volume en laat de pijlen en titel bereikbaar.
  function opLogo(x, y) {
    const { mesh } = ruimte.containerparticles;
    straal.setFromCamera(
      { x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight },
      ruimte.camera,
    );
    vlak.constant = -mesh.position.z;
    if (!straal.ray.intersectPlane(vlak, punt)) return false;
    mesh.worldToLocal(punt);
    const { uWidth } = UI.arrows.mesh.material.uniforms;
    const breedte = Math.min(0.275, UI.group.scale.x * uWidth.value);
    return (
      Math.abs(punt.x) < breedte &&
      Math.abs(punt.y) < cubeSize * 0.5 &&
      !straal.intersectObject(UI.bottom.box, false).length
    );
  }

  // De motor leest de pointer al voor hetzelfde stromingsveld als de muis.
  // Laat die invoer intact. Alleen een veeg die op het logo begint is
  // gereserveerd, ook als de vinger daarna het glas verlaat.
  const wissel = UI.changeLink.bind(UI);
  UI.changeLink = (stap) => {
    if (vinger == null) wissel(stap);
  };
  motor.houder.addEventListener("pointerdown", (e) => {
    if (
      e.pointerType !== "touch" ||
      !e.isPrimary ||
      !motor.inBeeld ||
      !navigatie.bijGlas ||
      !UI.enabled ||
      !opLogo(e.clientX, e.clientY)
    )
      return;
    vinger = e.pointerId;
    e.target.setPointerCapture(vinger);
  });
  // Lenis mag bij het eerste contact een eerdere scroll afremmen. Zonder
  // touchmove krijgt het bij loslaten ook geen snelheid om uit te lopen.
  motor.houder.addEventListener(
    "touchmove",
    (e) => {
      if (vinger != null) e.stopPropagation();
    },
    { passive: true },
  );

  function los(e) {
    if (vinger === e.pointerId) vinger = null;
  }
  for (const naam of ["pointerup", "pointercancel", "lostpointercapture"])
    motor.houder.addEventListener(naam, los);
  window.addEventListener("blur", () => {
    vinger = null;
  });
}
