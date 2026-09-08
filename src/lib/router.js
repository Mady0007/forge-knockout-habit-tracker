import { useEffect, useState } from "react";

// Minimal hash router. No new dependency, works with a plain Vercel static
// deploy (no rewrite rules needed since the path never changes, only #hash),
// and back/forward + shareable links work for free.

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = Object.fromEntries(new URLSearchParams(query || ""));
  return { path: path || "home", params };
}

export function navigate(path, params) {
  const query = params ? "?" + new URLSearchParams(params).toString() : "";
  window.location.hash = `/${path}${query}`;
}

export function useRoute() {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    function onHashChange() {
      setRoute(currentRoute());
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return route;
}
