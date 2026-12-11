import { useEffect, useRef, useState } from "react";
import { placePath } from "../navigation.js";
import { Action, Picture, RouteLink } from "./atoms.jsx";

const areaNames = {
  lugar: "O lugar",
  estadias: "Estadias",
  parceiros: "Experiências",
  mapa: "Mapa",
  busca: "Busca",
};

export function SiteHeader({ route, home = false, homeBlocks, area, booking = true }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY >= 32);
  const [homeArea, setHomeArea] = useState("inicio");
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const menuButton = useRef(null);
  const coverFirst = home && homeBlocks[0] === "inicio";

  useEffect(() => {
    if (!home) return;
    const sections = [...document.querySelectorAll("#conteudo [data-home-area]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = window.scrollY;
      setScrolled(top >= 32);
      if (!sections.length) { setHomeArea("inicio"); return; }
      if (coverFirst && top < 32) setOpen(false);
      const viewport = document.documentElement;
      const reachedBottom = top > 0 && top + viewport.clientHeight >= viewport.scrollHeight - 2;
      const line = Math.max((header.current?.getBoundingClientRect().bottom ?? 0) + 24, Math.min(window.innerHeight * .26, 180));
      let active = sections[0];
      if (reachedBottom) active = sections.at(-1);
      else {
        for (const section of sections) {
          if (section.getBoundingClientRect().top > line) break;
          active = section;
        }
      }
      setHomeArea(active.dataset.homeArea);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [home, homeBlocks, coverFirst]);

  useEffect(() => { setOpen(false); }, [route]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = ({ target }) => {
      if (!header.current?.contains(target)) setOpen(false);
    };
    const closeOnEscape = ({ key }) => {
      if (key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const activeArea = home ? homeArea : area;
  const compact = !coverFirst || scrolled;
  const areaName = Object.hasOwn(areaNames, activeArea) ? areaNames[activeArea] : undefined;
  const noAnimation = new URLSearchParams(location.search).get("animacao") === "off";
  const classes = [
    "site-header", coverFirst && "site-header--hero", !compact && "site-header--expanded", compact && "site-header--compact",
    open && "site-header--menu-open", areaName && "site-header--context", noAnimation && "site-header--instant",
  ];
  const areaPath = `/${area}`;
  const insideArea = !home && areaName && route.split("?")[0] !== areaPath;
  const current = (item) => activeArea === item ? (home || insideArea ? "location" : "page") : undefined;
  return (
    <div className={`site-header-slot${coverFirst ? " site-header-slot--hero" : ""}`}>
      <header ref={header} className={classes.filter(Boolean).join(" ")}>
        <div className="site-header__inner">
          <div className="header-identity">
            <RouteLink className="wordmark" to="/" data-home-top="" aria-label="Costa dos Ingleses, início" onClick={() => setOpen(false)}>
              <span>Costa dos Ingleses</span>
              <small>Florianópolis</small>
            </RouteLink>
            {areaName && (insideArea ? (
              <RouteLink className="section-label" to={areaPath} back onClick={() => setOpen(false)}>{areaName}</RouteLink>
            ) : <span className="section-label">{areaName}</span>)}
          </div>
          <nav id="site-menu" className="primary-nav" aria-label="Navegação principal"
            onClick={(event) => { if (event.target.closest("a")) setOpen(false); }}>
            <RouteLink to="/" data-home-top="" aria-current={home && homeArea === "inicio" ? "location" : undefined}>Início</RouteLink>
            {homeBlocks.includes("lugar") && <a href={home ? "#o-lugar" : `#${placePath}`} aria-current={current("lugar")}>O lugar</a>}
            {["estadias", "parceiros", "mapa"].map((item) => (
              <RouteLink key={item} to={`/${item}`} aria-current={current(item)}>
                {areaNames[item]}
              </RouteLink>
            ))}
            {booking && (
              <div className="mobile-nav-actions">
                <Action to="/busca" aria-current={current("busca")}>Consultar datas</Action>
              </div>
            )}
          </nav>
          <div className={booking ? "header-actions" : "header-actions header-actions--mobile"}>
            {booking && <Action className="button--header" to="/busca" aria-current={current("busca")}>Consultar datas</Action>}
            <button type="button" ref={menuButton} className="menu-trigger" aria-expanded={open} aria-controls="site-menu"
              onClick={(event) => {
                setOpen(!open);
                if (!open && event.detail === 0) {
                  requestAnimationFrame(() => header.current?.querySelector(".primary-nav a")?.focus({ preventScroll: true }));
                }
              }}>
              <span className="menu-trigger__icon" aria-hidden="true"></span>
              {open ? "Fechar" : "Menu"}
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}

export function PhotoGallery({ photos, name }) {
  const [active, setActive] = useState(0);
  return (
    <section className="photo-gallery" aria-label={`Fotos de ${name}`}>
      <figure className="photo-gallery__active">
        <Picture picture={photos[active]} eager key={photos[active].src} />
        <figcaption className="visually-hidden" aria-live="polite">
          Foto {active + 1} de {photos.length}. {photos[active].alt}
        </figcaption>
      </figure>
      {photos.length > 1 && (
        <div className="photo-gallery__choices">
          {photos.map((item, index) => (
            <button type="button" key={item.src} onClick={() => setActive(index)}
              aria-pressed={index === active} aria-label={`Ver foto ${index + 1}. ${item.alt}`}>
              <img src={item.src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function Footer({ preview = false }) {
  return (
    <footer className="site-footer">
      <div className="section-width site-footer__inner">
        <RouteLink className="wordmark" to="/">
          <span>Costa dos Ingleses</span>
          <small>Florianópolis</small>
        </RouteLink>
        <nav aria-label="Rodapé">
          <RouteLink to="/estadias">Estadias</RouteLink>
          <RouteLink to="/parceiros">Experiências</RouteLink>
          <RouteLink to="/mapa">Mapa do entorno</RouteLink>
          {!preview && <RouteLink to="/configuracao" className="footer-settings">Configuração de design</RouteLink>}
        </nav>
        <p>Apresentação de conceito. Estadias, parceiros e disponibilidade ilustrativos.</p>
      </div>
    </footer>
  );
}
