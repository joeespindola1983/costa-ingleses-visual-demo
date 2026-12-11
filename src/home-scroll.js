import { useEffect } from "react";

const gesturePause = 180;
const wheelPause = 240;
const wheelSettle = 500;
const ignoreScroll = "input, select, textarea, [contenteditable], .site-header--menu-open .primary-nav, .map-details";

function sectionPositions(sections) {
  const viewport = document.documentElement;
  const inset = parseFloat(getComputedStyle(viewport).scrollPaddingTop) || 0;
  const maximum = viewport.scrollHeight - viewport.clientHeight;
  const visual = window.visualViewport;
  const visibleBottom = visual?.scale === 1 ? visual.offsetTop + visual.height : viewport.clientHeight;
  return sections.map((section) => {
    const box = section.getBoundingClientRect();
    const start = Math.max(0, Math.min(maximum, window.scrollY + box.top - inset));
    // Let the next gesture leave the cover once its content fits, including with Safari's toolbar open.
    const content = section.querySelector(".hero__content")?.getBoundingClientRect() ?? box;
    const end = Math.max(start, Math.min(maximum, window.scrollY + content.bottom - visibleBottom));
    return { start, end };
  });
}

function sectionBoundary(sections, from, direction) {
  const positions = sectionPositions(sections);
  const gaps = positions.slice(1).map(({ start }, index) => ({
    before: positions[index].end, after: start, pair: sections.slice(index, index + 2),
  }));
  const gap = direction > 0
    ? gaps.find(({ after }) => from < after - 2)
    : gaps.findLast(({ before }) => from > before + 2);
  if (!gap || gap.after - gap.before < 8) return null;

  return direction > 0
    ? { edge: gap.before, destination: gap.after, pair: gap.pair }
    : { edge: gap.after, destination: gap.before, pair: gap.pair };
}

export function useHomeScroll(enabled, blocks) {
  useEffect(() => {
    if (!enabled) return;
    const sections = [...document.querySelectorAll("#conteudo > [data-home-area]")];
    if (sections.length < 2) return;

    const listeners = new AbortController();
    const { signal } = listeners;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const noAnimation = new URLSearchParams(location.search).get("animacao") === "off";
    let touch;
    let touchIdle;
    let wheel;

    const inactive = () => document.documentElement.hasAttribute("data-site-motion");
    const instant = () => noAnimation || preference.matches;
    const snap = (top, immediate) => window.scrollTo({ top, behavior: immediate || instant() ? "instant" : "smooth" });
    const clearTouch = () => {
      clearTimeout(touchIdle);
      touch = undefined;
    };
    const resetInput = () => {
      clearTouch();
      wheel = undefined;
    };

    function landWheel(destination, now, immediate) {
      wheel.landing = { destination, until: immediate ? 0 : now + wheelSettle };
      snap(destination, immediate);
    }

    function onWheel(event) {
      const { deltaMode, deltaX, deltaY } = event;
      if (inactive() || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
          Math.abs(deltaX) >= Math.abs(deltaY) || event.target.closest?.(ignoreScroll)) return;
      clearTouch();
      const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? window.innerHeight : 1;
      const distance = deltaY * unit;
      const direction = Math.sign(distance);
      const now = performance.now();
      const continuing = wheel && now - wheel.lastEvent < wheelPause;
      const hardScroll = Math.abs(distance) >= Math.max(480, window.innerHeight * .7);
      // Momentum keeps the current destination without cutting its animation short.
      if (wheel?.landing && (continuing || now < wheel.landing.until)) {
        if (event.cancelable) event.preventDefault();
        wheel.lastEvent = now;
        if (hardScroll && direction === wheel.direction && now < wheel.landing.until) {
          snap(wheel.landing.destination, true);
          wheel.landing.until = 0;
        }
        return;
      }
      if (!continuing || direction !== wheel.direction) wheel = { direction };
      wheel.lastEvent = now;

      const top = window.scrollY;
      const boundary = sectionBoundary(sections, top, direction);
      wheel.boundary = boundary;
      if (!boundary || !event.cancelable || direction * (top + distance - boundary.edge) < -1) return;

      event.preventDefault();
      landWheel(boundary.destination, now, instant() || hardScroll);
    }

    function settleWheel() {
      const now = performance.now();
      if (!wheel?.boundary || inactive() || now - wheel.lastEvent >= wheelPause) return;
      const { boundary, direction, landing } = wheel;
      if (!landing && direction * (window.scrollY - boundary.edge) >= -1) {
        landWheel(boundary.destination, now, instant());
      } else if (landing && direction * (window.scrollY - landing.destination) > 1) {
        snap(landing.destination, true);
      }
    }

    function onTouchStart(event) {
      resetInput();
      if (inactive() || event.touches.length !== 1 || event.target.closest?.(ignoreScroll)) return;
      const { clientX: x, clientY: y } = event.touches[0];
      touch = { x, y, top: window.scrollY };
    }

    function onTouchMove(event) {
      if (!touch || touch.settled || event.touches.length !== 1) return;
      const { clientX, clientY } = event.touches[0];
      const delta = touch.y - clientY;
      if (Math.abs(delta) < 12 || Math.abs(delta) <= Math.abs(touch.x - clientX)) return;
      const direction = Math.sign(delta);
      if (touch.direction === direction) return;
      touch.direction = direction;
      touch.boundary = sectionBoundary(sections, touch.top, direction);
    }

    function settleTouch() {
      if (!touch?.boundary) return;
      if (inactive()) return clearTouch();
      const { direction, released, settled } = touch;
      const [before, after] = sectionPositions(touch.boundary.pair);
      const destination = direction > 0 ? after.start : before.end;
      const edge = direction > 0 ? before.end : after.start;
      // Native touch momentum can still be active after the finger is lifted.
      if (direction * (window.scrollY - destination) > 1) {
        touch.settled = true;
        snap(destination, true);
      } else if (released && !settled && direction * (window.scrollY - edge) >= -1) {
        touch.settled = true;
        snap(destination);
      }
      if (released) {
        clearTimeout(touchIdle);
        touchIdle = setTimeout(() => {
          const landed = touch?.settled;
          const pair = touch?.boundary?.pair;
          clearTouch();
          if (!landed || inactive()) return;
          const [previous, next] = sectionPositions(pair);
          const target = direction > 0 ? next.start : previous.end;
          if (Math.abs(window.scrollY - target) > 1) snap(target, true);
        }, gesturePause);
      }
    }

    function onTouchEnd() {
      if (!touch?.boundary) return clearTouch();
      touch.released = true;
      settleTouch();
    }

    window.addEventListener("wheel", onWheel, { signal, passive: false });
    const passive = { signal, passive: true };
    window.addEventListener("touchstart", onTouchStart, passive);
    window.addEventListener("touchmove", onTouchMove, passive);
    window.addEventListener("touchend", onTouchEnd, passive);
    window.addEventListener("touchcancel", clearTouch, passive);
    window.addEventListener("pointerdown", resetInput, passive);
    window.addEventListener("keydown", resetInput, passive);
    window.addEventListener("scroll", settleTouch, passive);
    window.addEventListener("scroll", settleWheel, passive);
    window.visualViewport?.addEventListener("resize", settleTouch, passive);
    return () => {
      listeners.abort();
      clearTouch();
    };
  }, [enabled, blocks]);
}
