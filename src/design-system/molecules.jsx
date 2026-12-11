import { categoryLabel, money } from "../content.js";
import { Eyebrow, Picture, RouteLink } from "./atoms.jsx";

export function SectionHeading({ eyebrow, title, action, pageTitle = false, children }) {
  const Heading = pageTitle ? "h1" : "h2";
  return (
    <div className="section-heading">
      <div data-expand-part="heading">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Heading tabIndex={pageTitle ? -1 : undefined} data-route-heading={pageTitle ? "" : undefined}>{title}</Heading>
        {children && <p className="section-intro">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageIntro({ eyebrow, title, children, className = "" }) {
  return (
    <div className={`page-intro section-width ${className}`.trim()}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 tabIndex={-1} data-route-heading>{title}</h1>
      {children && <p className="section-intro">{children}</p>}
    </div>
  );
}

function ListingCard({ to, picture, title, caption, eyebrow, children }) {
  return (
    <RouteLink to={to} data-expand-part={to} className={eyebrow ? "listing listing--partner" : "listing"}>
      <div className="listing__photo"><Picture picture={picture} /></div>
      <div className="listing__body">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h3>{title}</h3>
        <p>{caption}</p>
        {children}
      </div>
    </RouteLink>
  );
}

export function StayCard({ stay, nights }) {
  const roomLabel = stay.bedrooms === 1 ? "quarto" : "quartos";
  return (
    <ListingCard to={`/estadias/${stay.slug}`} picture={stay.photos[0]} title={stay.name} caption={stay.caption}>
      <p className="listing__meta">Até {stay.guests} hóspedes · {stay.bedrooms} {roomLabel}{stay.beachfront ? " · Pé na areia" : ""}</p>
      {nights > 0 && <p className="result-price">{money(stay.rate * nights)} <span>por {nights} {nights === 1 ? "noite" : "noites"}</span></p>}
    </ListingCard>
  );
}

export function PartnerCard({ partner }) {
  return (
    <ListingCard to={`/parceiros/${partner.slug}`} picture={partner.photos[0]} title={partner.name}
      caption={partner.caption} eyebrow={categoryLabel(partner.category)} />
  );
}
