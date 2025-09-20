import { useEffect, useState } from "react";

/**
 * Custom hook for media query
 * @param {string} query - CSS media query string
 * @returns {boolean} - true if query matches, else false
 */
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);

    const handler = (event) => setMatches(event.matches);

    mediaQueryList.addEventListener("change", handler);
    return () => mediaQueryList.removeEventListener("change", handler);
  }, [query]);

  return matches;
}
