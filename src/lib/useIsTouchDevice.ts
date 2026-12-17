"use client";

import { useEffect, useState } from "react";

/**
 * Assumes touch until the media query proves otherwise. Defaulting to `false`
 * meant phones mounted the whole animation layer — Lenis smooth scroll and the
 * custom cursor overlay — on first render and then tore it down a tick later,
 * paying for work mobile never uses. Desktop now mounts it one tick after
 * hydration instead, which is imperceptible.
 */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(hover: none), (pointer: coarse)");
    setIsTouch(query.matches);
    const listener = (event: MediaQueryListEvent) => setIsTouch(event.matches);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }, []);

  return isTouch;
}
