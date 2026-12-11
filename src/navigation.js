import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { expandSection, slidePage } from "./page-motion.js";

function readPath() {
  return location.hash.startsWith("#/") ? location.hash.slice(1) : "/";
}

const areas = ["/", "/estadias", "/parceiros", "/mapa", "/busca"];
export const placePath = "/?secao=o-lugar";

export function scrollToContent(element, behavior, extraInset = 0) {
  if (!element) return;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top - padding - margin - extraInset, behavior });
}

function showPlace() {
  scrollToContent(document.getElementById("o-lugar"), "instant");
}

function areaPosition(path) {
  return areas.indexOf(path.split("?")[0]);
}

export function useNavigation() {
  const [path, setPath] = useState(readPath);
  const currentPath = useRef(path);
  const previousView = useRef(new Map());
  const transition = useRef(null);
  const expandedFromHome = useRef(false);

  useLayoutEffect(() => {
    if (path === placePath) showPlace();
  }, []);

  function display(next, { restore = false, homeTop = false, sourceId, source } = {}) {
    const from = currentPath.current;
    const samePage = next === from;
    if (samePage && !homeTop) return;
    transition.current?.cancel();
    transition.current = null;
    const fromArea = areaPosition(from);
    const nextArea = areaPosition(next);
    const returningToBlock = !homeTop && expandedFromHome.current && nextArea === 0 && (restore || next !== placePath);
    const expanding = !samePage && Boolean(source && fromArea === 0);
    if (!samePage) {
      previousView.current.set(from, {
        top: window.scrollY, focusId: sourceId || document.activeElement?.id,
      });
      expandedFromHome.current = expanding;
      currentPath.current = next;
    }
    const saved = !homeTop && (restore || returningToBlock) ? previousView.current.get(next) : undefined;
    const change = () => {
      if (!samePage) flushSync(() => setPath(next));
      if (next === placePath && !saved) showPlace();
      else window.scrollTo({ top: saved?.top ?? 0, behavior: "instant" });
    };
    const focus = () => {
      if (currentPath.current !== next) return;
      const previousFocus = saved?.focusId && document.getElementById(saved.focusId);
      const heading = next === placePath ? document.getElementById("place-title") : document.querySelector("main [data-route-heading]");
      (previousFocus || heading)?.focus({ preventScroll: true });
    };

    const site = document.querySelector(".site");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noAnimation = new URLSearchParams(location.search).get("animacao") === "off";
    const animate = site && !reduceMotion && !noAnimation && typeof Element.prototype.animate === "function";
    const backToCover = homeTop && fromArea === 0 && nextArea === 0 && window.scrollY > 0;
    const direction = backToCover ? -1 : Math.sign(nextArea - fromArea);

    if (animate && expanding) {
      transition.current = expandSection(site, source, change);
    } else if (animate && !returningToBlock && fromArea >= 0 && nextArea >= 0 && direction) {
      transition.current = slidePage(site, direction, change);
    } else change();

    const active = transition.current;
    if (active) {
      active.finished.then(() => {
        if (transition.current !== active) return;
        transition.current = null;
        focus();
      });
    } else focus();
  }

  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const onHistory = () => display(readPath(), { restore: true });
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    return () => {
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
      history.scrollRestoration = previousRestoration;
      transition.current?.cancel();
    };
  }, []);

  function navigate(next, { back = false, homeTop = false, sourceId, source } = {}) {
    if (next === currentPath.current) {
      if (homeTop) display(next, { homeTop });
      return;
    }
    if (back && !homeTop && history.state?.costaFrom === next) {
      history.back();
      return;
    }
    history.pushState({ costaFrom: currentPath.current }, "", `#${next}`);
    display(next, { restore: back, homeTop, sourceId, source });
  }

  function handleLink(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a");
    const href = link?.getAttribute("href");
    if (link?.target || !href) return;
    if (href.startsWith("#/")) {
      event.preventDefault();
      const next = href.slice(1);
      const section = link.closest("[data-expand-to]");
      let source = section?.dataset.expandTo === next ? section : undefined;
      if (!source && link.closest("#site-menu")) {
        const viewportCenter = window.innerHeight / 2;
        source = [...document.querySelectorAll("main [data-expand-to]")].find((block) => {
          if (block.dataset.expandTo !== next) return false;
          const { top, bottom } = block.getBoundingClientRect();
          return top <= viewportCenter && bottom >= viewportCenter;
        });
      }
      navigate(next, {
        back: link.hasAttribute("data-back"),
        homeTop: link.hasAttribute("data-home-top"),
        sourceId: link.id,
        source,
      });
    } else if (href.startsWith("#")) {
      const destination = document.getElementById(href.slice(1));
      if (!destination) return;
      event.preventDefault();
      if (link.classList.contains("skip-link")) destination.focus({ preventScroll: true });
      scrollToContent(destination, matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
    }
  }

  return { path, navigate, handleLink };
}
