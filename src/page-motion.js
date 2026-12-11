const travel = "cubic-bezier(.45, 0, .22, 1)";
const slideTime = 540;
const expansionTime = 620;
const settleTime = 140;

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
  document.documentElement.dataset.siteMotion = "";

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

function headingCopy(heading, box, section) {
  const shell = layer("section-heading motion-heading");
  Object.assign(shell.style, {
    top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`,
    color: getComputedStyle(section).color,
  });
  const copy = heading.cloneNode(true);
  const eyebrow = copy.querySelector(".eyebrow");
  const description = copy.querySelector(".section-intro");
  const sourceEyebrow = heading.querySelector(".eyebrow");
  const sourceDescription = heading.querySelector(".section-intro");
  if (eyebrow && sourceEyebrow) eyebrow.style.color = getComputedStyle(sourceEyebrow).color;
  if (description && sourceDescription) description.style.color = getComputedStyle(sourceDescription).color;
  shell.append(copy);
  return shell;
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
  const content = copyAt(section, box);
  content.classList.add("motion-preview");
  const oldHeading = section.querySelector(".section-heading > div");
  const headingBox = oldHeading?.getBoundingClientRect();
  const heading = oldHeading && headingCopy(oldHeading, headingBox, section);
  if (heading) content.querySelector(".section-heading > div").style.visibility = "hidden";
  panel.append(content);
  if (heading) panel.append(heading);
  overlay.append(panel);

  const motion = mount(site, display, overlay);
  const landing = site.querySelector(".page-intro");
  const landingHeading = landing?.querySelector(".eyebrow, h1");
  const destination = landingHeading?.getBoundingClientRect();
  const shift = headingBox && destination ? destination.top - headingBox.top : -top;
  const timing = { duration: expansionTime, easing: travel, fill: "both" };
  const inset = `inset(${top}px ${Math.max(0, width - box.right)}px ${bottom}px ${Math.max(0, box.left)}px)`;

  motion.play(panel, [{ clipPath: inset }, { clipPath: "inset(0px)" }], timing);
  if (upper) motion.play(upper, [{ transform: "translateY(0)" }, { transform: `translateY(${-top}px)` }], timing);
  if (lower) motion.play(lower, [{ transform: "translateY(0)" }, { transform: `translateY(${bottom}px)` }], timing);
  motion.play(content, [
    { transform: "translateY(0)" },
    { transform: `translateY(${shift}px)` },
  ], timing);
  motion.play(content, [
    { opacity: 1 }, { opacity: 1, offset: .59 }, { opacity: 0 },
  ], { ...timing, easing: "linear" });

  if (heading && destination) {
    motion.play(heading, [
      { transform: "translate(0, 0)" },
      { transform: `translate(${destination.left - headingBox.left}px, ${shift}px)` },
    ], timing);
  }

  motion.play(overlay, [{ opacity: 1 }, { opacity: 0 }], {
    duration: settleTime, delay: expansionTime, easing: "ease-out", fill: "forwards",
  });
  return { cancel: motion.cancel, finished: motion.done() };
}
