import React, { useSyncExternalStore } from "react";
export function adres(pad) {
  if (!pad.startsWith("/")) return pad;
  const [pagina, zoek] = pad.split("?");
  return pagina.replace(/\/?$/, "/") + (zoek ? "?" + zoek : "");
}
export function Link({ href, ...props }) {
  return <a href={adres(href)} {...props} />;
}
function volg(fn) {
  window.addEventListener("popstate", fn);
  return () => window.removeEventListener("popstate", fn);
}
export function usePathname() {
  return useSyncExternalStore(
    volg,
    () => location.pathname.replace(/\/$/, "") || "/",
  );
}
function wissel(pad, methode) {
  history[methode](null, "", adres(pad));
  window.dispatchEvent(new PopStateEvent("popstate"));
}
const router = {
  push: (pad) => wissel(pad, "pushState"),
  replace: (pad) => wissel(pad, "replaceState"),
};
export function useRouter() {
  return router;
}
