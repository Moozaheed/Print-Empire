import { useSyncExternalStore } from "react";

/** True while the given CSS media query matches (re-renders when it changes). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Phone layout breakpoint used across the site (matches `@media (max-width: 639px)`). */
export const PHONE_QUERY = "(max-width: 639px)";
