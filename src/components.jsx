import { useEffect, useRef, useState } from "react";
import { placePath } from "./navigation.js";
import { categoryLabel, money } from "./content.js";

export function RouteLink({ to, back, children, ...props }) {
  return <a href={`#${to}`} data-back={back ? "" : undefined} {...props}>{children}</a>;
}

export function Picture({ picture, eager = false, ...props }) {
  return <img src={picture.src} alt={picture.alt} loading={eager ? "eager" : "lazy"} draggable="false" {...props} />;
}

const areaNames = {
  lugar: "O lugar",
  estadias: "Estadias",
  parceiros: "Experiências",
  mapa: "Mapa",
  busca: "Busca",
};

export function SiteHeader({ route, home = false, area, booking = true }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY >= 32);
  const [homeArea, setHomeArea] = useState("inicio");
  const [open, setOpen] = useState(false);
  const header = useRef(null);
  const menuButton = useRef(null);

  useEffect(() => {
    if (!home) return;
    const sections = [...document.querySelectorAll("#conteudo [data-home-area]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = window.scrollY;
      setScrolled(top >= 32);
      if (!sections.length) return;
      if (top < 32) setOpen(false);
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
  }, [home]);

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
  const compact = !home || scrolled;
  const areaName = Object.hasOwn(areaNames, activeArea) ? areaNames[activeArea] : undefined;
  const noAnimation = new URLSearchParams(location.search).get("animacao") === "off";
  const classes = [
    "site-header", home && "site-header--hero", home && !compact && "site-header--expanded", compact && "site-header--compact",
    open && "site-header--menu-open", areaName && "site-header--context", noAnimation && "site-header--instant",
  ];
  const areaPath = `/${area}`;
  const insideArea = !home && areaName && route.split("?")[0] !== areaPath;
  const current = (item) => activeArea === item ? (home || insideArea ? "location" : "page") : undefined;
  return (
    <div className={`site-header-slot${home ? " site-header-slot--hero" : ""}`}>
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
            <a href={home ? "#o-lugar" : `#${placePath}`} aria-current={current("lugar")}>O lugar</a>
            {["estadias", "parceiros", "mapa"].map((item) => (
              <RouteLink key={item} to={`/${item}`} aria-current={current(item)}>
                {areaNames[item]}
              </RouteLink>
            ))}
            {booking && (
              <div className="mobile-nav-actions">
                <RouteLink className="button" to="/busca" aria-current={current("busca")}>Consultar datas</RouteLink>
              </div>
            )}
          </nav>
          <div className={booking ? "header-actions" : "header-actions header-actions--mobile"}>
            {booking && <RouteLink className="button button--header" to="/busca" aria-current={current("busca")}>Consultar datas</RouteLink>}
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

export function SectionHeading({ eyebrow, title, action, children }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {children && <p className="section-intro">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageIntro({ eyebrow, title, children, className = "" }) {
  return (
    <div className={`page-intro section-width ${className}`.trim()}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 tabIndex={-1} data-route-heading>{title}</h1>
      {children && <p className="section-intro">{children}</p>}
    </div>
  );
}

export function StayCard({ stay, nights }) {
  const roomLabel = stay.bedrooms === 1 ? "quarto" : "quartos";
  return (
    <RouteLink to={`/estadias/${stay.slug}`} className="listing">
      <div className="listing__photo"><Picture picture={stay.photos[0]} /></div>
      <div className="listing__body">
        <h3>{stay.name}</h3>
        <p>{stay.caption}</p>
        <p className="listing__meta">Até {stay.guests} hóspedes · {stay.bedrooms} {roomLabel}{stay.beachfront ? " · Pé na areia" : ""}</p>
        {nights > 0 && <p className="result-price">{money(stay.rate * nights)} <span>por {nights} {nights === 1 ? "noite" : "noites"}</span></p>}
      </div>
    </RouteLink>
  );
}

export function PartnerCard({ partner }) {
  return (
    <RouteLink to={`/parceiros/${partner.slug}`} className="listing listing--partner">
      <div className="listing__photo"><Picture picture={partner.photos[0]} /></div>
      <div className="listing__body">
        <p className="eyebrow">{categoryLabel(partner.category)}</p>
        <h3>{partner.name}</h3>
        <p>{partner.caption}</p>
      </div>
    </RouteLink>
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

export function Footer() {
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
        </nav>
        <p>Apresentação de conceito. Estadias, parceiros e disponibilidade ilustrativos.</p>
      </div>
    </footer>
  );
}
