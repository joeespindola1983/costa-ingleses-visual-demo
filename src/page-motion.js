const travel = "cubic-bezier(.45, 0, .22, 1)";
const slideTime = 540;
const expansionTime = 620;

function layer(name) {
  const element = document.createElement("div");
  element.className = name;
  return element;
}

function copyAt(element, box, topOffset = 0) {
  const copy = element.cloneNode(true);
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
  const controls = element.querySelectorAll("input, select, textarea");
  copy.querySelectorAll("input, select, textarea").forEach((child, index) => {
    child.value = controls[index].value;
    if (child.type === "checkbox" || child.type === "radio") child.checked = controls[index].checked;
  });
  Object.assign(copy.style, {
    position: "absolute",
    top: `${box.top - topOffset}px`,
    left: `${box.left}px`,
    width: `${box.width}px`,
    margin: "0",
  });
  return copy;
}

function scene(site, top, height, className = "") {
  const frame = layer(`motion-scene ${className}`.trim());
  frame.style.top = `${top}px`;
  frame.style.height = `${height}px`;
  const copy = copyAt(site, site.getBoundingClientRect(), top);
  const header = copy.querySelector(".site-header-slot");
  if (header) header.style.visibility = "hidden";
  frame.append(copy);
  return frame;
}

function mount(site, display, overlay) {
  const animations = [];
  let stopped = false;
  const initialInert = site.inert;
  overlay.setAttribute("aria-hidden", "true");
  overlay.inert = true;
  document.body.append(overlay);
  site.inert = true;
  document.documentElement.dataset.siteMotion = overlay.dataset.motion;

  function finish() {
    if (stopped) return;
    stopped = true;
    animations.forEach((animation) => animation.cancel());
    overlay.remove();
    site.inert = initialInert;
    delete document.documentElement.dataset.siteMotion;
    window.removeEventListener("resize", finish);
  }

  window.addEventListener("resize", finish, { once: true });
  try {
    display();
  } catch (error) {
    finish();
    throw error;
  }

  return {
    play(element, frames, options) {
      const animation = element.animate(frames, options);
      animations.push(animation);
      return animation;
    },
    done() {
      return Promise.allSettled(animations.map((animation) => animation.finished)).then(finish);
    },
    cancel: finish,
  };
}

export function slidePage(site, direction, display) {
  const height = window.innerHeight;
  const overlay = layer("page-motion");
  overlay.dataset.motion = direction > 0 ? "up" : "down";
  const outgoing = scene(site, 0, height, "motion-outgoing");
  overlay.append(outgoing);
  const motion = mount(site, display, overlay);
  const incoming = scene(site, 0, height, "motion-incoming");
  overlay.append(incoming);

  const distance = direction * height;
  const timing = { duration: slideTime, easing: travel, fill: "both" };
  motion.play(outgoing, [{ transform: "translateY(0)" }, { transform: `translateY(${-distance}px)` }], timing);
  motion.play(incoming, [{ transform: `translateY(${distance}px)` }, { transform: "translateY(0)" }], timing);
  return { cancel: motion.cancel, finished: motion.done() };
}

export function expandSection(site, section, display) {
  const height = window.innerHeight;
  const width = document.documentElement.clientWidth;
  const box = section.getBoundingClientRect();
  const top = Math.max(0, box.top);
  const bottom = Math.max(0, height - box.bottom);
  if (top + bottom >= height || box.width <= 0) {
    display();
    return null;
  }

  const overlay = layer("page-motion");
  overlay.dataset.motion = "expand";
  const upper = top ? scene(site, 0, top, "motion-above") : null;
  const lower = bottom ? scene(site, height - bottom, bottom, "motion-below") : null;
  if (upper) overlay.append(upper);
  if (lower) overlay.append(lower);

  const panel = layer("motion-panel");
  panel.style.backgroundColor = getComputedStyle(section).backgroundColor;
  overlay.append(panel);

  const parts = new Map();
  for (const element of section.querySelectorAll("[data-expand-part]")) {
    const bounds = element.getBoundingClientRect();
    if (bounds.width && bounds.height) parts.set(element.dataset.expandPart, bounds);
  }

  const motion = mount(site, display, overlay);
  const landing = site.querySelector("[data-expanded-section]");
  if (!landing) {
    motion.cancel();
    return null;
  }

  const bounds = landing.getBoundingClientRect();
  const left = Math.max(0, box.left);
  const right = Math.min(width, box.right);
  const timing = { duration: expansionTime, easing: travel, fill: "both" };
  const panelInset = `inset(${top}px ${width - right}px ${bottom}px ${left}px)`;
  const landingInset = `inset(${top - bounds.top}px ${bounds.right - right}px ${bounds.bottom - height + bottom}px ${left - bounds.left}px)`;

  motion.play(panel, [{ clipPath: panelInset }, { clipPath: "inset(0px)" }], timing);
  motion.play(landing, [{ clipPath: landingInset }, { clipPath: "inset(0px)" }], timing);
  if (upper) motion.play(upper, [{ transform: "translateY(0)" }, { transform: `translateY(${-top}px)` }], timing);
  if (lower) motion.play(lower, [{ transform: "translateY(0)" }, { transform: `translateY(${bottom}px)` }], timing);

  // Move the real destination elements from their positions in the home section.
  for (const element of landing.querySelectorAll("[data-expand-part], [data-expand-reveal]")) {
    const previous = parts.get(element.dataset.expandPart);
    if (previous) {
      const current = element.getBoundingClientRect();
      const x = previous.left - current.left;
      const y = previous.top - current.top;
      if (x || y) motion.play(element, [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], timing);
    } else {
      motion.play(element, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 230, delay: expansionTime - 230, easing: "ease-out", fill: "backwards",
      });
    }
  }

  return { cancel: motion.cancel, finished: motion.done() };
}
