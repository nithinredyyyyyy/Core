import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

function scrollPosition() {
  return window.scrollY || document.scrollingElement?.scrollTop || 0;
}

export function useRouteScroll() {
  const location = useLocation();
  const navigation = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const previousKey = useRef(location.key);

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    const key = location.key;
    const changedEntry = previousKey.current !== key;
    previousKey.current = key;
    const saved = navigation === "POP" ? positions.current.get(key) : undefined;
    const hash = location.hash.slice(1);
    const applyPosition = () => {
      if (hash) {
        let target: HTMLElement | null = null;
        try {
          target = document.getElementById(decodeURIComponent(hash));
        } catch {
          // Invalid fragments must not break navigation.
        }
        if (target) {
          target.scrollIntoView({ block: "start", behavior: "instant" });
          return;
        }
      }
      window.scrollTo({ top: saved ?? 0, left: 0, behavior: "instant" });
    };
    if (changedEntry || hash) applyPosition();
    const frame =
      changedEntry || hash ? requestAnimationFrame(applyPosition) : 0;
    const timer = hash ? window.setTimeout(applyPosition, 200) : 0;
    const remember = () => positions.current.set(key, scrollPosition());
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      window.removeEventListener("scroll", remember);
      if (frame) cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
    };
  }, [location.key, location.hash, navigation]);
}
